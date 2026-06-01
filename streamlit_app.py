# -*- coding: utf-8 -*-
"""
健康管理 AI 助手 — RAG 系统
在线 API + 本地微调双模切换，支持流式生成
"""
import os
import sys
import time
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent / "src"))

from dotenv import load_dotenv
load_dotenv(Path(__file__).parent / ".env")

import streamlit as st

try:
    from knowledge_base_structured import get_knowledge_base, get_categories, get_sources, get_total_sections
except ImportError:
    from knowledge_base_expanded import get_knowledge_base, get_categories, get_sources
    def get_total_sections(): return len(get_knowledge_base())

from retriever import HybridRetriever
from llm_factory import create_llm, get_model_info

st.set_page_config(
    page_title="健康管理 AI 助手",
    page_icon="💪",
    layout="wide",
)

st.title("💪 健康管理 AI 助手")

# ========== 会话状态 ==========
if "session_id" not in st.session_state:
    st.session_state.session_id = str(uuid.uuid4())
if "messages" not in st.session_state:
    st.session_state.messages = []
if "llm" not in st.session_state:
    st.session_state.llm = None
if "model_choice" not in st.session_state:
    st.session_state.model_choice = "online"
if "api_provider" not in st.session_state:
    st.session_state.api_provider = "deepseek"
if "kb_initialized" not in st.session_state:
    st.session_state.kb_initialized = False
if "knowledge_base" not in st.session_state:
    st.session_state.knowledge_base = []
if "retriever" not in st.session_state:
    st.session_state.retriever = None
if "enable_query_expansion" not in st.session_state:
    st.session_state.enable_query_expansion = False
if "prev_enable_rerank" not in st.session_state:
    st.session_state.prev_enable_rerank = True


def get_api_keys():
    """从环境变量检测可用的 API Key"""
    keys = {}
    for name in ["DEEP_SEEK_API_KEY", "DEEPSEEK_API_KEY"]:
        val = os.getenv(name)
        if val:
            keys["deepseek"] = val
            break
    for name in ["KIMI_API_KEY", "kimi_general_api_key", "MOONSHOT_API_KEY"]:
        val = os.getenv(name)
        if val:
            keys["kimi"] = val
            break
    try:
        val = st.secrets.get("kimi_general_api_key") or st.secrets.get("KIMI_API_KEY")
        if val and "kimi" not in keys:
            keys["kimi"] = val
    except Exception:
        pass
    return keys


# ========== 侧边栏 ==========
st.sidebar.title("⚙️ 设置")

# 模型选择
st.sidebar.subheader("🧠 模型选择")
model_choice = st.sidebar.radio(
    "选择推理模式",
    options=["online", "finetuned"],
    format_func=lambda x: {
        "online": "☁️ 在线 API",
        "finetuned": "🖥️ 本地微调模型 (LoRA v2)"
    }[x],
    index=0,
    key="model_radio"
)

# 在线模式：API 提供商选择
api_provider = "deepseek"
api_key = None

if model_choice == "online":
    available_keys = get_api_keys()
    provider_options = []
    if "deepseek" in available_keys:
        provider_options.append("deepseek")
    if "kimi" in available_keys:
        provider_options.append("kimi")

    if provider_options:
        api_provider = st.sidebar.radio(
            "API 提供商",
            options=provider_options,
            format_func=lambda x: {"deepseek": "DeepSeek", "kimi": "Kimi (月之暗面)"}[x],
            index=0,
            key="provider_radio"
        )
        api_key = available_keys[api_provider]

# 状态提示占位：两种模式的提示统一显示在此处
status_slot = st.sidebar.empty()

# 根据当前模式渲染状态：在线缺 Key / 本地缺 GPU 在此一并展示
if model_choice == "online" and not api_key:
    with status_slot.container():
        st.warning("⚠️ 未检测到 API Key")
        st.caption("请在环境变量中配置 DEEP_SEEK_API_KEY 或 KIMI_API_KEY")
