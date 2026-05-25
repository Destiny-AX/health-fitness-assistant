#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
使用 cpolar 启动内网穿透（国内可用）
"""

import os
import sys
import time
import urllib.request
import subprocess
from pathlib import Path

def check_streamlit():
    """检查 Streamlit 是否运行"""
    try:
        req = urllib.request.Request("http://localhost:8501")
        with urllib.request.urlopen(req, timeout=2) as response:
            return True
    except:
        return False

def download_cpolar():
    """下载 cpolar"""
    cpolar_path = Path("cpolar.exe")
    if cpolar_path.exists():
        return str(cpolar_path)
    
    print("📥 下载 cpolar...")
    # 使用国内镜像
    url = "https://static.cpolar.com/downloads/releases/3.3.12/cpolar-stable-windows-amd64.zip"
    
    try:
        urllib.request.urlretrieve(url, "cpolar.zip")
        print("✅ 下载完成")
        
        import zipfile
        with zipfile.ZipFile("cpolar.zip", 'r') as z:
            z.extractall(".")
        
        os.remove("cpolar.zip")
        
        if cpolar_path.exists():
            print("✅ cpolar 安装成功")
            return str(cpolar_path)
    except Exception as e:
        print(f"❌ 下载失败: {e}")
    
    return None

def main():
    print("=" * 60)
    print("🚀 启动内网穿透 (cpolar)")
    print("=" * 60)
    
    if not check_streamlit():
        print("❌ Streamlit 未运行，请先启动应用")
        return
    
    print("✅ Streamlit 正在运行 (端口 8501)")
    
    # 下载 cpolar
    cpolar_path = download_cpolar()
    if not cpolar_path:
        print("\n❌ cpolar 安装失败")
        print("\n请手动访问 https://www.cpolar.com 下载安装")
        return
    
    print("\n🚀 启动 cpolar 内网穿透...")
    print("   首次使用需要注册账号: https://dashboard.cpolar.com/signup")
    print("   然后获取 authtoken 并运行: cpolar authtoken 你的token")
    print("\n   现在尝试无认证启动（有限制）...")
    
    try:
        process = subprocess.Popen(
            [cpolar_path, "http", "8501"],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            creationflags=subprocess.CREATE_NEW_CONSOLE
        )
        
        print("\n✅ cpolar 已启动")
        print("   请查看弹出的窗口获取公网 URL")
        print("   或访问 http://localhost:4040 查看状态")
        
        # 等待并尝试获取 URL
        time.sleep(5)
        
        try:
            req = urllib.request.Request("http://localhost:4040/api/tunnels")
            with urllib