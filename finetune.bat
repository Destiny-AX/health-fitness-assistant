@echo off
chcp 65001 >nul
title 🏋️ LoRA 微调 — Qwen2.5-7B + 健康健身数据
cd /d d:\Trae_Solo_Project\deeplearning_final\health_fitness_assistant

echo ============================================
echo 🏋️ LoRA 微调训练
echo    GPU: RTX 4060 Laptop 8GB
echo    模型: Qwen2.5-7B-Instruct (4-bit QLoRA)
echo    数据: 172条 (训练146 + 验证26)
echo    预计: 15-20分钟
echo ============================================
echo.

echo 📦 激活 conda d2l 环境...
call C:\Users\33501\__dev_env\miniconda3\Scripts\activate.bat d2l
if %ERRORLEVEL% NEQ 0 (
    echo ❌ 环境激活失败
    pause & exit /b 1
)
echo ✅ Python: 
python --version

echo.
echo 🎮 检查 GPU...
python -c "import torch; assert torch.cuda.is_available(), 'GPU不可用'; print(f'   GPU: {torch.cuda.get_device_name(0)}'); print(f'   VRAM: {torch.cuda.get_device_properties(0).total_mem/1024**3:.1f} GB')"
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ GPU不可用！请检查:
    echo 1. NVIDIA驱动是否安装
    echo 2. Windows图形设置 → 将python.exe设为"高性能"
    pause & exit /b 1
)
echo ✅ GPU 就绪

echo.
echo 📦 检查依赖...
python -c "import bitsandbytes, peft, trl; print('   ✅ OK')" 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo   安装中...
    pip install bitsandbytes peft trl accelerate datasets --quiet
)

echo.
echo 🚀 开始训练...
echo.
python -u finetune_run.py

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ============================================
    echo 🎉 微调完成！
    echo ============================================
    echo.
    echo 📁 LoRA 适配器: models\health-lora-adapter
    echo.
    echo 导出 GGUF:
    echo   git clone https://github.com/ggerganov/llama.cpp
    echo   cd llama.cpp && pip install gguf
    echo   python convert_hf_to_gguf.py ..\models\health-lora-adapter --outfile ..\models\health-fitness-7b-q4_k_m.gguf --outtype q4_k_m
    echo.
    echo 然后在 Streamlit 中选择 "健康健身微调模型"
    echo ============================================
) else (
    echo ❌ 训练失败
)

pause