elif model_choice == "finetuned":
    import torch
    if not torch.cuda.is_available():
        with status_slot.container():
            st.error("❌ 未检测到 GPU（CUDA 不可用）")
            st.caption("本地 7B 模型需要 GPU 才能用 4-bit 量化加载。请检查 NVIDIA 驱动或关闭占用显存的程序后重试。")

# 模型切换时重置 LLM
if model_choice != st.session_state.model_choice or api_provider != st.session_state.api_provider:
    st.session_state.model_choice = model_choice
    st.session_state.api_provider = api_provider
    st.session_state.llm = None

# 检索选项
st.sidebar.subheader("🔍 检索设置")
enable_rerank = st.sidebar.checkbox("启用重排序 (CrossEncoder)", value=True,
    help="BM25召回后使用CrossEncoder精排Top-3")

# 修复检索器实时切换
if enable_rerank != st.session_state.prev_enable_rerank:
    st.session_state.prev_enable_rerank = enable_rerank
    st.session_state.retriever = None
    st.sidebar.info("检索设置已更新，下次提问生效")

st.session_state.enable_query_expansion = st.sidebar.checkbox(
    "启用查询扩展 (⚠️ 会额外消耗 10-20 秒)",
    value=False,
    help="用LLM扩展用户问题关键词以提高召回率"
)

# 知识库状态
if st.session_state.kb_initialized:
    st.sidebar.caption(f"📚 {len(st.session_state.knowledge_base)} 篇文档 | {get_total_sections()} 章节")

if st.sidebar.button("🗑️ 清空对话"):
    st.session_state.messages = []


# ========== 初始化 ==========
def init_kb():
    if not st.session_state.kb_initialized:
        st.session_state.knowledge_base = get_knowledge_base()
        st.session_state.kb_initialized = True


def init_retriever():
    if st.session_state.retriever is None and st.session_state.knowledge_base:
        try:
            st.session_state.retriever = HybridRetriever(
                st.session_state.knowledge_base,
                enable_rerank=enable_rerank
            )
        except Exception as e:
            st.sidebar.warning(f"检索器初始化失败: {e}")


def init_llm():
    if st.session_state.llm is None:
        try:
            if model_choice == "finetuned":
                import torch
                if not torch.cuda.is_available():
                    return  # GPU 不可用，状态占位已显示错误
            if model_choice == "online" and not api_key:
                return  # 无 API Key，状态占位已显示警告

            st.session_state.llm = create_llm(
                model_choice,
                api_key=api_key,
                api_provider=api_provider,
            )
            if st.session_state.llm:
                info = get_model_info(model_choice, api_provider)
                # 复用同一状态占位，避免在不同位置出现额外提示
                status_slot.success(f"✅ {info['name']}")
        except Exception as e:
            status_slot.error(f"❌ 模型初始化失败: {e}")


init_kb()
init_retriever()
init_llm()


# ========== RAG 逻辑 ==========
from retriever import expand_query
from langchain_core.messages import HumanMessage, SystemMessage


def build_rag_prompt(user_query, relevant_docs):
    context_parts = []
    for i, doc in enumerate(relevant_docs, 1):
        display_content = doc.get('content', '')
        sections = doc.get('sections', [])
        if sections and doc.get('_matched_section'):
            for s in sections:
                if s['heading'] == doc['_matched_section']:
                    display_content = s['content']
                    break
        context_parts.append(
            f"【资料{i}：{doc['title']}】(相关度: {doc.get('similarity', 0):.2f})\n{display_content}"
        )

    context = "\n\n".join(context_parts)

    return f"""
你是一位专业的健康管理和健身教练助手。请根据提供的知识库内容和用户问题，给出专业、详细的回答。

【知识库内容】
{context}

【用户问题】
{user_query}

【回答要求】
1. 只回答当前这一个用户问题，不要生成其他问题或模拟对话
2. 优先使用知识库中的信息进行回答
3. 如知识库中有相关信息，请引用并详细解释
4. 回答要专业、详细、实用
5. 使用友好的语气，鼓励用户
6. 在回答末尾列出参考的资料编号
7. 禁止在回答中出现"【用户提问】""【回答】"等多轮对话格式
"""


