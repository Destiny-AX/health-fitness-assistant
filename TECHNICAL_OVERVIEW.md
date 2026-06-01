# 健康管理 AI 助手 — 技术架构说明

## 一、项目概述

基于 **RAG 检索增强 + LoRA 领域微调** 的健康管理问答系统，支持双模切换（在线 API / 本地微调），部署于 Streamlit Web 界面。

---

## 二、系统架构

```
┌─────────────────────────────────────────────────────────┐
│  UI Layer — Streamlit 多轮对话界面                        │
│  • 双模切换（在线 DeepSeek / 本地 LoRA v2）               │
│  • 引用展示 · 检索进度 · 生成耗时统计                      │
├─────────────────────────────────────────────────────────┤
│  RAG Core — 检索增强模块                                  │
│  • 查询扩展（可选，LLM 改写）                             │
│  • BM25 召回（jieba 分词，Top-10）                        │
│  • CrossEncoder 重排（ms-marco-MiniLM，Top-3）            │
├─────────────────────────────────────────────────────────┤
│  LLM Layer — 双模推理引擎                                 │
│  • 在线：DeepSeek API（deepseek-chat）                    │
│  • 本地：Qwen2.5-7B-Instruct + LoRA v2（4-bit QLoRA）     │
└─────────────────────────────────────────────────────────┘
```

---

## 三、核心模块说明

### 3.1 文件结构

```
health_fitness_assistant/
├── streamlit_app.py              # 主应用入口（UI + 交互逻辑）
├── src/
│   ├── llm_factory.py            # 模型工厂（在线 API / 本地 PEFT）
│   ├── retriever.py              # 混合检索器（BM25 + CrossEncoder）
│   ├── knowledge_base_structured.py  # 结构化知识库（20篇/112章节）
│   └── utils.py                  # 工具函数（Prompt 构建等）
├── data/
│   ├── finetune_train_v2.json    # v2 训练数据（95条高质量）
│   └── finetune_val_v2.json      # v2 验证数据
├── models/
│   ├── Qwen2.5-7B-Instruct/      # 基座模型（需单独下载，~15GB）
│   └── health-lora-adapter-v2/   # LoRA v2 适配器（~20MB）
├── ppt_assets/                   # PPT 素材
├── requirements.txt              # 依赖列表
└── .env.example                  # 环境变量模板
```

### 3.2 关键模块详解

#### `llm_factory.py` — 模型工厂

| 函数 | 功能 |
|------|------|
| `create_llm()` | 工厂入口，根据模式选择创建对应 LLM |
| `create_deepseek_llm()` | 在线模式：调用 DeepSeek API |
| `create_peft_llm()` | 本地模式：加载 4-bit 量化基座 + LoRA v2 适配器 |
| `PeftChatModel._generate()` | 非流式生成（在线模式备用） |
| `PeftChatModel._stream()` | **流式生成**（本地模式，TextIteratorStreamer） |

**本地模型加载配置：**
- 量化：4-bit NF4（QLoRA）
- 显存限制：`max_memory={0: "6GiB"}`（适配 RTX 4060 8GB）
- 目标模块：q_proj, k_proj, v_proj, o_proj
- 生成参数：max_new_tokens=512, temperature=0.7

#### `retriever.py` — 混合检索器

```python
检索流程：
用户查询 → [可选] 查询扩展 → BM25 召回 Top-10 → CrossEncoder 重排 Top-3
```

| 组件 | 实现 | 作用 |
|------|------|------|
| 分词 | jieba | 中文精准分词 |
| 召回 | rank-bm25 | 快速粗排，Top-10 |
| 重排 | sentence-transformers (ms-marco-MiniLM) | 语义精排，Top-3 |

#### `streamlit_app.py` — 主应用

**状态管理：**
- `st.session_state.llm` — 当前 LLM 实例
- `st.session_state.retriever` — 检索器实例
- `st.session_state.messages` — 对话历史

**交互流程：**
```
用户输入 → RAG 检索（显示进度）→ 构建 Prompt → 流式生成（逐字输出）→ 显示耗时
```

---

## 四、LoRA 微调技术细节

### 4.1 版本演进

| 指标 | v1（基线） | v2（上线） |
|------|-----------|-----------|
| LoRA r | 8 | 16 |
| LoRA alpha | 16 | 32 |
| 训练数据 | 172 条（模板生成） | 95 条（人工清洗） |
| 数据质量 | 75% 低质量模板 | 100% 高质量筛选 |
| Epochs | 2 | 3 |
| 学习率 | 3e-4 | 2e-4 |
| 训练时长 | ~7 min | ~10 min |
| 适配器大小 | 20 MB | ~20 MB |

### 4.2 v2 数据清洗策略

保留标准：
1. **来源明确** — 有权威出处（WHO、ACSM、AHA 等）
2. **逻辑完整** — 问题-回答-引用三要素齐全
3. **格式规范** — 结构化输出、编号清晰

### 4.3 效果对比

| 指标 | Base | v1 | v2 |
|------|------|-----|-----|
| 结构化程度 | 6.0 | 9.5 | 9.5+ |
| 来源引用 | 5.0 | 8.0 | 8.5 |
| 语言流畅度 | 9.0 | 7.0 | **8.0** ↑ |
| 事实准确性 | 8.5 | 7.5 | **8.0** ↑ |

**结论：** v2 在保持结构化优势的同时，显著改善了 v1 的流畅度下降问题。

---

## 五、部署说明

### 5.1 环境要求

| 组件 | 要求 |
|------|------|
| Python | 3.10+ |
| GPU | NVIDIA RTX 4060 8GB（本地模型必需） |
| CUDA | 12.x |
| 内存 | 16GB+（加载模型时需要） |

### 5.2 安装步骤

```bash
# 1. 创建 conda 环境
conda create -n health-ai python=3.10
conda activate health-ai

# 2. 安装依赖
pip install -r requirements.txt

# 3. 配置 API Key（可选，在线模式需要）
cp .env.example .env
# 编辑 .env，填入 DEEP_SEEK_API_KEY

# 4. 下载基座模型（本地模式需要）
# 从 HuggingFace 或 ModelScope 下载 Qwen2.5-7B-Instruct
# 放入 models/Qwen2.5-7B-Instruct/

# 5. 启动应用
streamlit run streamlit_app.py
```

### 5.3 依赖列表（requirements.txt）

```
streamlit>=1.28
langchain>=0.1.0
langchain-openai>=0.0.5
transformers>=4.36.0
peft>=0.7.0
bitsandbytes>=0.41.0
torch>=2.1.0
sentence-transformers>=2.2.0
rank-bm25>=0.2.2
jieba>=0.42.1
scikit-learn>=1.3.0
python-dotenv>=1.0.0
```

---

## 六、常见问题

### Q1: 本地模型加载报错 "GPU RAM 不足"
**解决：** 已配置 `max_memory={0: "6GiB"}`，确保关闭其他占用显存的程序。

### Q2: 流式生成出现 `'GenerationChunk' object has no attribute 'message'`
**解决：** 使用 `chunk.text` 而非 `chunk.content` 获取生成文本。

### Q3: 检索结果不准确
**解决：** 检查是否启用"启用重排序"，CrossEncoder 可显著提升语义匹配质量。

---

## 七、课程相关

- **课程**：深度学习
- **技术栈**：RAG + LoRA + Streamlit
- **基座模型**：Qwen2.5-7B-Instruct
- **训练硬件**：RTX 4060 Laptop 8GB
- **训练框架**：PEFT + TRL (SFTTrainer)
