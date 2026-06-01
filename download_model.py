#!/usr/bin/env python3
"""通过 hf-mirror.com 镜像源下载 Qwen2.5-7B-Instruct 模型到 D 盘 - 自动重试版"""
import os
import sys
import time

# 必须在 import huggingface_hub 之前设置
os.environ["HF_ENDPOINT"] = "https://hf-mirror.com"
os.environ["HF_HUB_DOWNLOAD_TIMEOUT"] = "180"
os.environ["NO_PROXY"] = "hf-mirror.com,huggingface.co"
# 将 HF 缓存目录指向 D 盘项目内，避免 C 盘被占用
os.environ["HF_HOME"] = os.path.abspath("./.hf_cache")
os.environ["HF_HUB_CACHE"] = os.path.abspath("./.hf_cache/hub")
# 禁用系统代理
for key in ["HTTP_PROXY", "HTTPS_PROXY", "http_proxy", "https_proxy", "ALL_PROXY", "all_proxy"]:
    os.environ.pop(key, None)

from huggingface_hub import snapshot_download

REPO_ID = "Qwen/Qwen2.5-7B-Instruct"
LOCAL_DIR = "models/Qwen2.5-7B-Instruct"
MAX_RETRIES = 50  # 镜像源经常断连，足够多的重试次数
RETRY_DELAY = 5   # 每次重试间隔（秒）

print(f"[INFO] Mirror:    {os.environ['HF_ENDPOINT']}")
print(f"[INFO] Repo:      {REPO_ID}")
print(f"[INFO] Target:    {os.path.abspath(LOCAL_DIR)}")
print(f"[INFO] HF Cache:  {os.environ['HF_HUB_CACHE']}")
print(f"[INFO] Max retries: {MAX_RETRIES} (auto-resume on disconnect)")
print()

# 自动重试循环：网络断连后等待几秒继续，已下载的分片不会重新下载
for attempt in range(1, MAX_RETRIES + 1):
    try:
        print(f"\n[ATTEMPT {attempt}/{MAX_RETRIES}] Starting download...")
        path = snapshot_download(
            repo_id=REPO_ID,
            local_dir=LOCAL_DIR,
            allow_patterns=[
                "*.json", "*.txt", "*.py",
                "tokenizer*", "vocab*", "merges*",
                "model-*.safetensors", "model.safetensors.index.json",
            ],
            max_workers=2,  # 降低并发，减少服务端断连概率
        )
        print(f"\n[SUCCESS] All files downloaded to: {path}")
        sys.exit(0)
    except KeyboardInterrupt:
        print("\n[ABORT] User interrupted (Ctrl+C). Re-run to resume.")
        sys.exit(130)
    except Exception as e:
        err_msg = str(e)[:200]
        print(f"\n[WARN] Attempt {attempt} failed: {err_msg}")
        if attempt < MAX_RETRIES:
            print(f"[INFO] Retrying in {RETRY_DELAY}s... (completed files are skipped)")
            time.sleep(RETRY_DELAY)
        else:
            print(f"\n[ERROR] Max retries reached. Re-run the script to continue.")
            sys.exit(1)
