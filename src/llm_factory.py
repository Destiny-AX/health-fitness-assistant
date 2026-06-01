# -*- coding: utf-8 -*-
"""
模型工厂 — 在线 API / 本地微调(PEFT) 双模切换
支持：DeepSeek API | Kimi API | 本地 PEFT + LoRA v2 (微调后)
"""

import streamlit as st


def create_deepseek_llm(api_key):
    """DeepSeek API 模式"""
    from langchain_openai import ChatOpenAI
    return ChatOpenAI(
        model="deepseek-chat",
        temperature=0.7,
        api_key=api_key,
        base_url="https://api.deepseek.com/v1",
        max_tokens=8000,
    )


def create_kimi_llm(api_key):
    """Kimi API 模式"""
    from langchain_openai import ChatOpenAI
    return ChatOpenAI(
        model="moonshot-v1-32k",
        temperature=0.7,
        api_key=api_key,
        base_url="https://api.moonshot.cn/v1",
        max_tokens=8000,
    )


def create_peft_llm(base_model_dir="models/Qwen2.5-7B-Instruct"):
    """微调模型模式 — transformers + PEFT 直接加载 4-bit 基座 + LoRA v2 适配器

    优势：不需要导出 GGUF，直接用训练产物推理
    要求：GPU + CUDA（4-bit 推理需要 ~6GB 显存）
    """
    import os

    adapter_dir = "models/health-lora-adapter-v2"

    if not os.path.isdir(adapter_dir) or not os.path.isfile(os.path.join(adapter_dir, "adapter_config.json")):
        st.error(f"LoRA v2 适配器目录不存在或不完整: {adapter_dir}")
        st.caption("请先运行 finetune_run_v2.py 完成微调")
        return None

    try:
        import torch
        from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
        from peft import PeftModel
        from langchain_core.language_models import BaseChatModel
        from langchain_core.outputs import ChatResult, ChatGeneration, ChatGenerationChunk
        from langchain_core.messages import AIMessage, AIMessageChunk, HumanMessage, SystemMessage
    except ImportError as e:
        st.error(f"缺少依赖: {e}")
        st.caption("请安装: pip install transformers peft accelerate bitsandbytes")
        return None

    use_gpu = torch.cuda.is_available()

    def _load_model():
        tokenizer = AutoTokenizer.from_pretrained(
            adapter_dir, trust_remote_code=True
        )
        tokenizer.pad_token = tokenizer.eos_token

        bnb = BitsAndBytesConfig(
            load_in_4bit=True,
            bnb_4bit_quant_type="nf4",
            bnb_4bit_compute_dtype=torch.float16,
            bnb_4bit_use_double_quant=True,
        )
        base = AutoModelForCausalLM.from_pretrained(
            base_model_dir,
            quantization_config=bnb,
            device_map={"": 0},
            max_memory={0: "6GiB"},
            trust_remote_code=True,
            torch_dtype=torch.float16,
        )

        model = PeftModel.from_pretrained(base, adapter_dir)
        model.eval()
        return model, tokenizer

    with st.spinner("正在加载微调模型（首次约 30 秒）..."):
        model, tokenizer = _load_model()

    def _build_prompt(messages):
        prompt_parts = []
        for msg in messages:
            if isinstance(msg, SystemMessage):
                prompt_parts.append(f"<|im_start|>system\n{msg.content}<|im_end|>")
            elif isinstance(msg, HumanMessage):
                prompt_parts.append(f"<|im_start|>user\n{msg.content}<|im_end|>")
            elif isinstance(msg, AIMessage):
                prompt_parts.append(f"<|im_start|>assistant\n{msg.content}<|im_end|>")
        prompt_parts.append("<|im_start|>assistant\n")
        return "\n".join(prompt_parts)

    class PeftChatModel(BaseChatModel):
        """将 PEFT 模型包装为 LangChain 兼容的 ChatModel，支持流式输出"""

        @property
        def _llm_type(self):
            return "peft-qwen2.5-7b-lora-v2"

        def _generate(self, messages, stop=None, run_manager=None, **kwargs):
            prompt_text = _build_prompt(messages)

            input_ids = tokenizer.encode(prompt_text, return_tensors="pt")
            if use_gpu:
                input_ids = input_ids.to(model.device)

            with torch.no_grad():
                output_ids = model.generate(
                    input_ids,
                    max_new_tokens=512,
                    temperature=0.7,
                    top_p=0.9,
                    do_sample=True,
                    pad_token_id=tokenizer.eos_token_id,
                    eos_token_id=tokenizer.convert_tokens_to_ids("<|im_end|>"),
                )

            new_tokens = output_ids[0][input_ids.shape[1]:]
            response = tokenizer.decode(new_tokens, skip_special_tokens=True)

            if "<|im_end|>" in response:
                response = response.split("<|im_end|>")[0]

            return ChatResult(
                generations=[ChatGeneration(message=AIMessage(content=response.strip()))]
            )

        def _stream(self, messages, stop=None, run_manager=None, **kwargs):
            from transformers import TextIteratorStreamer
            from langchain_core.outputs import ChatGenerationChunk
            import threading

            prompt_text = _build_prompt(messages)

            input_ids = tokenizer.encode(prompt_text, return_tensors="pt")
            if use_gpu:
                input_ids = input_ids.to(model.device)

            streamer = TextIteratorStreamer(
                tokenizer, skip_prompt=True, skip_special_tokens=True
            )

            generation_kwargs = dict(
                input_ids=input_ids,
                max_new_tokens=512,
                temperature=0.7,
                top_p=0.9,
                do_sample=True,
                pad_token_id=tokenizer.eos_token_id,
                eos_token_id=tokenizer.convert_tokens_to_ids("<|im_end|>"),
                streamer=streamer,
            )

            def generate_in_thread():
                with torch.no_grad():
                    model.generate(**generation_kwargs)

            thread = threading.Thread(target=generate_in_thread)
            thread.start()

            for text in streamer:
                if text:
                    yield ChatGenerationChunk(
                        message=AIMessageChunk(content=text)
                    )

            thread.join()

    return PeftChatModel()


