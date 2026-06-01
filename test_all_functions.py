# -*- coding: utf-8 -*-
"""
功能全面测试脚本 — 逐一验证各模块
"""
import os
import sys
import time

os.environ["TRANSFORMERS_VERBOSITY"] = "error"
os.environ["BITSANDBYTES_NOWELCOME"] = "1"

print("=" * 70)
print("健康管理 AI 助手 — 功能全面测试")
print("=" * 70)

# ========== 测试 1: 环境检查 ==========
print("\n【测试 1】环境检查")
print("-" * 40)

try:
    import torch
    print(f"✅ PyTorch: {torch.__version__}")
    cuda_ok = torch.cuda.is_available()
    print(f"{'✅' if cuda_ok else '❌'} CUDA: {cuda_ok}")
    if cuda_ok:
        print(f"   GPU: {torch.cuda.get_device_name(0)}")
        free, total = torch.cuda.mem_get_info(0)
        print(f"   VRAM: {free/1024**3:.1f}GB free / {total/1024**3:.1f}GB total")
except Exception as e:
    print(f"❌ PyTorch 错误: {e}")
    sys.exit(1)

# ========== 测试 2: 知识库加载 ==========
print("\n【测试 2】知识库加载")
print("-" * 40)

try:
    from src.knowledge_base_structured import get_knowledge_base
    kb = get_knowledge_base()
    print(f"✅ 知识库加载成功: {len(kb)} 篇文档")
except Exception as e:
    print(f"❌ 知识库加载失败: {e}")

# ========== 测试 3: 检索器（BM25 + CrossEncoder） ==========
print("\n【测试 3】检索器测试")
print("-" * 40)

try:
    from src.retriever import HybridRetriever
    retriever = HybridRetriever(kb, enable_rerank=True)
    results = retriever.retrieve("减脂期间可以吃水果吗", top_k=3, recall_k=10)
    print(f"✅ 检索成功，找到 {len(results)} 篇相关文档")
    for i, doc in enumerate(results, 1):
        print(f"   [{i}] {doc.get('title', 'Unknown')[:40]}...")
except Exception as e:
    print(f"❌ 检索器错误: {e}")

# ========== 测试 4: 在线 API 模式 ==========
print("\n【测试 4】在线 API 模式（DeepSeek）")
print("-" * 40)

try:
    from src.llm_factory import create_llm
    from dotenv import load_dotenv
    load_dotenv()
    
    api_key = os.getenv("DEEP_SEEK_API_KEY")
    if not api_key:
        print("⚠️  未配置 DEEP_SEEK_API_KEY，跳过在线 API 测试")
    else:
        llm = create_llm("online", api_key=api_key, api_provider="deepseek")
        from langchain_core.messages import HumanMessage
        result = llm.invoke([HumanMessage(content="你好，简单自我介绍")])
        print(f"✅ 在线 API 调用成功")
        print(f"   回答: {result.content[:50]}...")
except Exception as e:
    print(f"❌ 在线 API 错误: {e}")

# ========== 测试 5: 本地模型加载（GPU 模式） ==========
print("\n【测试 5】本地模型加载（LoRA v2）")
print("-" * 40)

if not cuda_ok:
    print("⚠️  CUDA 不可用，跳过本地模型测试")
else:
    try:
        print("正在加载模型（约 30-50 秒）...")
        t0 = time.time()
        llm_local = create_llm("finetuned")
        elapsed = time.time() - t0
        print(f"✅ 本地模型加载成功 ({elapsed:.1f}s)")
        
        # 测试非流式生成
        print("\n【测试 6】本地模型非流式生成")
        print("-" * 40)
        from langchain_core.messages import HumanMessage
        result = llm_local.invoke([HumanMessage(content="你好")])
        print(f"✅ 生成成功: {result.content[:50]}...")
        
        # 测试流式生成
        print("\n【测试 7】本地模型流式生成")
        print("-" * 40)
        full_text = ""
        chunk_count = 0
        for chunk in llm_local.stream([HumanMessage(content="什么是BMI")]):
            chunk_count += 1
            # AIMessageChunk 的文本在 content 属性中
            text = getattr(chunk, 'content', '')
            full_text += text
        print(f"✅ 流式生成成功，共 {chunk_count} 个 chunk")
        print(f"   回答: {full_text[:50]}...")
        
    except Exception as e:
        print(f"❌ 本地模型错误: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()

# ========== 测试 8: RAG + 本地模型 ==========
print("\n【测试 8】RAG + 本地模型生成")
print("-" * 40)

if not cuda_ok:
    print("⚠️  跳过（CUDA 不可用）")
else:
    try:
        from langchain_core.messages import SystemMessage

        def build_messages(user_query, relevant_docs, history):
            """构建 LLM 消息列表（测试用简化版）"""
            history_text = ""
            if history:
                parts = []
                for msg in history:
                    role = "用户" if msg["role"] == "user" else "助手"
                    parts.append(f"{role}: {msg['content']}")
                history_text = "\n".join(parts)

            docs_text = "\n\n".join(
                f"【资料{i+1}】{doc.get('title', 'Unknown')}\n{doc.get('content', '')[:300]}"
                for i, doc in enumerate(relevant_docs)
            )
            rag_prompt = f"请基于以下知识库资料回答问题：\n\n{docs_text}\n\n用户问题：{user_query}"
            if history_text:
                rag_prompt = f"对话历史：\n{history_text}\n\n---\n\n{rag_prompt}"

            system_prompt = "你是一位专业、友好的健康管理和健身教练助手。基于知识库内容回答当前问题，末尾标注参考编号。只回答当前问题，不要生成额外的问答对或多轮对话内容。"

            return [
                SystemMessage(content=system_prompt),
                HumanMessage(content=rag_prompt)
            ]

        query = "减脂期间可以吃水果吗"
        docs = retriever.retrieve(query, top_k=3, recall_k=10)
        messages = build_messages(query, docs, [])

        full_text = ""
        for chunk in llm_local.stream(messages):
            text = getattr(chunk, 'content', '')
            full_text += text

        print(f"✅ RAG 生成成功")
        print(f"   回答: {full_text[:80]}...")
    except Exception as e:
        print(f"❌ RAG 生成错误: {e}")

# ========== 总结 ==========
print("\n" + "=" * 70)
print("测试完成")
print("=" * 70)
