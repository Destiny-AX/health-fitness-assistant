#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Streamlit Cloud 部署脚本 - 无需 Git 命令行
使用 GitHub API 直接上传代码
"""

import os
import sys
import json
import base64
import urllib.request
import urllib.error
from pathlib import Path

# ========== 配置区域 ==========
# 请在这里填入你的 GitHub Token
# 获取方式: https://github.com/settings/tokens → Generate new token (classic) → 勾选 repo
GITHUB_TOKEN = os.getenv("GITHUB_TOKEN", "")
REPO_NAME = "health-fitness-rag-assistant"
REPO_DESC = "基于 RAG 技术的健康管理和健身教练智能问答系统"
# =============================


def api_call(url, method="GET", data=None, token=None):
    """调用 GitHub API"""
    headers = {
        "Accept": "application/vnd.github.v3+json",
        "User-Agent": "Deploy-Script"
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"
    
    req = urllib.request.Request(url, method=method)
    for k, v in headers.items():
        req.add_header(k, v)
    
    if data is not None:
        req.add_header("Content-Type", "application/json")
        req.data = json.dumps(data).encode('utf-8')
    
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            body = resp.read().decode()
            return resp.status, json.loads(body) if body else {}
    except urllib.error.HTTPError as e:
        body = e.read().decode()
        try:
            return e.code, json.loads(body)
        except:
            return e.code, {"message": body}
    except Exception as e:
        return -1, {"error": str(e)}


def get_username(token):
    status, data = api_call("https://api.github.com/user", token=token)
    return data.get("login") if status == 200 else None


def create_or_get_repo(token, username):
    """创建或获取仓库"""
    # 尝试创建
    status, data = api_call(
        "https://api.github.com/user/repos",
        method="POST",
        data={"name": REPO_NAME, "description": REPO_DESC, "private": False, "auto_init": False},
        token=token
    )
    if status == 201:
        print(f"✅ 仓库创建成功")
        return data
    elif status == 422:
        # 已存在，获取
        status, data = api_call(f"https://api.github.com/repos/{username}/{REPO_NAME}", token=token)
        if status == 200:
            print(f"⚠️ 仓库已存在，复用")
            return data
    print(f"❌ 仓库操作失败: {data}")
    return None


def upload_file(token, repo_full, path_in_repo, local_path):
    """上传文件到 GitHub"""
    with open(local_path, 'rb') as f:
        content = base64.b64encode(f.read()).decode()
    
    status, data = api_call(
        f"https://api.github.com/repos/{repo_full}/contents/{path_in_repo}",
        method="PUT",
        data={"message": f"add {path_in_repo}", "content": content},
        token=token
    )
    return status in [200, 201]


def collect_files():
    """收集需要上传的文件"""
    base = Path(__file__).parent
    files = []
    
    # 核心文件
    for name in ["streamlit_app.py", "requirements.txt", "packages.txt", ".gitignore"]:
        p = base / name
        if p.exists():
            files.append((str(p), name))
    
    # src 目录下的 py 文件
    src = base / "src"
    if src.exists():
        for p in src.rglob("*.py"):
            rel = str(p.relative_to(base)).replace("\\", "/")
            files.append((str(p), rel))
    
    # .streamlit 配置
    cfg = base / ".streamlit" / "config.toml"
    if cfg.exists():
        files.append((str(cfg), ".streamlit/config.toml"))
    
    return files


def main():
    print("=" * 60)
    print("🚀 Streamlit Cloud 部署脚本")
    print("=" * 60)
    
    token = GITHUB_TOKEN
    if not token:
        print("\n❌ 缺少 GITHUB_TOKEN")
        print("请设置环境变量 GITHUB_TOKEN，或修改脚本中的 GITHUB_TOKEN 变量")
        print("获取方式: https://github.com/settings/tokens")
        return 1
    
    username = get_username(token)
    if not username:
        print("❌ Token 无效")
        return 1
    print(f"👤 用户: {username}")
    
    repo = create_or_get_repo(token, username)
    if not repo:
        return 1
    
    repo_full = repo["full_name"]
    print(f"📁 仓库: {repo_full}")
    print(f"   {repo['html_url']}")
    
    files = collect_files()
    print(f"\n📤 上传 {len(files)} 个文件...")
    ok = 0
    for local, remote in files:
        print(f"   {remote} ...", end=" ", flush=True)
        if upload_file(token, repo_full, remote, local):
            print("✅")
            ok += 1
        else:
            print("❌")
    
    print(f"\n✅ 完成: {ok}/{len(files)}")
    print("\n" + "=" * 60)
    print("下一步:")
    print("1. 访问 https://streamlit.io/cloud")
    print("2. Sign in with GitHub")
    print("3. New app → 选择此仓库 → Main file: streamlit_app.py → Deploy")
    print("4. Settings → Secrets → 添加 kimi_general_api_key")
    print("=" * 60)
    return 0


if __name__ == "__main__":
    sys.exit(main())
