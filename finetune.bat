@echo off
chcp 65001 >nul
title 🏋️ 健康健身助手 LoRA 微调

echo ============================================
echo 🏋️ 健康健身助手 LoRA 微调
echo ============================================
echo.
echo 🎮 GPU: RTX 4060 Laptop (8GB VRAM)
echo 📊 数据集: 172 条 Q&A (训练146 + 验证26)
echo 🧠 基座模型: Qwen2.5-7B-Instruct (4-bit QLoRA)
echo ⏱️  预计时间: 15-20 分钟
echo.

REM ============================================
REM 1. 激活 conda d2l 环境
REM ============================================
echo 📦 步骤 1/5: 激活 conda 环境...
call C:\Users\33501\__dev_env\miniconda3\Scripts\activate.bat d2l

echo ✅ d2l 环境已激活
echo    Python: 
python --version
echo    PyTorch:
python -c "import torch; print(f'   {torch.__version__} + CUDA {torch.version.cuda}'); print(f'   GPU: {torch.cuda.get_device_name(0)}' if torch.cuda.is_available() else '   GPU: NOT DETECTED - 请检查 NVIDIA 驱动')"

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ 环境激活失败！
    pause
    exit /b 1
)

echo.
echo 📦 步骤 2/5: 安装微调依赖...
pip install unsloth transformers datasets peft accelerate bitsandbytes trl xformers --quiet
echo ✅ 依赖安装完成

echo.
echo 📦 步骤 3/5: 验证 GPU...
python -c "import torch; assert torch.cuda.is_available(), 'GPU不可用！请在NVIDIA控制面板中将此终端设为高性能模式'"
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ GPU 不可用！
    echo.
    echo 请在 Windows 设置中修复：
    echo 1. 打开 Windows 设置 → 系统 → 显示 → 图形设置
    echo 2. 添加此终端程序并设为"高性能"
    echo 或者：
    echo 1. 打开 NVIDIA 控制面板
    echo 2. 管理 3D 设置 → 程序设置
    echo 3. 添加 python.exe 设为"高性能 NVIDIA 处理器"
    pause
    exit /b 1
)
echo ✅ GPU 就绪

echo.
echo ============================================
echo 🚀 步骤 4/5: 开始 LoRA 微调训练
echo ============================================
echo.
echo 训练参数:
echo    LoRA rank: 16
echo    LoRA alpha: 32
echo    Epochs: 3
echo    Batch size: 2
echo    Learning rate: 2e-4
echo    量化: 4-bit QLoRA
echo.

python -c "
import json, os, torch
from unsloth import FastLanguageModel, is_bfloat16_supported
from unsloth.chat_templates import get_chat_template
from transformers import TrainingArguments
from trl import SFTTrainer

torch.cuda.empty_cache()
torch.cuda.reset_peak_memory_stats()

# 加载数据
print('📊 加载数据集...')
with open('data/finetune_train.json', 'r', encoding='utf-8') as f:
    train_raw = json.load(f)
with open('data/finetune_val.json', 'r', encoding='utf-8') as f:
    val_raw = json.load(f)

# 格式化为 Qwen chat template
def format(item):
    inst = item.get('instruction','')
    inp = item.get('input','')
    out = item.get('output','')
    return {
        'text': f\"<|im_start|>system\\n{inst}<|im_end|>\\n<|im_start|>user\\n{inp}<|im_end|>\\n<|im_start|>assistant\\n{out}<|im_end|>\"
    }

train_data = [format(x) for x in train_raw]
val_data = [format(x) for x in val_raw]
print(f'   训练: {len(train_data)} 条 | 验证: {len(val_data)} 条')

# 加载基座模型 (4-bit QLoRA)
print('📥 加载 Qwen2.5-7B-Instruct (4-bit)...')
model, tokenizer = FastLanguageModel.from_pretrained(
    model_name='unsloth/Qwen2.5-7B-Instruct-bnb-4bit',
    max_seq_length=2048,
    dtype=None,
    load_in_4bit=True,
)
tokenizer = get_chat_template(tokenizer, chat_template='qwen-2.5')

# 配置 LoRA
print('🔧 配置 LoRA 适配器...')
model = FastLanguageModel.get_peft_model(
    model,
    r=16,
    target_modules=['q_proj','k_proj','v_proj','o_proj','gate_proj','up_proj','down_proj'],
    lora_alpha=32,
    lora_dropout=0.05,
    bias='none',
    use_gradient_checkpointing='unsloth',
    random_state=42,
)

vram_used = torch.cuda.max_memory_allocated() / 1024**3
print(f'   显存占用: {vram_used:.1f} GB')

# 训练
print('🚀 开始训练 (3 epochs)...')
trainer = SFTTrainer(
    model=model,
    tokenizer=tokenizer,
    train_dataset=train_data,
    eval_dataset=val_data,
    dataset_text_field='text',
    max_seq_length=2048,
    args=TrainingArguments(
        output_dir='models/health-lora-checkpoint',
        per_device_train_batch_size=2,
        gradient_accumulation_steps=4,
        num_train_epochs=3,
        learning_rate=2e-4,
        fp16=not is_bfloat16_supported(),
        bf16=is_bfloat16_supported(),
        logging_steps=5,
        save_steps=50,
        eval_strategy='steps',
        eval_steps=50,
        save_total_limit=2,
        warmup_ratio=0.1,
        lr_scheduler_type='cosine',
        optim='adamw_8bit',
        weight_decay=0.01,
        seed=42,
        report_to='none',
    ),
)

# 训练前显存
vram_before = torch.cuda.memory_allocated() / 1024**3
print(f'   训练前显存: {vram_before:.1f} GB')

trainer.train()

# 训练后统计
vram_after = torch.cuda.max_memory_allocated() / 1024**3
print(f'   训练峰值显存: {vram_after:.1f} GB')

# ============================================
# 步骤 5/5: 保存模型
# ============================================
print('💾 保存 LoRA 适配器...')
model.save_pretrained('models/health-lora-adapter')
tokenizer.save_pretrained('models/health-lora-adapter')
print('   ✅ LoRA 已保存到 models/health-lora-adapter')

print('🔀 合并并导出 16-bit 模型...')
model.save_pretrained_merged('models/health-fitness-merged', tokenizer, save_method='merged_16bit')
print('   ✅ 合并模型已保存到 models/health-fitness-merged')

print()
print('=' * 60)
print('🎉 微调完成！')
print('=' * 60)
print()
print('下一步 - 导出 GGUF (在你的终端中运行):')
print('  1. git clone https://github.com/ggerganov/llama.cpp')
print('  2. cd llama.cpp && mkdir build && cd build && cmake .. && cmake --build . --config Release')
print('  3. python convert_hf_to_gguf.py ../models/health-fitness-merged --outfile ../models/health-fitness-7b-q4_k_m.gguf --outtype q4_k_m')
print()
print('然后在 Streamlit 中选择 "⭐ 健康健身微调模型" 即可使用！')
print('=' * 60)
"

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ 训练失败，请检查错误信息
    pause
    exit /b 1
)

echo.
echo ============================================
echo 🎉 全部完成！
echo ============================================
echo.
echo 📁 LoRA 适配器: models\health-lora-adapter
echo 📁 合并模型: models\health-fitness-merged
echo.
echo 下一步：导出 GGUF → 在 Streamlit 侧边栏选择微调模型
echo.
pause
