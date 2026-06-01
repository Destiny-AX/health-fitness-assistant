@echo off
REM Pure ASCII batch - no Chinese characters to avoid encoding issues
cd /d d:\Trae_Solo_Project\deeplearning_final\health_fitness_assistant

set HF_ENDPOINT=https://hf-mirror.com
set HF_HUB_DOWNLOAD_TIMEOUT=120
set NO_PROXY=hf-mirror.com,huggingface.co
set HF_HOME=d:\Trae_Solo_Project\deeplearning_final\health_fitness_assistant\.hf_cache
set HF_HUB_CACHE=d:\Trae_Solo_Project\deeplearning_final\health_fitness_assistant\.hf_cache\hub
set HTTP_PROXY=
set HTTPS_PROXY=
set http_proxy=
set https_proxy=

echo ============================================
echo Download Qwen2.5-7B-Instruct via HF mirror
echo Mirror: %HF_ENDPOINT%
echo Target: models\Qwen2.5-7B-Instruct
echo Size:   ~15 GB
echo ============================================
echo.

call C:\Users\33501\__dev_env\miniconda3\Scripts\activate.bat d2l
if errorlevel 1 (
    echo [ERROR] conda activate failed
    pause
    exit /b 1
)

echo [INFO] Starting download via Python ^(supports resume^)...
echo.
python download_model.py

if errorlevel 1 (
    echo.
    echo [ERROR] Download failed - re-run this script to resume
    pause
    exit /b 1
)

echo.
echo ============================================
echo [SUCCESS] Model ready at models\Qwen2.5-7B-Instruct
echo Next step: run run_finetune_local.bat
echo ============================================
pause
