# Streamlit Cloud 部署实施计划

> **Goal:** 将健康管理和健身教练 RAG 问答系统部署到 Streamlit Cloud，使其可通过公网 URL 访问，便于分享给同学演示。

**Architecture:** 使用 Streamlit Cloud（官方托管平台）直接托管 Python Streamlit 应用。应用通过 GitHub 仓库同步代码，API Key 通过 Streamlit Secrets 安全管理。

**Tech Stack:** Python, Streamlit, GitHub, Streamlit Cloud, Kimi API

---

## 当前状态分析

- **应用状态:** 本地可运行，基于 Streamlit + RAG + Kimi API
- **入口文件:** `streamlit_app.py`（已创建在根目录）
- **依赖文件:** `requirements.txt`（已精简）
- **配置文件:** `.streamlit/config.toml`（已创建）
- **API Key 管理:** 本地使用 `.env` 文件，已加入 `.gitignore`
- **Git 状态:** 未初始化（`git status` 命令不可用，但目录无 `.git` 文件夹）
- **GitHub 连接:** Trae IDE 已与 GitHub 账号关联

---

## WebSocket 与 HTTP 对比解释

### HTTP 协议
- **模式:** 请求-响应，单向通信
- **连接:** 每次请求建立新连接（HTTP/1.1 支持 keep-alive 但仍是半双工）
- **适用场景:** 静态网页、REST API、文件传输
- **缺点:** 服务器不能主动推送数据到客户端

### WebSocket 协议
- **模式:** 全双工通信，双向实时数据传输
- **连接:** 一次握手建立长连接，后续数据帧双向传输
- **适用场景:** 实时聊天、在线游戏、股票行情、Streamlit 交互式应用
- **优点:** 低延迟、服务器可主动推送、连接开销小

### 为什么 Streamlit 需要 WebSocket
Streamlit 的前端界面需要与 Python 后端保持实时通信：
1. 用户输入问题 → 前端通过 WebSocket 发送到后端
2. 后端调用 Kimi API → 通过 WebSocket 流式传输回答到前端
3. 界面状态更新（如 spinner、消息历史）→ 通过 WebSocket 实时同步

### 为什么 Vercel 不支持 Streamlit
| 特性 | Vercel Serverless | Streamlit 需求 |
|------|------------------|----------------|
| 运行模式 | 请求触发，执行完销毁 | 持续运行，等待交互 |
| 连接方式 | HTTP 短连接 | WebSocket 长连接 |
| 状态管理 | 无状态 | 有状态（session_state） |
| 进程生命周期 | 冷启动，超时限制 | 长期运行进程 |

---

## 部署步骤

### Task 1: 初始化 Git 仓库并提交代码

**目标:** 将项目代码提交到本地 Git 仓库，为推送到 GitHub 做准备。

**Files:**
- 修改: `.gitignore`（确保敏感文件被忽略）

**步骤:**

- [ ] **Step 1: 确认 .gitignore 配置**

确认 `.gitignore` 已包含以下内容：
```gitignore
# Environment variables
.env
.env.local
```

- [ ] **Step 2: 初始化 Git 仓库**

在 Trae 的终端中执行：
```bash
cd d:\Trae_Solo_Project\deeplearning_final\health_fitness_assistant
git init
```

- [ ] **Step 3: 添加所有文件到暂存区**

```bash
git add .
```

- [ ] **Step 4: 提交代码**

```bash
git commit -m "feat: init health fitness RAG assistant"
```

---

### Task 2: 创建 GitHub 仓库并推送代码

**目标:** 在 GitHub 上创建远程仓库，将本地代码推送上去。

**步骤:**

- [ ] **Step 1: 在 GitHub 创建新仓库**

1. 访问 https://github.com/new
2. 仓库名称：`health-fitness-rag-assistant`
3. 选择 **Public**（公开，免费部署需要）
4. 不要勾选 "Initialize this repository with a README"
5. 点击 "Create repository"

- [ ] **Step 2: 关联远程仓库并推送**

在终端执行：
```bash
git remote add origin https://github.com/你的用户名/health-fitness-rag-assistant.git
git branch -M main
git push -u origin main
```

---

### Task 3: 在 Streamlit Cloud 部署应用

**目标:** 连接 GitHub 仓库，完成云端部署。

**步骤:**

- [ ] **Step 1: 登录 Streamlit Cloud**

1. 访问 https://streamlit.io/cloud
2. 点击 "Sign in with GitHub"
3. 授权 Streamlit 访问你的 GitHub 仓库

- [ ] **Step 2: 创建新应用**

1. 点击 "New app"
2. 在 "Repository" 下拉框选择 `health-fitness-rag-assistant`
3. "Branch" 选择 `main`
4. "Main file path" 填写：`streamlit_app.py`
5. 点击 "Deploy"

- [ ] **Step 3: 配置 Secrets（API Key）**

1. 部署页面加载后，点击右下角 "Settings"
2. 找到 "Secrets" 部分
3. 点击编辑，添加以下内容：
```toml
kimi_general_api_key = "sk-JWXEteca5OahZG8EULk7t1Hg4yu8Ag0j5UDDmvmKr7zjG3zt"
```
4. 点击 "Save"
5. 应用会自动重启并加载新的 Secrets

---

### Task 4: 验证部署并分享链接

**目标:** 确认应用正常运行，获取可分享的公网链接。

**步骤:**

- [ ] **Step 1: 等待部署完成**

Streamlit Cloud 会自动安装依赖并启动应用，首次部署可能需要 2-5 分钟。

- [ ] **Step 2: 访问应用**

部署完成后，你会获得一个类似以下格式的链接：
```
https://health-fitness-rag-assistant-你的用户名.streamlit.app
```

- [ ] **Step 3: 功能验证**

在浏览器中打开链接，验证：
1. 页面正常加载，显示 "健康管理和健身教练助手"
2. 侧边栏显示 "✅ Kimi API 已连接"
3. 侧边栏显示 "📚 知识库已加载 (20 篇文档)"
4. 侧边栏显示 "🔍 向量检索已启用"
5. 输入测试问题（如"如何科学减脂"），能正常返回回答和参考资料

- [ ] **Step 4: 分享链接**

将链接复制给同学，他们无需安装任何环境即可直接访问。

---

## 文件变更清单

| 文件 | 操作 | 说明 |
|------|------|------|
| `.gitignore` | 确认 | 确保 `.env` 被忽略 |
| `.git/` | 新建 | Git 仓库初始化 |

---

## 假设与决策

1. **GitHub 仓库名称:** 假设使用 `health-fitness-rag-assistant`，用户可根据需要修改
2. **API Key 安全:** 使用 Streamlit Secrets 管理，不会暴露在代码中
3. **应用可见性:** 选择 Public 仓库以便免费使用 Streamlit Cloud
4. **依赖安装:** Streamlit Cloud 会自动读取 `requirements.txt` 安装依赖

---

## 验证清单

- [ ] Git 仓库初始化成功
- [ ] 代码成功推送到 GitHub
- [ ] Streamlit Cloud 应用部署成功
- [ ] Secrets 配置正确，API 连接成功
- [ ] 知识库加载正常（20篇文档）
- [ ] 向量检索功能正常
- [ ] 对话功能正常，能返回回答和引用
- [ ] 公网链接可访问，同学能正常打开
