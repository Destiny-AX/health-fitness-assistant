@echo off
REM Pure ASCII batch - LoRA inference test
cd /d d:\Trae_Solo_Project\deeplearning_final\health_fitness_assistant

set HF_ENDPOINT=https://hf-mirror.com
set HF_HUB_OFFLINE=1
set TRANSFORMERS_OFFLINE=1
set HF_HOME=d:\Trae_Solo_Project\deeplearning_final\health_fitness_assistant\.hf_cache
set HF_HUB_CACHE=d:\Trae_Solo_Project\deeplearning_final\health_fitness_assistant\.hf_cache\hub

echo ============================================
echo LoRA Inference Test - Base vs Fine-tuned
echo ============================================
echo.

call C:\Users\33501\__dev_env\miniconda3\Scripts\activate.bat d2l
if errorlevel 1 (
    echo [ERROR] conda activate failed
    pause
    exit /b 1
)

python -u test_lora.py
pause
