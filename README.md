# 深度学习大作业 - 健康管理和健身教练助手

基于 RAG 的健康管理和健身教练智能问答系统。

## 项目简介

这是一个面向健康管理和健身领域的智能问答系统，使用 RAG (Retrieval-Augmented Generation) 技术，结合本地大模型或 API，提供专业的健康咨询、健身指导、营养建议等服务。

## 功能特性

- 📚 专业知识库检索
- 💬 多轮对话支持
- 🎯 健康管理和健身教练角色
- 🖥️ 美观的 Streamlit 界面
- 🏠 完全本地部署

## 项目结构

```
health_fitness_assistant/
├── data/                    # 知识库数据
│   ├── raw/                # 原始文档
│   └── processed/          # 处理后的文档
├── src/
│   ├── knowledge_base.py   # 知识库管理
│   ├── rag_chain.py        # RAG 链实现
│   └── app.py              # Streamlit 应用
├── notebooks/              # 探索性 notebook
├── requirements.txt        # 依赖
└── README.md
```

## 快速开始

### 安装依赖

```bash
pip install -r requirements.txt
```

### 准备知识库

将健康和健身相关的文档放入 `data/raw/` 目录。

### 构建知识库

```bash
python src/knowledge_base.py
```

### 启动应用

```bash
streamlit run src/app.py
```

## 技术栈

- **RAG 框架**: LangChain
- **向量数据库**: ChromaDB
- **前端界面**: Streamlit
- **嵌入模型**: Sentence-Transformers
- **LLM**: 本地模型或 API

## 作业要求对应

- ✅ 专业领域知识库（健康管理和健身）
- ✅ 本地部署的系统
- ✅ 用户界面（Streamlit）
- ✅ 多轮对话支持
- ✅ 实时问答
