@echo off
REM Pure ASCII - build PPT v2 with Node.js
cd /d d:\Trae_Solo_Project\deeplearning_final\health_fitness_assistant\ppt_build

echo ============================================
echo Building Apple-style PPT v2 with PptxGenJS
echo ============================================
echo.

REM Check node
where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] node.exe not found in PATH
    echo Please install Node.js from https://nodejs.org/
    echo Or use any installed location, e.g.:
    echo   C:\Program Files\nodejs\node.exe make_ppt_v2.js
    pause
    exit /b 1
)

echo [INFO] Installing dependencies if missing...
if not exist "node_modules" (
    call npm install --silent
    if errorlevel 1 (
        echo [ERROR] npm install failed
        pause
        exit /b 1
    )
)

echo [INFO] Generating PPT...
node make_ppt_v2.js

if errorlevel 1 (
    echo [ERROR] PPT generation failed
    pause
    exit /b 1
)

echo.
echo ============================================
echo [SUCCESS] PPT saved to:
echo   ..\Health_Management_RAG_Report_v2.pptx
echo ============================================
pause
