#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
全自动部署脚本 — 纯 Python，无需 Git 命令行
从系统环境变量读取 GitHub Token，通过 API 完成所有操作
"""
import os
import sys
import json
import base64
import urllib.request
import urllib.error
from pathlib import Path

TOKEN = os.getenv("DESTIN_GITHUB_TOKEN", "")
REPO_NAME = "health-fitness-rag-assistant"
REPO_DESC = "基于 RAG 技术的健康管理和健身教练智能问答系统"


def api(method, url, data=None):
    headers = {
        "Accept": "application/vnd.github.v3+json",
        "Authorization": f"Bearer {TOKEN}",
        "User-Agent": "AutoDeployScript"
    }
    req = urllib.request.Request(url, method=method)
    for k, v in headers.items():
        req.add_header(k, v)
    if data is not None:
        req.add_header("Content-Type", "application/json")
        req.data = json.dumps(data).encode()
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            body = r.read().decode()
            data = json.loads(body) if body else {}
            return r.status, data
    except urllib.error.HTTPError as e:
        body = e.read().decode()
        try:
            return e.code, json.loads(body)
        except:
            return e.code, {"message": body, "raw": body}
    except Exception as e:
        return -1, {"error": str(e)}


def collect_files():
    base = Path(__file__).parent
    files = []
    
    core = ["streamlit_app.py", "requirements.txt", "packages.txt", ".gitignore"]
    for name in core:
        p = base / name
        if p.exists():
            files.append((str(p), name))
    
    src = base / "src"
    if src.exists():
        for p in src.rglob("*.py"):
            if "__pycache__" in str(p):
                continue
            rel = str(p.relative_to(base)).replace("\\", "/")
            files.append((str(p), rel))
    
    cfg = base / ".streamlit" / "config.toml"
    if cfg.exists():
        files.append((str(cfg), ".streamlit/config.toml"))
    
    return files


def main():
    print("=" * 60)
    print("🚀 全自动部署 — Streamlit Cloud")
    print("=" * 60)
    
    if not TOKEN:
        print("\n❌ 未找到 DESTIN_GITHUB_TOKEN 环境变量")
        return 1
    
    token_preview = TOKEN[:8] + "..." + TOKEN[-4:] if len(TOKEN) > 12 else "***"
    print(f"\n🔑 Token: {token_preview}")
    
    # 1. 获取用户名
    print("\n👤 获取 GitHub 用户信息...")
    status, user = api("GET", "https://api.github.com/user")
    if status != 200:
        print(f"❌ Token 无效: {user}")
        return 1
    username = user["login"]
    print(f"   ✅ {username}")
    
    # 2. 创建仓库
    print(f"\n📦 创建仓库 {REPO_NAME}...")
    status, repo = api("POST", "https://api.github.com/user/repos", {
        "name": REPO_NAME,
        "description": REPO_DESC,
        "private": False,
        "auto_init": False
    })
    if status == 422:
        print("   ⚠️ 仓库已存在，复用")
        status, repo = api("GET", f"https://api.github.com/repos/{username}/{REPO_NAME}")
    if status not in [200, 201]:
        print(f"   ❌ 创建失败: {repo}")

        # 尝试通过 gh CLI 创建
        print("   尝试使用 gh 命令行工具...")
        import subprocess
        result = subprocess.run(
            ["gh", "repo", "create", REPO_NAME, "--public", "--description", REPO_DESC],
            capture_output=True, text=True
        )
        if result.returncode == 0:
            print(f"   ✅ 通过 gh CLI 创建成功")
            status, repo = api("GET", f"https://api.github.com/repos/{username}/{REPO_NAME}")
        else:
            print(f"   ❌ gh CLI 也失败了: {result.stderr}")
            return 1
    
    full_name = repo.get("full_name", f"{username}/{REPO_NAME}")
    print(f"   ✅ {full_name}")
    print(f"   🔗 {repo.get('html_url', '')}")
    
    # 3. 上传文件
    files = collect_files()
    print(f"\n📤 上传 {len(files)} 个文件...")
    ok = 0
    for local, remote in files:
        name_display = remote.ljust(40) if len(remote) <= 40 else remote[:37] + "..."
        print(f"   {name_display}", end=" ", flush=True)
        
        with open(local, 'rb') as f:
            content = base64.b64encode(f.read()).decode()
        
        status, result = api("PUT",
            f"https://api.github.com/repos/{full_name}/contents/{remote}",
            {"message": f"添加 {remote}", "content": content}
        )
        
        if status in [200, 201]:
            print("✅")
            ok += 1
        else:
            msg = result.get("message", str(result))[:50]
            print(f"❌ ({msg})")
    
    print(f"\n✅ 上传完成: {ok}/{len(files)}")
    
    # 4. 完成
    print("\n" + "=" * 60)
    print("🎉 部署完成！代码已上传到 GitHub")
    print("=" * 60)
    print(f"\n📎 仓库: {repo.get('html_url', '')}")
    print(f"\n下一步 — Streamlit Cloud (2分钟):")
    print(" 1. 访问 https://streamlit.io/cloud")
    print(" 2. Sign in with GitHub → 授权")
    print(" 3. New app → 选择仓库 health-fitness-rag-assistant")
    print(" 4. Main file path: streamlit_app.py")
    print(" 5. 点击 Deploy!")
    print(" 6. Settings → Secrets → 添加:")
    print("    kimi_general_api_key = sk-JWXEteca5OahZG8EULk7t1Hg4yu8Ag0j5UDDmvmKr7zjG3zt")
    print(f" 7. 获得链接 → 发给同学！")
    print("=" * 60)
    return 0


if __name__ == "__main__":
    sys.exit(main())
