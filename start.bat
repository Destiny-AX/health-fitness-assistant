@echo off
REM 健康管理和健身教练助手启动脚本
REM 1. 先构建知识库
REM 2. 再启动 Streamlit 应用

echo ========================================
echo 健康管理和健身教练助手
echo ========================================
echo.

echo [1/2] 正在构建知识库...
python src/knowledge_base.py
if %errorlevel% neq 0 (
    echo 知识库构建失败！
    pause
    exit /b 1
)
echo.

echo [2/2] 正在启动 Streamlit 应用...
echo 应用将在浏览器中打开...
streamlit run src/app.py

pause
