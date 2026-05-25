# 健康健身 RAG 系统 — 三项优化实施计划

> **Goal:** 根据老师反馈，完成知识库结构化、检索方法优化、本地模型切换三大改进，提升系统专业性和技术深度。

**Architecture:** 保持现有 Streamlit + RAG + Kimi API 架构，在此基础上增加：(1) 知识库 section 化结构，(2) BM25+jieba 中文检索 + CrossEncoder 重排序，(3) API/本地双模切换接口。

**Tech Stack:** Python, Streamlit, jieba, rank-bm25, sentence-transformers, langchain, llama-cpp-python (可选)

---

## 当前状态分析

| 维度 | 现状 | 问题 |
|------|------|------|
| 知识库 | 20篇大段连续文本 | 无内部结构，检索只能定位到整篇文档 |
| 检索 | TF-IDF + stop_words='english' | 中文分词失效，检索精度低 |
| 模型 | 仅 Kimi API | 无本地模型选项，无法展示深度学习能力 |
| 代码 | streamlit_app.py 与 src/app_rag.py 重复 | 维护成本高 |

---

## 改进一：知识库结构化处理

### 目标

将 [`knowledge_base_expanded.py`](file:///d:/Trae_Solo_Project/deeplearning_final/health_fitness_assistant/src/knowledge_base_expanded.py) 中的 20 篇大段文档拆分为带标签和关键点的结构化 sections。

### 改动文件

- **重写**: `src/knowledge_base_expanded.py` — 将每篇文档的 `content` 改为 `sections` 列表

### 数据结构变化

**改造前**（当前）:
```python
{
    "id": "doc_001",
    "title": "WHO身体活动指南",
    "category": "权威指南",
    "source": "世界卫生组织(WHO)",
    "content": "一大段连续文字..."  # 无内部结构
}
```

**改造后**:
```python
{
    "id": "doc_001",
    "title": "WHO身体活动指南",
    "category": "权威指南",
    "source": "世界卫生组织(WHO)",
    "key_points": ["150分钟有氧", "2天力量训练"],  # 新增
    "sections": [  # 替代 content
        {
            "heading": "成年人有氧运动建议",
            "content": "每周至少150-300分钟中等强度...",
            "tags": ["有氧运动", "成年人", "运动时长", "频率"]
        },
        {
            "heading": "肌肉强化活动建议",
            "content": "每周2天以上中等或高强度...",
            "tags": ["力量训练", "肌肉", "频率", "抗阻"]
        },
        ...
    ]
}
```

### 为什么这样做

- 检索时可以匹配到**具体小节**而非整篇文档，返回的上下文更精准、更短
- `tags` 字段可作为检索权重加成
- `key_points` 可用于快速摘要展示
- 文档级索引方式不变，但 section 结构让外部 API 调用更灵活

### 实现策略

不需要手工逐篇拆分 20 篇文档。写一个 Python 脚本，利用 Kimi API 读取每篇文档的 `content`，自动生成结构化 sections。人工审核后保存。

---

## 改进二：检索方法优化

### 目标

替换当前 TF-IDF（英文分词）为面向中文的 BM25 + jieba 分词 + CrossEncoder 重排序。

### 改动文件

- **新建**: `src/retriever.py` — 统一检索模块
- **修改**: `streamlit_app.py` — 替换 `SimpleRetriever` 为新的 `HybridRetriever`

### 检索流程

```
用户查询 → jieba分词 → BM25召回Top-10 → CrossEncoder重排Top-3 → 返回结构化sections
                ↑                              ↑
          新增 query扩展                sentence-transformers
          (LLM同义词扩展)              (如 bge-reranker-v2-m3)
```

### 各环节说明

| 环节 | 技术 | 说明 |
|------|------|------|
| **中文分词** | `jieba` | 替换 sklearn 默认按字切分，`.cut_for_search()` 模式 |
| **BM25 召回** | `rank-bm25` | TF-IDF 的升级版，考虑文档长度归一化，中文检索效果更好 |
| **查询扩展** | Kimi API | 用户提问前先让 LLM 扩展同义关键词，提高召回率 |
| **重排序** | `CrossEncoder` | BM25 召回 Top-10，再用 CrossEncoder 精排取 Top-3 |

### 新增依赖

```
jieba>=0.42.1           # 中文分词
rank-bm25>=0.2.2        # BM25 检索
sentence-transformers>=3.0  # CrossEncoder 重排序
```

### 降级策略

- 如果 `sentence-transformers` 不可用 → 跳过重排序，直接用 BM25 Top-3
- 如果 `rank-bm25` 不可用 → 回退到当前 TF-IDF 方案
- 如果 Kimi 查询扩展失败 → 直接用原始查询

---

## 改进三：API / 本地模型双模切换

### 目标

在侧边栏增加模型选择器，支持 **Kimi API（默认）** 和 **本地 GGUF 模型** 两种模式。

### 改动文件

- **新建**: `src/llm_factory.py` — 模型工厂，统一两种模式的创建接口
- **修改**: `streamlit_app.py` — 侧边栏增加模型选择器

### 架构设计

```
侧边栏模型选择器
    ├── "Kimi API (在线)" → ChatOpenAI (moonshot-v1-32k) — 默认
    └── "本地模型 (离线)" → LlamaCpp 加载 GGUF 格式模型
                              ├── 自动检测 GPU/CPU
                              ├── INT4 量化支持
                              └── 显示显存/内存占用
```

### 实现细节

```python
# src/llm_factory.py

def create_llm(model_choice: str, **kwargs) -> BaseLLM:
    if model_choice == "kimi":
        return ChatOpenAI(
            model="moonshot-v1-32k",
            base_url="https://api.moonshot.cn/v1",
            api_key=kwargs["api_key"],
            temperature=0.7,
            max_tokens=8000,
        )
    elif model_choice == "local":
        from langchain_community.llms import LlamaCpp
        return LlamaCpp(
            model_path=kwargs.get("model_path", "models/qwen2.5-7b-instruct-q4_k_m.gguf"),
            n_ctx=4096,
            n_threads=kwargs.get("n_threads", 4),
            n_gpu_layers=kwargs.get("n_gpu_layers", -1),  # -1=auto GPU
            temperature=0.7,
            max_tokens=2048,
            verbose=False,
        )
```

### 新增依赖（可选）

```
llama-cpp-python>=0.3.0  # 仅在选择本地模型时需要
```

### 为什么是 GGUF/llama.cpp

- GGUF 是 llama.cpp 的标准格式，社区模型多
- INT4 量化后 7B 模型只需 ~4GB 显存/内存
- `llama-cpp-python` 有 `n_gpu_layers=-1` 自动 GPU 卸载
- 支持 CPU-only 运行（有 GPU 更好，没有也能跑）

### 用户体验

侧边栏：
```
⚙️ 模型设置
  ○ Kimi API (在线)           ← 默认
  ○ 本地模型 (离线)

  本地模型路径: [models/]     ← 仅选择"本地模型"时显示
  ⚠️ 提示: 本地模型需要 4GB+ 内存
```

---

## 完整文件变更清单

| 文件 | 操作 | 说明 |
|------|------|------|
| `src/knowledge_base_expanded.py` | 重写 | 文档改为 sections 结构化 |
| `src/retriever.py` | **新建** | 统一检索模块 (BM25+CrossEncoder) |
| `src/llm_factory.py` | **新建** | 模型工厂，API/本地双模 |
| `streamlit_app.py` | 修改 | 替换检索器、增加模型切换 |
| `src/app_rag.py` | 删除或标记废弃 | 与 streamlit_app.py 合并，消除重复 |
| `requirements.txt` | 修改 | 增加 jieba, rank-bm25, sentence-transformers |
| `requirements_local.txt` | **新建** | 本地模型额外依赖 (llama-cpp-python) |

---

## 实施步骤

### Step 1: 安装新依赖

```bash
pip install jieba rank-bm25 sentence-transformers
```

### Step 2: 知识库结构化

1. 写 `scripts/structure_kb.py`，用 Kimi API 批量处理 20 篇文档
2. 每篇文档拆分为 sections，生成 tags 和 key_points
3. 写入 `knowledge_base_expanded.py`
4. 验证：`check_kb.py` 确认总 section 数和平均长度

### Step 3: 创建检索模块

1. 创建 `src/retriever.py`，包含：
   - `BM25Retriever` 类（jieba 分词 + rank-bm25）
   - `HybridRetriever` 类（BM25 召回 + CrossEncoder 重排）
   - `query_expansion()` 函数（Kimi API 扩展查询）
2. 支持 section-level 和 doc-level 两种检索粒度

### Step 4: 创建模型工厂

1. 创建 `src/llm_factory.py`
2. 实现 `create_llm()` 工厂函数
3. Kimi API 模式不变
4. 本地模式尝试加载 GGUF，失败给出友好提示

### Step 5: 重构主应用

1. 修 `streamlit_app.py`：
   - 移除内嵌 `SimpleRetriever`
   - 从 `src/retriever` 导入 `HybridRetriever`
   - 侧边栏增加模型选择器
   - 从 `src/llm_factory` 导入 `create_llm`
2. 标记 `src/app_rag.py` 为废弃

### Step 6: 更新依赖和文档

1. 更新 `requirements.txt`
2. 更新 `README.md`（新增本地模型部署说明）

### Step 7: 本地测试

1. `streamlit run streamlit_app.py`
2. 验证 Kimi API 模式正常工作
3. 验证检索质量（人工对比改进前后）
4. （可选）下载 GGUF 模型验证本地模式

### Step 8: 推送到 GitHub

1. 提交所有改动
2. 推送到 GitHub
3. Streamlit Cloud 自动重新部署

---

## 验证清单

- [ ] 知识库从 20 篇文档拆分为 ~100 个结构化 sections
- [ ] jieba 中文分词生效，BM25 检索返回合理结果
- [ ] CrossEncoder 重排序后 Top-3 相关性优于纯 BM25
- [ ] 查询扩展功能可用（可选启用）
- [ ] Kimi API 模式与改进前行为一致
- [ ] 本地模型模式框架可用（模型文件按需下载）
- [ ] 参考资料面板正确显示 section 级别来源
- [ ] Streamlit Cloud 部署成功，同学可访问

---

## 假设与决策

1. **知识库结构化**：用 Kimi API 自动拆分，而非手工逐篇处理（效率优先）
2. **CrossEncoder 模型**：使用 `BAAI/bge-reranker-v2-m3`（多语言支持，中文效果良好，约 2.2GB）
3. **本地模型**：架构层面支持但不强制下载（避免仓库变大，按需下载）
4. **代码去重**：将 streamlit_app.py 和 src/app_rag.py 合并，只保留 streamlit_app.py 作为唯一入口
5. **向后兼容**：所有新功能有降级策略，不影响现有功能

---

## 时间估计

| 步骤 | 内容 | 
|------|------|
| Step 1 | 安装依赖 | 
| Step 2 | 知识库结构化 | 
| Step 3 | 检索模块 | 
| Step 4 | 模型工厂 | 
| Step 5 | 重构主应用 | 
| Step 6 | 推送部署 | 
