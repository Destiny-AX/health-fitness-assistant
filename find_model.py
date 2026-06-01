# -*- coding: utf-8 -*-
"""搜索本机上所有的 Qwen 模型权重文件"""
import os
from pathlib import Path

# 搜索常见的模型存储位置
search_paths = [
    "D:\\",
    "C:\\Users\\33501\\.cache\\huggingface",
    "C:\\Users\\33501\\.cache\\modelscope",
    "C:\\Users\\33501",
]

patterns = ["model-00001-of-00004.safetensors", "model.safetensors"]

print("=== 搜索 Qwen 基座模型权重文件 ===\n")
found = []

for base in search_paths:
    if not os.path.exists(base):
        continue
    print(f"扫描: {base}")
    try:
        for root, dirs, files in os.walk(base):
            # 跳过系统目录加速
            dirs[:] = [d for d in dirs if not d.startswith('.') or d in ('.cache',)]
            if any(skip in root.lower() for skip in [
                'windows\\system', 'program files', 'recycle', 'appdata\\local\\temp'
            ]):
                continue
            for f in files:
                if f in patterns or (f.startswith("model-") and f.endswith(".safetensors")):
                    full_path = os.path.join(root, f)
                    try:
                        size_gb = os.path.getsize(full_path) / 1024**3
                        if size_gb > 0.5:  # 只关心大文件
                            found.append((full_path, size_gb))
                            print(f"  找到: {full_path} ({size_gb:.2f} GB)")
                    except OSError:
                        pass
    except PermissionError:
        pass

print(f"\n=== 总共找到 {len(found)} 个候选文件 ===")
for path, size in found:
    print(f"{size:.2f} GB | {path}")
