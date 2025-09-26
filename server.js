/*
 * Train Track Detection System - Node.js Backend Server
 * 
 * This server handles:
 * - WebSocket connections from ESP32-CAM
 * - Sensor data processing and storage
 * - Alert management
 * - Video stream proxying
 * - Real-time data broadcasting to web clients
 */

const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Store connected clients and sensor data
let clients = new Set();
let sensorData = {
    trackCondition: 0,
    obstacleDistance: 0,
    temperature: 0,
    humidity: 0,
    vibration: 0,
    lightLevel: 0,
    timestamp: Date.now()
};

let alerts = [];
let esp32Connected = false;

// WebSocket connection from ESP32-CAM
wss.on('connection', (ws, req) => {
    console.log('New WebSocket connection');
    
    // Check if this is ESP32-CAM connection
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (url.pathname === '/esp32') {
        handleESP32Connection(ws);
    } else {
        handleWebClientConnection(ws);
    }
});

function handleESP32Connection(ws) {
    console.log('ESP32-CAM connected');
    esp32Connected = true;
    
    ws.on('message', (data) => {
        try {
            const sensorData = JSON.parse(data.toString());
            processSensorData(sensorData);
            broadcastToWebClients(sensorData);
        } catch (error) {
            console.error('Error parsing sensor data:', error);
        }
    });
    
    ws.on('close', () => {
        console.log('ESP32-CAM disconnected');
        esp32Connected = false;
    });
    
    ws.on('error', (error) => {
        console.error('ESP32-CAM WebSocket error:', error);
        esp32Connected = false;
    });
}

function handleWebClientConnection(ws) {
    console.log('Web client connected');
    clients.add(ws);
    
    // Send current sensor data to new client
    ws.send(JSON.stringify({
        type: 'sensorData',
        data: sensorData
    }));
    
    ws.on('close', () => {
        console.log('Web client disconnected');
        clients.delete(ws);
    });
    
    ws.on('error', (error) => {
        console.error('Web client WebSocket error:', error);
        clients.delete(ws);
    });
}

function processSensorData(data) {
    // Update sensor data
    sensorData = {
        trackCondition: data.trackCondition || 0,
        obstacleDistance: data.obstacleDistance || 0,
        temperature: data.temperature || 0,
        humidity: data.humidity || 0,
        vibration: data.vibration || 0,
        lightLevel: data.lightLevel || 0,
        timestamp: Date.now()
    };
    
    // Check for alerts
    checkForAlerts(data);
}

function checkForAlerts(data) {
    const newAlerts = [];
    
    // Track condition alert
    if (data.trackCondition < 30) {
        newAlerts.push({
            id: Date.now(),
            type: 'error',
            title: 'Critical Track Condition',
            message: `Track condition is critically poor: ${data.trackCondition.toFixed(1)}%`,
            timestamp: new Date().toISOString()
        });
    }
    
    // Obstacle detection alert
    if (data.obstacleDistance < 50 && data.obstacleDistance > 0) {
        newAlerts.push({
            id: Date.now(),
            type: 'warning',
            title: 'Obstacle Detected',
            message: `Obstacle detected at ${data.obstacleDistance.toFixed(1)}cm`,
            timestamp: new Date().toISOString()
        });
    }
    
    // Temperature alert
    if (data.temperature > 35 || data.temperature < 5) {
        newAlerts.push({
            id: Date.now(),
            type: 'warning',
            title: 'Temperature Alert',
            message: `Temperature is ${data.temperature.toFixed(1)}°C`,
            timestamp: new Date().toISOString()
        });
    }
    
    // Vibration alert
    if (data.vibration > 70) {
        newAlerts.push({
            id: Date.now(),
            type: 'warning',
            title: 'High Vibration',
            message: `High vibration detected: ${data.vibration.toFixed(1)}Hz`,
            timestamp: new Date().toISOString()
        });
    }
    
    // Add new alerts
    alerts.unshift(...newAlerts);
    
    // Keep only last 50 alerts
    if (alerts.length > 50) {
        alerts = alerts.slice(0, 50);
    }
    
    // Broadcast alerts to web clients
    if (newAlerts.length > 0) {
        broadcastToWebClients({
            type: 'alerts',
            alerts: newAlerts
        });
    }
}

function broadcastToWebClients(data) {
    const message = JSON.stringify(data);
    clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
        }
    });
}

// API Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/api/sensors', (req, res) => {
    res.json(sensorData);
});

app.get('/api/alerts', (req, res) => {
    res.json(alerts);
});

app.post('/api/alerts/clear', (req, res) => {
    alerts = [];
    res.json({ success: true });
});

app.get('/api/status', (req, res) => {
    res.json({
        esp32Connected,
        webClients: clients.size,
        lastUpdate: sensorData.timestamp
    });
});

// Video stream proxy (if needed)
app.get('/stream', (req, res) => {
    // This would proxy the ESP32-CAM stream
    // For now, return a placeholder
    res.json({ message: 'Video stream endpoint - connect directly to ESP32-CAM' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Train Track Detection Server running on port ${PORT}`);
    console.log(`Web interface: http://localhost:${PORT}`);
    console.log(`WebSocket server: ws://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\nShutting down server...');
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});

// Simulate sensor data for testing (remove in production)
if (process.env.NODE_ENV !== 'production') {
    setInterval(() => {
        if (!esp32Connected) {
            const simulatedData = {
                trackCondition: Math.random() * 100,
                obstacleDistance: Math.random() * 200,
                temperature: 20 + Math.random() * 15,
                humidity: 40 + Math.random() * 40,
                vibration: 50 + Math.random() * 20,
                lightLevel: Math.random() * 1000,
                timestamp: Date.now()
            };
            
            processSensorData(simulatedData);
            broadcastToWebClients({
                type: 'sensorData',
                data: simulatedData
            });
        }
    }, 2000);
}
