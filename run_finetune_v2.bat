@echo off
REM Pure ASCII - LoRA v2 fine-tuning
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
echo LoRA v2 Fine-tuning
echo Base:   Qwen2.5-7B-Instruct (4-bit QLoRA)
echo Data:   data/finetune_train_v2.json (v3 cleaned, 95 samples)
echo LoRA:   r=16, alpha=32, target=q/k/v/o
echo Epochs: 3
echo GPU:    RTX 4060 Laptop 8GB
echo ETA:    ~25 minutes
echo ============================================
echo.

echo [INFO] Activating conda d2l environment...
call C:\Users\33501\__dev_env\miniconda3\Scripts\activate.bat d2l
if errorlevel 1 (
    echo [ERROR] conda activate failed
    pause
    exit /b 1
)

echo [OK] Python version:
python --version

echo.
echo [INFO] Checking GPU...
python -c "import torch; assert torch.cuda.is_available(); print(f'GPU: {torch.cuda.get_device_name(0)}'); print(f'VRAM: {torch.cuda.get_device_properties(0).total_memory/1024**3:.1f} GB')"
if errorlevel 1 (
    echo [ERROR] GPU not available
    pause
    exit /b 1
)
echo [OK] GPU ready

echo.
echo [INFO] Checking v2 dataset...
if not exist "data\finetune_train_v2.json" (
    echo [WARN] v2 dataset not found, generating from template fallback...
    python scripts\build_finetune_data_v2.py
    if errorlevel 1 (
        echo [ERROR] dataset generation failed
        pause
        exit /b 1
    )
)
echo [OK] v2 dataset ready

echo.
echo [INFO] Checking base model...
if not exist "models\Qwen2.5-7B-Instruct\config.json" (
    echo [ERROR] Base model not found. Run download_model.bat first.
    pause
    exit /b 1
)
echo [OK] Base model found

echo.
echo [INFO] Starting v2 training...
echo.
python -u finetune_run_v2.py

if errorlevel 1 (
    echo.
    echo [ERROR] Training failed
    pause
    exit /b 1
)

echo.
echo ============================================
echo [SUCCESS] v2 Fine-tuning completed!
echo ============================================
echo LoRA v2 adapter: models\health-lora-adapter-v2
echo.
echo Next step: run test_lora.bat to compare v1 vs v2
echo ============================================
pause
