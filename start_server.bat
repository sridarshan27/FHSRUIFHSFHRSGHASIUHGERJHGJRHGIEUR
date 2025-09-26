@echo off
echo ========================================
echo Starting Train Track Detection System
echo ========================================
echo.

echo Checking if Node.js is installed...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo ❌ ERROR: Node.js is not installed!
    echo.
    echo Please install Node.js first:
    echo 1. Go to https://nodejs.org/
    echo 2. Download the LTS version
    echo 3. Install it and restart your computer
    echo 4. Then run this script again
    echo.
    pause
    exit /b 1
)

echo ✅ Node.js found!
node --version
echo.

echo Checking if dependencies are installed...
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
    if %errorlevel% neq 0 (
        echo ❌ Failed to install dependencies!
        pause
        exit /b 1
    )
    echo ✅ Dependencies installed!
) else (
    echo ✅ Dependencies already installed!
)

echo.
echo ========================================
echo Starting the server...
echo ========================================
echo.
echo 🌐 Your website will be available at:
echo    http://localhost:3000
echo.
echo 📱 For ESP32-CAM setup, see setup_esp32.md
echo.
echo Press Ctrl+C to stop the server
echo.

npm start

