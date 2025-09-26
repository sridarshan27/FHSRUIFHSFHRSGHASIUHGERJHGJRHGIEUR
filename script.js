// Train Track Detection System - Main JavaScript
class TrainTrackDetectionSystem {
    constructor() {
        this.isConnected = false;
        this.isStreaming = false;
        this.isMuted = false;
        this.alerts = [];
        this.sensorData = {};
        this.ws = null;
        this.alertSound = document.getElementById('alertSound');
        
        this.initializeElements();
        this.setupEventListeners();
        this.startConnection();
        this.startSensorSimulation(); // For demo purposes
    }

    initializeElements() {
        // Video elements
        this.videoStream = document.getElementById('videoStream');
        this.videoOverlay = document.getElementById('videoOverlay');
        this.playPauseBtn = document.getElementById('playPauseBtn');
        this.fullscreenBtn = document.getElementById('fullscreenBtn');

        // Connection status
        this.connectionStatus = document.getElementById('connectionStatus');
        this.connectionText = document.getElementById('connectionText');

        // Sensor elements
        this.sensorElements = {
            track: {
                value: document.getElementById('trackValue'),
                status: document.getElementById('trackStatus'),
                card: document.getElementById('trackCondition')
            },
            obstacle: {
                value: document.getElementById('obstacleValue'),
                status: document.getElementById('obstacleStatus'),
                card: document.getElementById('obstacleDetection')
            },
            temperature: {
                value: document.getElementById('tempValue'),
                status: document.getElementById('tempStatus'),
                card: document.getElementById('temperature')
            },
            humidity: {
                value: document.getElementById('humidityValue'),
                status: document.getElementById('humidityStatus'),
                card: document.getElementById('humidity')
            },
            vibration: {
                value: document.getElementById('vibrationValue'),
                status: document.getElementById('vibrationStatus'),
                card: document.getElementById('vibration')
            },
            light: {
                value: document.getElementById('lightValue'),
                status: document.getElementById('lightStatus'),
                card: document.getElementById('lightLevel')
            }
        };

        // Alert elements
        this.alertsContainer = document.getElementById('alertsContainer');
        this.noAlerts = document.getElementById('noAlerts');
        this.clearAlertsBtn = document.getElementById('clearAlertsBtn');
        this.muteAlertsBtn = document.getElementById('muteAlertsBtn');
        this.lastUpdate = document.getElementById('lastUpdate');
    }

    setupEventListeners() {
        // Video controls
        this.playPauseBtn.addEventListener('click', () => this.toggleVideoStream());
        this.fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());

        // Alert controls
        this.clearAlertsBtn.addEventListener('click', () => this.clearAllAlerts());
        this.muteAlertsBtn.addEventListener('click', () => this.toggleMute());

        // Settings modal
        this.setupSettingsModal();

        // Video stream events
        this.videoStream.addEventListener('load', () => {
            this.videoOverlay.classList.add('hidden');
            this.isStreaming = true;
        });

