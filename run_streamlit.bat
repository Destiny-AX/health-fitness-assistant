@echo off
REM Launch Streamlit with finetuned model support
cd /d d:\Trae_Solo_Project\deeplearning_final\health_fitness_assistant

set HF_ENDPOINT=https://hf-mirror.com
set HF_HUB_OFFLINE=1
set TRANSFORMERS_OFFLINE=1
set HF_HOME=d:\Trae_Solo_Project\deeplearning_final\health_fitness_assistant\.hf_cache
set HF_HUB_CACHE=d:\Trae_Solo_Project\deeplearning_final\health_fitness_assistant\.hf_cache\hub

echo ============================================
echo Health Fitness Assistant - Streamlit App
echo ============================================

call C:\Users\33501\__dev_env\miniconda3\Scripts\activate.bat d2l
if errorlevel 1 (
    echo [ERROR] conda activate failed
    pause
    exit /b 1
)

echo [INFO] Checking deps...
python -c "import streamlit, langchain_core, langchain_community, langchain_openai" 2>nul
if errorlevel 1 (
    echo [INFO] Installing Streamlit + LangChain stack...
    pip install streamlit langchain langchain-core langchain-community langchain-openai python-dotenv jieba rank-bm25 sentence-transformers --quiet
)

echo.
echo [INFO] Starting Streamlit server...
echo Open: http://localhost:8501
echo Sidebar -> select "Health Fitness Fine-tuned Model" to use LoRA
echo Press Ctrl+C to stop
echo.
streamlit run streamlit_app.py --server.port 8501
pause
