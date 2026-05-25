#!/usr/bin/env python3
"""LoRA 微调 — 健康健身领域 | Qwen2.5-7B + QLoRA | 172条数据 3 epochs"""
import json, os, torch, sys, gc

if not torch.cuda.is_available():
    print("❌ CUDA不可用！请在本地终端运行此脚本。")
    sys.exit(1)

print(f"GPU: {torch.cuda.get_device_name(0)}")
print(f"VRAM: {torch.cuda.get_device_properties(0).total_mem/1024**3:.1f} GB")
print(f"PyTorch: {torch.__version__}")

# ============ 1. 加载数据 ============
print("\n📊 加载数据集...")
with open("data/finetune_train.json", "r", encoding="utf-8") as f:
    train_raw = json.load(f)
with open("data/finetune_val.json", "r", encoding="utf-8") as f:
    val_raw = json.load(f)

def fmt(item):
    inst = item.get("instruction", "")
    inp = item.get("input", "")
    out = item.get("output", "")
    return {"text": f"<|im_start|>system\n{inst}<|im_end|>\n<|im_start|>user\n{inp}<|im_end|>\n<|im_start|>assistant\n{out}<|im_end|>"}

train_data = [fmt(x) for x in train_raw]
val_data = [fmt(x) for x in val_raw]
print(f"   训练: {len(train_data)} | 验证: {len(val_data)}")

# ============ 2. 加载模型 (4-bit QLoRA) ============
print("\n📥 加载 Qwen2.5-7B-Instruct (4-bit)...")
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig, TrainingArguments
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training
from trl import SFTTrainer

bnb = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.float16,
    bnb_4bit_use_double_quant=True,
)
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen2.5-7B-Instruct",
    quantization_config=bnb,
    device_map="auto",
    trust_remote_code=True,
    torch_dtype=torch.float16,
)
tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen2.5-7B-Instruct", trust_remote_code=True)
tokenizer.pad_token = tokenizer.eos_token
model = prepare_model_for_kbit_training(model)

# LoRA config
print("🔧 配置 LoRA (r=16)...")
model = get_peft_model(model, LoraConfig(
    r=16, lora_alpha=32, lora_dropout=0.05,
    target_modules=["q_proj","k_proj","v_proj","o_proj","gate_proj","up_proj","down_proj"],
    bias="none", task_type="CAUSAL_LM",
))
model.print_trainable_parameters()
print(f"   显存: {torch.cuda.memory_allocated()/1024**3:.1f} GB")

# ============ 3. 训练 ============
print(f"\n🚀 开始训练 (3 epochs)...")
trainer = SFTTrainer(
    model=model, tokenizer=tokenizer,
    train_dataset=train_data, eval_dataset=val_data,
    dataset_text_field="text", max_seq_length=2048,
    args=TrainingArguments(
        output_dir="models/health-lora-checkpoint",
        per_device_train_batch_size=2,
        gradient_accumulation_steps=4,
        num_train_epochs=3,
        learning_rate=2e-4,
        fp16=True,
        logging_steps=5, save_steps=50, eval_steps=50,
        save_total_limit=2,
        warmup_ratio=0.1,
        lr_scheduler_type="cosine",
        optim="adamw_8bit",
        weight_decay=0.01,
        seed=42, report_to="none",
    ),
)
trainer.train()

# ============ 4. 保存 ============
print(f"\n💾 保存模型...")
os.makedirs("models", exist_ok=True)
model.save_pretrained("models/health-lora-adapter")
tokenizer.save_pretrained("models/health-lora-adapter")
print(f"   ✅ LoRA: models/health-lora-adapter")
print(f"\n   峰值显存: {torch.cuda.max_memory_allocated()/1024**3:.1f} GB")

# 测试生成
print(f"\n🧪 测试...")
from transformers import pipeline
model.eval()
test_pipe = pipeline("text-generation", model=model, tokenizer=tokenizer, device=0)
r = test_pipe("你是一位健身教练。请根据权威知识库回答：成年人每周应该进行多少有氧运动？", max_new_tokens=200)[0]["generated_text"]
print(f"   回复: {r[:300]}...")

print("\n🎉 微调完成！")
print("   LoRA 适配器: models/health-lora-adapter")
print("   下一步: 导出 GGUF → 在 Streamlit 选择微调模型")
