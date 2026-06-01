# 关键事实与数据

## 项目名称
基于 RAG + LoRA 微调的健康管理 AI 助手

## 项目类型
深度学习课程大作业汇报

## 数据指标

### 知识库
- 20 篇权威文档
- 112 个结构化章节（sections）
- 8 个知识分类：权威指南、健身训练、营养饮食、运动损伤、恢复休息、柔韧性、心理健康、特殊人群
- 来源：WHO、ACSM、AHA、中国营养学会等

### 检索系统
- 升级前：TF-IDF + 英文停用词（中文失效）
- 升级后：BM25 + jieba 中文分词 + CrossEncoder 重排序（ms-marco-MiniLM）

### LoRA 微调 (v1)
- 基座模型：Qwen2.5-7B-Instruct
- 量化：4-bit NF4 (QLoRA)
- LoRA r = 8, alpha = 16
- Target modules: q_proj, k_proj, v_proj, o_proj (4 层注意力)
- 可训练参数：11M / 7.6B ≈ 0.53%
- 训练数据：172 条 Alpaca 格式
- Epochs: 2 (72 steps)
- Learning rate: 3e-4
- 训练时长：7 分钟
- 最终 train_loss: 0.97
- 适配器大小：20 MB
- GPU：NVIDIA GeForce RTX 4060 Laptop 8GB
- 峰值显存：9.9 GB

### LoRA 微调 (v2 计划)
- LoRA r = 16, alpha = 32
- Target modules: q/k/v/o/gate/up/down_proj (7 层，含 MLP)
- 训练数据：476 条（Kimi 蒸馏 + v1）
- Epochs: 3
- 预计适配器：≈ 80 MB

### 效果评测（Base vs Fine-tuned v1, 10分制）
| 维度 | Base | Fine-tuned | 变化 |
|------|------|-----------|------|
| 结构化程度 | 6.0 | 9.5 | +3.5 |
| 专业术语 | 7.0 | 8.5 | +1.5 |
| 量化数据 | 6.5 | 9.0 | +2.5 |
| 来源引用 | 5.0 | 8.0 | +3.0 |
| 语言流畅度 | 9.0 | 7.0 | -2.0 |
| 事实准确性 | 8.5 | 7.5 | -1.0 |

### 三模切换系统
1. Kimi API (moonshot-v1-32k) — 在线，32K 上下文
2. 本地 GGUF (Qwen2.5-7B Q4_K_M) — CPU 推理
3. LoRA 微调 (PEFT + 4-bit) — GPU 推理，领域专家

### 技术栈
Python · Streamlit · LangChain · scikit-learn · transformers · PEFT · bitsandbytes · jieba · rank-bm25 · sentence-transformers