def create_llm(model_choice, api_key=None, api_provider="deepseek"):
    """模型工厂入口 — 双模式"""
    if model_choice == "online":
        if api_provider == "deepseek":
            return create_deepseek_llm(api_key)
        else:
            return create_kimi_llm(api_key)
    elif model_choice == "finetuned":
        return create_peft_llm()
    return None


def get_model_info(model_choice, api_provider="deepseek"):
    """获取模型信息"""
    if model_choice == "online":
        if api_provider == "deepseek":
            return {
                "name": "DeepSeek API (在线)",
                "model": "deepseek-chat",
                "context": "64K tokens",
            }
        else:
            return {
                "name": "Kimi API (在线)",
                "model": "moonshot-v1-32k",
                "context": "32K tokens",
            }
    else:
        return {
            "name": "本地微调模型 (LoRA v2)",
            "model": "Qwen2.5-7B + LoRA r=16 (4-bit QLoRA)",
            "context": "4K tokens",
        }


def get_training_summary():
    """返回微调数据集统计信息"""
    import os, json
    summary = {
        "total_samples": 0,
        "train_samples": 0,
        "val_samples": 0,
        "categories": [],
        "sources": [],
        "ready": False,
    }

    train_path = "data/finetune_train_v2.json"
    val_path = "data/finetune_val_v2.json"

    if os.path.exists(train_path) and os.path.exists(val_path):
        with open(train_path, 'r', encoding='utf-8') as f:
            train = json.load(f)
        with open(val_path, 'r', encoding='utf-8') as f:
            val = json.load(f)

        all_data = train + val
        summary["total_samples"] = len(all_data)
        summary["train_samples"] = len(train)
        summary["val_samples"] = len(val)
        summary["categories"] = list(set(d.get("category", "未知") for d in all_data))
        summary["sources"] = list(set(d.get("source", "未知") for d in all_data))
        summary["ready"] = True

    return summary