        this.videoStream.addEventListener('error', () => {
            this.showAlert('Video stream connection failed', 'error');
            this.videoOverlay.classList.remove('hidden');
        });
    }

    startConnection() {
        // Connect to ESP32 for real sensor data
        this.connectToESP32();
        
        // Also simulate connection for demo purposes
        this.simulateConnection();
    }

    simulateConnection() {
        // Simulate connection status
        setTimeout(() => {
            this.updateConnectionStatus(true);
            this.showAlert('Connected to ESP32-CAM', 'success');
        }, 2000);

        // Start video stream simulation
        setTimeout(() => {
            this.startVideoStream();
        }, 3000);
    }

    connectToESP32() {
        // Get ESP32 IP from settings (default to sensor IP)
        const esp32IP = localStorage.getItem('esp32IP') || '192.168.57.100';
        
        // Start fetching real sensor data from ESP32
        this.startRealTimeDataFetching(esp32IP);
        
        // Also try WebSocket connection
        const wsUrl = `ws://${esp32IP}:81/ws`;
        this.ws = new WebSocket(wsUrl);

        this.ws.onopen = () => {
            this.updateConnectionStatus(true);
            this.showAlert('Connected to ESP32-CAM', 'success');
        };

        this.ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            this.updateSensorData(data);
        };

        this.ws.onclose = () => {
            this.updateConnectionStatus(false);
            this.showAlert('WebSocket connection lost to ESP32-CAM', 'error');
            // Attempt to reconnect
            setTimeout(() => this.connectToESP32(), 5000);
        };

        this.ws.onerror = (error) => {
            console.error('WebSocket error:', error);
            this.showAlert('WebSocket connection error', 'error');
        };
    }

    updateConnectionStatus(connected) {
        this.isConnected = connected;
        this.connectionStatus.classList.toggle('connected', connected);
        this.connectionText.textContent = connected ? 'Connected' : 'Disconnected';
    }

    startRealTimeDataFetching(esp32IP) {
        // Fetch real sensor data from ESP32 every 2 seconds
        this.dataFetchInterval = setInterval(async () => {
            try {
                const response = await fetch(`http://${esp32IP}/data`);
                if (response.ok) {
                    const data = await response.json();
                    this.processRealSensorData(data);
                }
            } catch (error) {
                console.error('Error fetching sensor data:', error);
                // Don't show error for every failed request to avoid spam
            }
        }, 2000);
    }

    processRealSensorData(data) {
        // Map ESP32 sensor data to our system format
        const sensorData = {
            trackCondition: data.trackCondition || 85, // Default good condition
            obstacleDistance: data.ultrasonic || data.flightDist || 999,
            temperature: data.temperature || 25,
            humidity: data.humidity || 50,
            vibration: data.vibration || 45,
            lightLevel: data.lightLevel || 500,
            timestamp: Date.now()
        };

        // Update sensor displays
        this.updateSensorData(sensorData);

        // Process alerts from ESP32
        if (data.alert && data.alert.includes("⚠️")) {
            this.showAlert(data.alert, 'warning');
        }

        // Update connection status
        this.updateConnectionStatus(true);
    }

    startVideoStream() {
        // Get ESP32-CAM stream URL from settings or use default
        const esp32IP = localStorage.getItem('esp32IP') || '192.168.57.19';
        const streamPort = localStorage.getItem('streamPort') || '81';
        const streamUrl = `http://${esp32IP}:${streamPort}/stream`;
        
        this.videoStream.src = streamUrl;
        
        // Hide overlay and show stream
        this.videoOverlay.classList.add('hidden');
        this.isStreaming = true;
        this.playPauseBtn.innerHTML = '<i class="fas fa-pause"></i> Stop Stream';
    }

    toggleVideoStream() {
        if (this.isStreaming) {
            this.videoStream.src = '';
            this.videoOverlay.classList.remove('hidden');
            this.isStreaming = false;
            this.playPauseBtn.innerHTML = '<i class="fas fa-play"></i> Start Stream';
        } else {
            this.startVideoStream();
        }
    }

    toggleFullscreen() {
        if (this.videoStream.requestFullscreen) {
            this.videoStream.requestFullscreen();
        } else if (this.videoStream.webkitRequestFullscreen) {
            this.videoStream.webkitRequestFullscreen();
        } else if (this.videoStream.msRequestFullscreen) {
            this.videoStream.msRequestFullscreen();
        }
    }

    startSensorSimulation() {
        // Simulate sensor data updates every 2 seconds
        setInterval(() => {
            this.updateSensorData(this.generateSimulatedData());
        }, 2000);
    }

    generateSimulatedData() {
        return {
            trackCondition: Math.random() * 100,
            obstacleDistance: Math.random() * 200,
            temperature: 20 + Math.random() * 15,
            humidity: 40 + Math.random() * 40,
            vibration: 50 + Math.random() * 20,
            lightLevel: Math.random() * 1000,
            timestamp: new Date().toISOString()
        };
    }

    updateSensorData(data) {
        this.sensorData = data;
        this.updateLastUpdateTime();

        // Update track condition
        this.updateSensorDisplay('track', data.trackCondition, '%', 
            data.trackCondition > 80 ? 'Good' : data.trackCondition > 50 ? 'Fair' : 'Poor',
            data.trackCondition > 50 ? 'success' : 'warning');

        // Update obstacle detection
        this.updateSensorDisplay('obstacle', data.obstacleDistance, 'cm',
            data.obstacleDistance > 100 ? 'Clear' : data.obstacleDistance > 50 ? 'Warning' : 'Obstacle Detected',
            data.obstacleDistance > 100 ? 'success' : data.obstacleDistance > 50 ? 'warning' : 'danger');

        // Update temperature
        this.updateSensorDisplay('temperature', data.temperature.toFixed(1), '°C',
            data.temperature > 30 ? 'Hot' : data.temperature < 10 ? 'Cold' : 'Normal',
            data.temperature > 30 || data.temperature < 10 ? 'warning' : 'success');

        // Update humidity
        this.updateSensorDisplay('humidity', data.humidity.toFixed(1), '%',
            data.humidity > 80 ? 'High' : data.humidity < 20 ? 'Low' : 'Normal',
            data.humidity > 80 || data.humidity < 20 ? 'warning' : 'success');

        // Update vibration
        this.updateSensorDisplay('vibration', data.vibration.toFixed(1), 'Hz',
            data.vibration > 60 ? 'High' : 'Stable',
            data.vibration > 60 ? 'warning' : 'success');

        // Update light level
        this.updateSensorDisplay('light', data.lightLevel.toFixed(0), 'lux',
            data.lightLevel > 500 ? 'Day' : 'Night',
            'success');

        // Check for alerts
        this.checkForAlerts(data);
    }

    updateSensorDisplay(sensor, value, unit, status, type) {
        const sensorEl = this.sensorElements[sensor];
        sensorEl.value.textContent = value;
        sensorEl.status.querySelector('.status-text').textContent = status;
        
        // Update card styling
        sensorEl.card.className = `sensor-card ${type}`;
    }

    updateLastUpdateTime() {
        const now = new Date();
        this.lastUpdate.textContent = now.toLocaleTimeString();
        
        // Animate refresh icon
        const refreshIcon = document.getElementById('refreshIcon');
        refreshIcon.style.animation = 'none';
        setTimeout(() => {
            refreshIcon.style.animation = 'spin 2s linear infinite';
        }, 10);
    }

    checkForAlerts(data) {
        // Track condition alert
        if (data.trackCondition < 30) {
            this.showAlert(`Critical: Track condition is very poor (${data.trackCondition.toFixed(1)}%)`, 'error');
        }

        // Obstacle detection alert
        if (data.obstacleDistance < 50) {
            this.showAlert(`Warning: Obstacle detected at ${data.obstacleDistance.toFixed(1)}cm`, 'warning');
        }

        // Temperature alert
        if (data.temperature > 35 || data.temperature < 5) {
            this.showAlert(`Temperature alert: ${data.temperature.toFixed(1)}°C`, 'warning');
        }

        // Vibration alert
        if (data.vibration > 70) {
            this.showAlert(`High vibration detected: ${data.vibration.toFixed(1)}Hz`, 'warning');
        }
    }

    showAlert(message, type = 'info') {
        const alert = {
            id: Date.now(),
            message,
            type,
            timestamp: new Date()
        };

        this.alerts.unshift(alert);
        this.renderAlerts();

        // Play alert sound if not muted
        if (!this.isMuted && type !== 'info') {
            this.playAlertSound();
        }

        // Auto-remove old alerts (keep last 10)
        if (this.alerts.length > 10) {
            this.alerts = this.alerts.slice(0, 10);
        }
    }

    playAlertSound() {
        if (this.alertSound) {
            this.alertSound.currentTime = 0;
            this.alertSound.play().catch(e => console.log('Audio play failed:', e));
        }
    }

    renderAlerts() {
        if (this.alerts.length === 0) {
            this.noAlerts.style.display = 'block';
            this.alertsContainer.innerHTML = '<div class="no-alerts" id="noAlerts"><i class="fas fa-check-circle"></i><p>No active alerts</p></div>';
            return;
        }

        this.noAlerts.style.display = 'none';
        this.alertsContainer.innerHTML = this.alerts.map(alert => `
            <div class="alert-item ${alert.type}">
                <div class="alert-header">
                    <div class="alert-title">
                        <i class="fas fa-${this.getAlertIcon(alert.type)}"></i>
                        ${this.getAlertTitle(alert.type)}
                    </div>
                    <div class="alert-time">${alert.timestamp.toLocaleTimeString()}</div>
                </div>
                <div class="alert-message">${alert.message}</div>
            </div>
        `).join('');
    }

    getAlertIcon(type) {
        const icons = {
            error: 'exclamation-triangle',
            warning: 'exclamation-circle',
            info: 'info-circle',
            success: 'check-circle'
        };
        return icons[type] || 'info-circle';
    }

    getAlertTitle(type) {
        const titles = {
            error: 'Critical Alert',
            warning: 'Warning',
            info: 'Information',
            success: 'Success'
        };
        return titles[type] || 'Alert';
    }

    clearAllAlerts() {
        this.alerts = [];
        this.renderAlerts();
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        this.muteAlertsBtn.innerHTML = this.isMuted ? 
            '<i class="fas fa-volume-mute"></i> Unmute' : 
            '<i class="fas fa-volume-up"></i> Mute';
    }

    setupSettingsModal() {
        const settingsBtn = document.getElementById('settingsBtn');
        const settingsModal = document.getElementById('settingsModal');
        const closeSettings = document.getElementById('closeSettings');
        const saveSettings = document.getElementById('saveSettings');
        const testConnection = document.getElementById('testConnection');

        // Load saved settings
        this.loadSettings();

        // Open modal
        settingsBtn.addEventListener('click', () => {
            settingsModal.style.display = 'block';
        });

        // Close modal
        closeSettings.addEventListener('click', () => {
            settingsModal.style.display = 'none';
        });

        // Close modal when clicking outside
        window.addEventListener('click', (event) => {
            if (event.target === settingsModal) {
                settingsModal.style.display = 'none';
            }
        });

        // Save settings
        saveSettings.addEventListener('click', () => {
            this.saveSettings();
            settingsModal.style.display = 'none';
            this.showAlert('Settings saved successfully!', 'success');
        });

        // Test connection
        testConnection.addEventListener('click', () => {
            this.testESP32Connection();
        });

        // Discover devices
        const discoverDevices = document.getElementById('discoverDevices');
        discoverDevices.addEventListener('click', () => {
            this.discoverESP32Devices();
        });

        // Device management
        this.setupDeviceManagement();
    }

    loadSettings() {
        const esp32IP = document.getElementById('esp32IP');
        const streamPort = document.getElementById('streamPort');
        const updateInterval = document.getElementById('updateInterval');

        esp32IP.value = localStorage.getItem('esp32IP') || '192.168.57.19';
        streamPort.value = localStorage.getItem('streamPort') || '81';
        updateInterval.value = localStorage.getItem('updateInterval') || '2000';
    }

    saveSettings() {
        const esp32IP = document.getElementById('esp32IP').value;
        const streamPort = document.getElementById('streamPort').value;
        const updateInterval = document.getElementById('updateInterval').value;

        localStorage.setItem('esp32IP', esp32IP);
        localStorage.setItem('streamPort', streamPort);
        localStorage.setItem('updateInterval', updateInterval);

        // Restart video stream with new settings
        if (this.isStreaming) {
            this.startVideoStream();
        }
    }

    async testESP32Connection() {
        const esp32IP = document.getElementById('esp32IP').value;
        const streamPort = document.getElementById('streamPort').value;
        const testUrl = `http://${esp32IP}:${streamPort}/stream`;

        const testStatus = document.createElement('div');
        testStatus.className = 'connection-test testing';
        testStatus.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Testing connection...';
        
        const modalBody = document.querySelector('.modal-body');
        modalBody.appendChild(testStatus);

        try {
            const response = await fetch(testUrl, { 
                method: 'HEAD',
                mode: 'no-cors',
                timeout: 5000
            });
            
            testStatus.className = 'connection-test success';
            testStatus.innerHTML = '<i class="fas fa-check-circle"></i> Connection successful!';
            
            setTimeout(() => {
                testStatus.remove();
            }, 3000);
            
        } catch (error) {
            testStatus.className = 'connection-test error';
            testStatus.innerHTML = '<i class="fas fa-times-circle"></i> Connection failed. Check IP address and port.';
            
            setTimeout(() => {
                testStatus.remove();
            }, 5000);
        }
    }

    async discoverESP32Devices() {
        const discoverStatus = document.createElement('div');
        discoverStatus.className = 'connection-test testing';
        discoverStatus.innerHTML = '<i class="fas fa-search fa-spin"></i> Scanning network for ESP32 devices...';
        
        const modalBody = document.querySelector('.modal-body');
        modalBody.appendChild(discoverStatus);

        const foundDevices = [];
        const baseIP = '192.168.57.'; // Adjust this to match your network
        
        // Scan common IP range
        const promises = [];
        for (let i = 100; i <= 200; i++) {
            const ip = `${baseIP}${i}`;
            promises.push(this.testIPAddress(ip));
        }

        try {
            const results = await Promise.allSettled(promises);
            
            results.forEach((result, index) => {
                if (result.status === 'fulfilled' && result.value) {
                    foundDevices.push(`${baseIP}${100 + index}`);
                }
            });

            if (foundDevices.length > 0) {
                discoverStatus.className = 'connection-test success';
                discoverStatus.innerHTML = `<i class="fas fa-check-circle"></i> Found ${foundDevices.length} ESP32 device(s): ${foundDevices.join(', ')}`;
                
                // Auto-fill the first found device
                if (foundDevices.length > 0) {
                    document.getElementById('esp32IP').value = foundDevices[0];
                }
            } else {
                discoverStatus.className = 'connection-test error';
                discoverStatus.innerHTML = '<i class="fas fa-times-circle"></i> No ESP32 devices found on network.';
            }
            
        } catch (error) {
            discoverStatus.className = 'connection-test error';
            discoverStatus.innerHTML = '<i class="fas fa-times-circle"></i> Network scan failed.';
        }

        setTimeout(() => {
            discoverStatus.remove();
        }, 10000);
    }

    async testIPAddress(ip) {
        try {
            const response = await fetch(`http://${ip}/data`, {
                method: 'GET',
                mode: 'no-cors',
                timeout: 1000
            });
            return true;
        } catch (error) {
            return false;
        }
    }

    // Cleanup function to stop data fetching
    cleanup() {
        if (this.dataFetchInterval) {
            clearInterval(this.dataFetchInterval);
        }
        if (this.ws) {
            this.ws.close();
        }
    }

    setupDeviceManagement() {
        const addDeviceBtn = document.getElementById('addDeviceBtn');
        const newDeviceIP = document.getElementById('newDeviceIP');
        const newDeviceName = document.getElementById('newDeviceName');

        // Load saved devices
        this.loadDevices();

        // Add device button
        addDeviceBtn.addEventListener('click', () => {
            const ip = newDeviceIP.value.trim();
            const name = newDeviceName.value.trim() || `ESP32-${ip.split('.').pop()}`;
            
            if (this.isValidIP(ip)) {
                this.addDevice(ip, name);
                newDeviceIP.value = '';
                newDeviceName.value = '';
            } else {
                this.showAlert('Please enter a valid IP address', 'error');
            }
        });

        // Enter key to add device
        newDeviceIP.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                addDeviceBtn.click();
            }
        });

        newDeviceName.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                addDeviceBtn.click();
            }
        });
    }

    loadDevices() {
        const devices = JSON.parse(localStorage.getItem('esp32Devices') || '[]');
        this.renderDeviceList(devices);
    }

    addDevice(ip, name) {
        const devices = JSON.parse(localStorage.getItem('esp32Devices') || '[]');
        
        // Check if device already exists
        if (devices.find(device => device.ip === ip)) {
            this.showAlert('Device with this IP already exists', 'warning');
            return;
        }

        const newDevice = {
            ip: ip,
            name: name,
            status: 'unknown',
            lastSeen: null
        };

        devices.push(newDevice);
        localStorage.setItem('esp32Devices', JSON.stringify(devices));
        this.renderDeviceList(devices);
        this.showAlert(`Device ${name} (${ip}) added successfully`, 'success');
    }

    removeDevice(ip) {
        const devices = JSON.parse(localStorage.getItem('esp32Devices') || '[]');
        const filteredDevices = devices.filter(device => device.ip !== ip);
        localStorage.setItem('esp32Devices', JSON.stringify(filteredDevices));
        this.renderDeviceList(filteredDevices);
        this.showAlert('Device removed successfully', 'info');
    }

    selectDevice(ip) {
        document.getElementById('esp32IP').value = ip;
        this.showAlert(`Selected device: ${ip}`, 'success');
    }

    async testDevice(ip) {
        const deviceItem = document.querySelector(`[data-ip="${ip}"]`);
        const statusIndicator = deviceItem.querySelector('.device-status');
        const testBtn = deviceItem.querySelector('.test');

        // Update status to testing
        statusIndicator.className = 'device-status unknown';
        testBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        testBtn.disabled = true;

        try {
            const response = await fetch(`http://${ip}/data`, {
                method: 'GET',
                mode: 'no-cors',
                timeout: 3000
            });

            // Update status to online
            statusIndicator.className = 'device-status online';
            testBtn.innerHTML = '<i class="fas fa-check"></i>';
            
            // Update device status in storage
            this.updateDeviceStatus(ip, 'online');
            
            setTimeout(() => {
                testBtn.innerHTML = '<i class="fas fa-wifi"></i>';
                testBtn.disabled = false;
            }, 2000);

        } catch (error) {
            // Update status to offline
            statusIndicator.className = 'device-status offline';
            testBtn.innerHTML = '<i class="fas fa-times"></i>';
            
            // Update device status in storage
            this.updateDeviceStatus(ip, 'offline');
            
            setTimeout(() => {
                testBtn.innerHTML = '<i class="fas fa-wifi"></i>';
                testBtn.disabled = false;
            }, 2000);
        }
    }

    updateDeviceStatus(ip, status) {
        const devices = JSON.parse(localStorage.getItem('esp32Devices') || '[]');
        const device = devices.find(d => d.ip === ip);
        if (device) {
            device.status = status;
            device.lastSeen = new Date().toISOString();
            localStorage.setItem('esp32Devices', JSON.stringify(devices));
        }
    }

    renderDeviceList(devices) {
        const deviceList = document.getElementById('deviceList');
        
        if (devices.length === 0) {
            deviceList.innerHTML = '<div style="padding: 20px; text-align: center; color: #7f8c8d;">No devices added yet. Add your first ESP32 device above.</div>';
            return;
        }

        deviceList.innerHTML = devices.map(device => `
            <div class="device-item" data-ip="${device.ip}">
                <div class="device-info">
                    <div class="device-name">
                        <span class="device-status ${device.status}"></span>
                        ${device.name}
                    </div>
                    <div class="device-ip">${device.ip}</div>
                </div>
                <div class="device-actions">
                    <button class="device-btn select" onclick="trainSystem.selectDevice('${device.ip}')">
                        <i class="fas fa-check"></i> Select
                    </button>
                    <button class="device-btn test" onclick="trainSystem.testDevice('${device.ip}')">
                        <i class="fas fa-wifi"></i> Test
                    </button>
                    <button class="device-btn delete" onclick="trainSystem.removeDevice('${device.ip}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `).join('');
    }

    isValidIP(ip) {
        const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
        return ipRegex.test(ip);
    }

    quickAddDevice(ip, name) {
        this.addDevice(ip, name);
    }
}

// Initialize the system when the page loads
let trainSystem;
document.addEventListener('DOMContentLoaded', () => {
    trainSystem = new TrainTrackDetectionSystem();
});

// Service Worker for offline functionality (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => console.log('SW registered'))
            .catch(error => console.log('SW registration failed'));
    });
}