def do_retrieve(user_query):
    """执行检索，返回相关文档"""
    search_query = user_query
    if st.session_state.enable_query_expansion:
        search_query = expand_query(st.session_state.llm, user_query)

    relevant_docs = []
    if st.session_state.retriever:
        relevant_docs = st.session_state.retriever.retrieve(
            search_query, top_k=3, recall_k=10
        )
    if not relevant_docs:
        relevant_docs = st.session_state.knowledge_base[:3]
    return relevant_docs


def build_messages(user_query, relevant_docs, history):
    """构建 LLM 消息列表"""
    history_text = ""
    if history:
        parts = []
        for msg in history:
            role = "用户" if msg["role"] == "user" else "助手"
            parts.append(f"{role}: {msg['content']}")
        history_text = "\n".join(parts)

    rag_prompt = build_rag_prompt(user_query, relevant_docs)
    if history_text:
        rag_prompt = f"对话历史：\n{history_text}\n\n---\n\n{rag_prompt}"

    system_prompt = "你是一位专业、友好的健康管理和健身教练助手。基于知识库内容回答当前问题，末尾标注参考编号。只回答当前问题，不要生成额外的问答对或多轮对话内容。"

    return [
        SystemMessage(content=system_prompt),
        HumanMessage(content=rag_prompt)
    ]


# ========== 主界面 ==========
for message in st.session_state.messages:
    with st.chat_message(message["role"]):
        st.markdown(message["content"])

if prompt := st.chat_input("请输入您的健康或健身问题..."):
    st.session_state.messages.append({"role": "user", "content": prompt})
    with st.chat_message("user"):
        st.markdown(prompt)

    with st.chat_message("assistant"):
        # 阶段1：检索
        with st.status("🔍 正在检索相关知识...", expanded=False) as status:
            context_docs = do_retrieve(prompt)
            status.update(
                label=f"✅ 检索完成，找到 {len(context_docs)} 篇相关资料",
                state="complete"
            )

        # 阶段2：生成回答
        messages = build_messages(prompt, context_docs, st.session_state.messages[:-1])
        start_time = time.time()

        if st.session_state.llm is None:
            # 模型未就绪：提前给出明确提示，避免 NoneType.invoke 报错
            st.error("❌ 模型未就绪，无法生成回答。请检查侧边栏的模型状态。")
            full_answer = "模型未就绪。"
        elif model_choice == "finetuned":
            # 本地微调模式：流式生成
            answer_container = st.empty()
            full_answer = ""
            try:
                for chunk in st.session_state.llm.stream(messages):
                    # AIMessageChunk 使用 content 属性获取文本
                    text = getattr(chunk, 'content', '')
                    full_answer += text
                    answer_container.markdown(full_answer + "▌")
                answer_container.markdown(full_answer)
            except Exception as e:
                st.error(f"生成回答时出错：{str(e)}")
                full_answer = "抱歉，生成回答时出错。"
        else:
            # 在线 API 模式：普通生成
            with st.spinner("🧠 正在生成回答..."):
                try:
                    result = st.session_state.llm.invoke(messages)
                    full_answer = result.content
                    st.markdown(full_answer)
                except Exception as e:
                    st.error(f"生成回答时出错：{str(e)}")
                    full_answer = "抱歉，生成回答时出错。"

        elapsed = time.time() - start_time
        st.caption(f"⏱️ 生成耗时: {elapsed:.1f}秒")

        # 参考资料
        if context_docs:
            with st.expander("📚 参考资料"):
                for i, doc in enumerate(context_docs, 1):
                    sim = doc.get('similarity', 0)
                    source = doc.get('source', '未知来源')
                    st.markdown(f"**{i}. {doc['title']}** (相关度: {sim:.2f})")
                    st.caption(f"来源: {source}")
                    st.markdown("---")

        st.session_state.messages.append({"role": "assistant", "content": full_answer})

st.caption("RAG 检索增强 · BM25 + CrossEncoder 重排 · 知识库驱动")
