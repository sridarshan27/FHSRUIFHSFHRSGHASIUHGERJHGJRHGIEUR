// Train Track Detection System - Configuration
// Update these settings as needed

const CONFIG = {
    // ESP32-CAM Configuration
    ESP32_CAM: {
        IP_ADDRESS: '192.168.57.19',
        STREAM_PORT: 81,
        STREAM_PATH: '/stream',
        SENSOR_PATH: '/sensors',
        WEBSOCKET_PORT: 81
    },
    
    // ESP32-Sensor Configuration
    ESP32_SENSOR: {
        IP_ADDRESS: '192.168.57.100',
        DATA_PORT: 81,
        DATA_PATH: '/data',
        WEBSOCKET_PORT: 81
    },
    
    // Web Server Configuration
    WEB_SERVER: {
        PORT: 3000,
        HOST: 'localhost'
    },
    
    // Alert Thresholds
    ALERTS: {
        TRACK_CONDITION_MIN: 30,
        OBSTACLE_DISTANCE_MIN: 50,
        TEMPERATURE_MAX: 35,
        TEMPERATURE_MIN: 5,
        VIBRATION_MAX: 70,
        HUMIDITY_MAX: 80,
        HUMIDITY_MIN: 20
    },
    
    // Update Intervals (in milliseconds)
    INTERVALS: {
        SENSOR_UPDATE: 2000,
        VIDEO_REFRESH: 100,
        ALERT_CHECK: 1000
    }
};

// Helper function to get ESP32-CAM stream URL
function getESP32StreamURL() {
    return `http://${CONFIG.ESP32_CAM.IP_ADDRESS}:${CONFIG.ESP32_CAM.STREAM_PORT}${CONFIG.ESP32_CAM.STREAM_PATH}`;
}

// Helper function to get ESP32-CAM sensor data URL
function getESP32SensorURL() {
    return `http://${CONFIG.ESP32_CAM.IP_ADDRESS}:${CONFIG.ESP32_CAM.STREAM_PORT}${CONFIG.ESP32_CAM.SENSOR_PATH}`;
}

// Helper function to get ESP32-CAM WebSocket URL
function getESP32WebSocketURL() {
    return `ws://${CONFIG.ESP32_CAM.IP_ADDRESS}:${CONFIG.ESP32_CAM.WEBSOCKET_PORT}/ws`;
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        CONFIG,
        getESP32StreamURL,
        getESP32SensorURL,
        getESP32WebSocketURL
    };
}
