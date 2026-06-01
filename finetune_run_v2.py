#!/usr/bin/env python3
"""LoRA 微调 v2 — 健康健身领域 | Qwen2.5-7B + QLoRA | 95条高质量数据 3 epochs

与 v1 的主要差异：
  - 数据来源：finetune_train_v2.json (v3清洗: 60条DeepSeek V4直出 + 52条新补充)
  - LoRA r: 8 → 16 (容量翻倍)
  - LoRA alpha: 16 → 32
  - target_modules: 4 层注意力 (q/k/v/o，去掉MLP提速)
  - epochs: 2 → 3
  - learning_rate: 3e-4 → 2e-4 (更稳定)
  - gradient_accumulation_steps: 4 (等效 batch=4)
  - 输出: models/health-lora-adapter-v2 (与 v1 并存)
"""
import json
import os
import sys
import glob
import torch

# 镜像源 + 离线模式（基座模型已在本地）
os.environ["HF_ENDPOINT"] = "https://hf-mirror.com"
os.environ.setdefault("HF_HUB_DOWNLOAD_TIMEOUT", "120")
os.environ.setdefault("NO_PROXY", "hf-mirror.com,huggingface.co")

# 优先本地基座模型路径
LOCAL_MODEL_DIR = "models/Qwen2.5-7B-Instruct"
MODEL_NAME = LOCAL_MODEL_DIR if os.path.isdir(LOCAL_MODEL_DIR) else "Qwen/Qwen2.5-7B-Instruct"
print(f"模型来源: {MODEL_NAME}")

# v2 适配器输出目录（与 v1 并存，便于对比）
ADAPTER_DIR = "models/health-lora-adapter-v2"
TRAIN_FILE = "data/finetune_train_v2.json"
VAL_FILE = "data/finetune_val_v2.json"

if not os.path.isfile(TRAIN_FILE):
    print(f"[FATAL] 训练数据不存在: {TRAIN_FILE}")
    print("       请先运行 scripts/build_finetune_data_kimi.py 或 build_finetune_data_v2.py")
    sys.exit(1)

if not torch.cuda.is_available():
    print("[FATAL] CUDA 不可用，请在本地 GPU 终端运行此脚本")
    sys.exit(1)

print(f"GPU: {torch.cuda.get_device_name(0)}")
print(f"VRAM: {torch.cuda.get_device_properties(0).total_memory/1024**3:.1f} GB")
print(f"PyTorch: {torch.__version__}")

# ============ 1. 加载数据 ============
print("\n加载 v2 数据集...")
with open(TRAIN_FILE, "r", encoding="utf-8") as f:
    train_raw = json.load(f)
with open(VAL_FILE, "r", encoding="utf-8") as f:
    val_raw = json.load(f)

def fmt(item):
    """Qwen2.5 ChatML 格式拼接"""
    inst = item.get("instruction", "")
    inp = item.get("input", "")
    out = item.get("output", "")
    return {"text": (
        f"<|im_start|>system\n{inst}<|im_end|>\n"
        f"<|im_start|>user\n{inp}<|im_end|>\n"
        f"<|im_start|>assistant\n{out}<|im_end|>"
    )}

train_data = [fmt(x) for x in train_raw]
val_data = [fmt(x) for x in val_raw]
print(f"   原始样本: 训练 {len(train_data)} | 验证 {len(val_data)}")

# 性能优化：过滤极短样本和超长样本
MAX_CHARS = 2400  # 适当放宽（v2 数据 Kimi 生成可能更长）
MIN_CHARS = 50
train_data = [x for x in train_data if MIN_CHARS <= len(x["text"]) <= MAX_CHARS]
val_data = [x for x in val_data if MIN_CHARS <= len(x["text"]) <= MAX_CHARS]
print(f"   过滤后:   训练 {len(train_data)} | 验证 {len(val_data)}")

from datasets import Dataset
train_data = Dataset.from_list(train_data)
val_data = Dataset.from_list(val_data)

