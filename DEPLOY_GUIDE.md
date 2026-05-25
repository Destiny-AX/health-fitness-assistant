# 🚀 部署指南

## 方案一：Streamlit Cloud（推荐，免费）

### 步骤：

1. **将代码推送到 GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <你的GitHub仓库地址>
   git push -u origin main
   ```

2. **登录 Streamlit Cloud**
   - 访问 https://streamlit.io/cloud
   - 用 GitHub 账号登录

3. **部署应用**
   - 点击 "New app"
   - 选择你的 GitHub 仓库
   - 主文件路径填写：`streamlit_app.py`
   - 点击 "Deploy"

4. **配置 Secrets（API Key）**
   - 在应用管理页面点击 "Settings"
   - 找到 "Secrets" 部分
   - 添加以下内容：
     ```toml
     kimi_general_api_key = "你的Kimi API Key"
     ```
   - 保存后应用会自动重启

5. **访问应用**
   - 部署完成后会获得一个类似 `https://your-app-name.streamlit.app` 的链接
   - 可以直接分享给他人使用

---

## 方案二：Render（备选）

1. 访问 https://render.com
2. 注册账号并连接 GitHub
3. 创建 "New Web Service"
4. 选择 Python 环境
5. 设置启动命令：`streamlit run streamlit_app.py --server.port $PORT`
6. 在 Environment 中添加 `kimi_general_api_key`

---

## 方案三：本地运行（当前方式）

```bash
# 进入项目目录
cd health_fitness_assistant

# 安装依赖
pip install -r requirements.txt

# 运行应用
streamlit run streamlit_app.py
```

---

## ⚠️ 重要提醒

**不要将 API Key 提交到 GitHub！**

- 本地开发：使用 `.env` 文件（已加入 `.gitignore`）
- Streamlit Cloud：使用 Secrets 管理
- Render：使用 Environment Variables

当前 `.gitignore` 已配置忽略 `.env` 文件，确保 API Key 不会泄露。
