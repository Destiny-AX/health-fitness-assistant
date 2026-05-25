# Kimi API 配置说明

## 快速开始

### 方法 1：通过环境变量配置（推荐）

设置系统环境变量 `KIMI_API_KEY` 为你的 Kimi API Key。

### 方法 2：通过 .env 文件配置

1. 复制 `.env.example` 为 `.env`
   ```bash
   copy .env.example .env
   ```

2. 编辑 `.env` 文件，替换 `your_kimi_api_key_here` 为你的真实 Kimi API Key

3. 启动应用

## 启动应用

在项目目录下运行：

```bash
# 先构建知识库
python src/knowledge_base.py

# 再启动 Streamlit
streamlit run src/app.py
```

或者直接使用 Windows 批处理脚本：
```bash
start.bat
```

## 获取 Kimi API Key

访问 https://platform.moonshot.cn/ 获取你的 API Key。
