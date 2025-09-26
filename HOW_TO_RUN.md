# 🚂 How to Run Your Train Track Detection Website

## 📋 Prerequisites Checklist

Before running the website, make sure you have:

- [ ] **Node.js installed** (version 14 or higher)
- [ ] **ESP32-CAM code uploaded** to your device
- [ ] **ESP32-Sensor code uploaded** to your device
- [ ] **WiFi credentials configured** in ESP32 code
- [ ] **Static IP addresses set** (192.168.29.113 for CAM, 192.168.29.115 for Sensor)

## 🚀 Step-by-Step Guide

### Step 1: Open Terminal/Command Prompt

**Windows:**
- Press `Windows + R`
- Type `cmd` and press Enter
- Or press `Windows + X` and select "Windows PowerShell"

**Alternative:**
- Press `Windows + R`
- Type `powershell` and press Enter

### Step 2: Navigate to Your Project Folder

```bash
cd "C:\Users\sumit\train codes"
```

**What this does:** Changes your current directory to the project folder.

### Step 3: Check if Node.js is Installed

```bash
node --version
npm --version
```

**Expected output:**
```
v18.17.0  (or similar version)
9.6.7     (or similar version)
```

**If you get an error:** Install Node.js from https://nodejs.org/

### Step 4: Install Dependencies (First Time Only)

```bash
npm install
```

**What this does:** Downloads and installs all required packages (express, ws, cors).

**Expected output:**
```
added 101 packages, and audited 102 packages in 5s
found 0 vulnerabilities
```

### Step 5: Start the Website Server

```bash
npm start
```

**What this does:** Starts the web server on port 3000.

**Expected output:**
```
> train-track-detection-system@1.0.0 start
> node server.js
Train Track Detection Server running on port 3000
Web interface: http://localhost:3000
WebSocket server: ws://localhost:3000
```

### Step 6: Open Your Website

1. **Open your web browser** (Chrome, Firefox, Edge, etc.)
2. **Type in the address bar:** `http://localhost:3000`
3. **Press Enter**

**You should see:** Your Train Track Detection System website!

## 🎯 Alternative Ways to Run

### Method 1: Using Batch File (Easiest)

1. **Double-click** `start_server.bat` in your project folder
2. **Wait for the server to start**
3. **Open browser** to `http://localhost:3000`

### Method 2: Using Development Mode

```bash
npm run dev
```

**What this does:** Starts server with auto-restart when you make changes.

### Method 3: Direct Node.js

```bash
node server.js
```

**What this does:** Runs the server directly without npm.

## 🔧 Troubleshooting Common Issues

### Issue 1: "Port 3000 is already in use"

**Solution:**
```bash
# Kill existing Node.js processes
taskkill /F /IM node.exe

# Then start again
npm start
```

### Issue 2: "npm is not recognized"

**Solution:**
1. Install Node.js from https://nodejs.org/
2. Restart your computer
3. Try again

### Issue 3: "Cannot find module"

**Solution:**
```bash
npm install
```

### Issue 4: Website loads but no video/sensors

**Check:**
1. ESP32 devices are powered on
2. WiFi credentials are correct in ESP32 code
3. Static IP addresses are set correctly
4. Use "Find ESP32" button in website settings

## 📱 Accessing from Other Devices

### From Your Phone/Tablet:

1. **Find your computer's IP address:**
   ```bash
   ipconfig
   ```
   Look for "IPv4 Address" (e.g., 192.168.29.100)

2. **On your phone, open browser and go to:**
   ```
   http://192.168.29.100:3000
   ```
   (Replace with your actual IP)

## 🎮 Using the Website

### 1. Video Streaming
- Click **"Start Stream"** to begin live video
- Click **"Stop Stream"** to stop video
- Click **fullscreen icon** for fullscreen view

### 2. Sensor Monitoring
- **Real-time sensor data** updates every 2 seconds
- **Visual indicators** show sensor status
- **Color-coded alerts** for different conditions

### 3. Device Management
- Click **Settings** (gear icon)
- **Add ESP32 devices** with their IP addresses
- **Test connections** to verify devices
- **Quick add buttons** for common IPs

### 4. Alert System
- **Real-time alerts** for critical conditions
- **Audio notifications** (can be muted)
- **Alert history** and management

## 🛑 Stopping the Server

### Method 1: Keyboard Shortcut
- Press `Ctrl + C` in the terminal

### Method 2: Close Terminal
- Close the terminal window

### Method 3: Task Manager
- Open Task Manager (Ctrl + Shift + Esc)
- Find "node.exe" process
- End the process

## 📊 Quick Commands Reference

```bash
# Navigate to project
cd "C:\Users\sumit\train codes"

# Install dependencies
npm install

# Start server
npm start

# Start in development mode
npm run dev

# Stop server
Ctrl + C

# Check if port is in use
netstat -an | findstr :3000

# Kill Node.js processes
taskkill /F /IM node.exe
```

## 🎯 Your ESP32 Configuration

### ESP32-CAM (192.168.29.113):
- **Video Stream**: `http://192.168.29.113:81/stream`
- **Sensor Data**: `http://192.168.29.113/data`

### ESP32-Sensor (192.168.29.115):
- **Sensor Data**: `http://192.168.29.115/data`
- **WebSocket**: `ws://192.168.29.115:81/ws`

## 🚀 Quick Start (TL;DR)

1. **Open terminal**
2. **Type:** `cd "C:\Users\sumit\train codes"`
3. **Type:** `npm start`
4. **Open browser:** `http://localhost:3000`
5. **Enjoy your Train Track Detection System!**

## 🆘 Need Help?

If you encounter any issues:
1. Check the troubleshooting section above
2. Verify ESP32 devices are connected to WiFi
3. Test device connections using the website settings
4. Check Serial Monitor for ESP32 error messages

**Your Train Track Detection System is ready to monitor!** 🚂✨
