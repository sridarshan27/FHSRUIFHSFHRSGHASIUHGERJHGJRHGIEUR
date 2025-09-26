@echo off
echo ========================================
echo Train Track Detection System Setup
echo ========================================
echo.

echo Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    echo Download the LTS version and restart your computer.
    pause
    exit /b 1
)

echo Node.js found!
node --version
npm --version
echo.

echo Installing project dependencies...
echo This may take a few minutes...
echo.

npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install dependencies!
    pause
    exit /b 1
)

echo.
echo ========================================
echo Installation completed successfully!
echo ========================================
echo.
echo To start the server, run:
echo   npm start
echo.
echo Then open your browser to:
echo   http://localhost:3000
echo.
echo For ESP32-CAM setup, see README.md
echo.
pause