# ============ 2. 加载模型 (4-bit QLoRA) ============
print("\n加载 Qwen2.5-7B-Instruct (4-bit)...")
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training
from trl import SFTTrainer, SFTConfig

bnb = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.float16,
    bnb_4bit_use_double_quant=True,
)
model = AutoModelForCausalLM.from_pretrained(
    MODEL_NAME,
    quantization_config=bnb,
    device_map="auto",
    trust_remote_code=True,
    torch_dtype=torch.float16,
    attn_implementation="sdpa",
)
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME, trust_remote_code=True)
tokenizer.pad_token = tokenizer.eos_token
model = prepare_model_for_kbit_training(
    model,
    use_gradient_checkpointing=True,
    gradient_checkpointing_kwargs={"use_reentrant": False},
)

# ============ 3. LoRA 配置（v2 升级版）============
print("配置 LoRA (r=16, alpha=32, target=q/k/v/o)...")
model = get_peft_model(model, LoraConfig(
    r=16,
    lora_alpha=32,
    lora_dropout=0.05,
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj"],
    # 去掉 MLP 三层（gate/up/down），速度为 v1 的 2×（r=16 vs r=8），单步 ~12s
    bias="none",
    task_type="CAUSAL_LM",
))
model.print_trainable_parameters()
print(f"   显存占用: {torch.cuda.memory_allocated()/1024**3:.1f} GB")

# ============ 4. 训练 ============
print(f"\n开始训练 v2 (3 epochs)...")
trainer = SFTTrainer(
    model=model,
    processing_class=tokenizer,
    train_dataset=train_data,
    eval_dataset=val_data,
    args=SFTConfig(
        output_dir="models/health-lora-checkpoint-v2",
        dataset_text_field="text",
        max_seq_length=768,
        per_device_train_batch_size=1,
        gradient_accumulation_steps=4,       # v1同款，等效batch=4（数据量+35%够收敛）
        gradient_checkpointing=True,
        gradient_checkpointing_kwargs={"use_reentrant": False},
        num_train_epochs=3,
        learning_rate=2e-4,
        fp16=True,
        logging_steps=2,                     # v2 步数更多，2 步 log 减少噪声
        save_strategy="no",
        eval_strategy="no",
        warmup_ratio=0.05,
        lr_scheduler_type="cosine",
        optim="paged_adamw_8bit",
        weight_decay=0.01,
        seed=42,
        report_to="none",
        dataloader_num_workers=0,
        group_by_length=True,
    ),
)
trainer.train()

# ============ 5. 保存 v2 适配器 ============
print(f"\n保存 v2 模型到 {ADAPTER_DIR}...")
os.makedirs("models", exist_ok=True)
# 双保险保存（沿用 v1 验证有效的逻辑）
trainer.save_model(ADAPTER_DIR)
model.save_pretrained(ADAPTER_DIR, safe_serialization=True)
tokenizer.save_pretrained(ADAPTER_DIR)

# 校验权重文件
weight_files = glob.glob(f"{ADAPTER_DIR}/adapter_model.*")
if weight_files:
    size_mb = sum(os.path.getsize(f) for f in weight_files) / 1024 / 1024
    print(f"   [OK] 权重文件: {[os.path.basename(f) for f in weight_files]} ({size_mb:.1f} MB)")
else:
    print(f"   [WARN] 权重文件未保存! 请检查 {ADAPTER_DIR}")
print(f"   峰值显存: {torch.cuda.max_memory_allocated()/1024**3:.1f} GB")

# ============ 6. 快速验证 ============
print(f"\n快速测试...")
from transformers import pipeline
model.eval()
test_pipe = pipeline("text-generation", model=model, tokenizer=tokenizer)
r = test_pipe(
    "你是一位健身教练。请回答：成年人每周应该进行多少有氧运动？",
    max_new_tokens=300,
    do_sample=False,
)[0]["generated_text"]
print(f"   回复: {r[:500]}...")

print(f"\nv2 微调完成！")
print(f"   LoRA v2 适配器: {ADAPTER_DIR}")
print(f"   下一步: 运行 test_lora.bat 对比 v1/v2")
