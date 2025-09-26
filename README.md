# Train Track Detection System

A comprehensive web-based system for monitoring train tracks with live video streaming, real-time sensor data, and intelligent alerting capabilities using ESP32-CAM.

## Features

### 🎥 Live Video Streaming
- Real-time video feed from ESP32-CAM
- Fullscreen support
- Automatic reconnection on connection loss

### 📊 Sensor Monitoring
- **Track Condition**: Monitors track integrity and quality
- **Obstacle Detection**: Ultrasonic sensor for detecting obstacles
- **Temperature**: Environmental temperature monitoring
- **Humidity**: Air humidity levels
- **Vibration**: Track vibration analysis
- **Light Level**: Day/night detection

### 🚨 Intelligent Alert System
- Real-time alerts for critical conditions
- Audio and visual notifications
- Alert history and management
- Configurable alert thresholds

### 🌐 Modern Web Interface
- Responsive design for all devices
- Real-time data updates via WebSocket
- Beautiful, modern UI with smooth animations
- Dark/light theme support

## System Architecture

```
ESP32-CAM ──WebSocket──> Node.js Server ──WebSocket──> Web Browser
    │                           │
    ├─ Video Stream ────────────┼─> Video Display
    ├─ Sensor Data ─────────────┼─> Real-time Updates
    └─ Alerts ──────────────────┼─> Alert System
```

## Installation & Setup

### 1. ESP32-CAM Setup

1. Install Arduino IDE with ESP32 support
2. Install required libraries:
   - `esp_camera.h`
   - `WiFi.h`
   - `WebServer.h`
   - `WebSocketsServer.h`
   - `ArduinoJson.h`

3. Update WiFi credentials in `esp32_code.ino`:
   ```cpp
   const char* ssid = "YOUR_WIFI_SSID";
   const char* password = "YOUR_WIFI_PASSWORD";
   ```

4. Upload the code to your ESP32-CAM

### 2. Hardware Connections

#### ESP32-CAM Pin Connections:
- **Ultrasonic Sensor**:
  - Trig: GPIO 2
  - Echo: GPIO 3
- **Temperature Sensor**: A0
- **Vibration Sensor**: A1
- **Light Sensor**: A2
- **Track Condition Sensor**: A3

### 3. Web Server Setup

1. Install Node.js (version 14 or higher)

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm start
   ```

4. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

## Configuration

### ESP32-CAM Configuration

Update the following in `esp32_code.ino`:

```cpp
// WiFi credentials
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Camera settings
config.frame_size = FRAMESIZE_UXGA;  // Adjust based on your needs
config.jpeg_quality = 10;            // Lower = better quality, higher bandwidth
```

### Web Server Configuration

Update `server.js` for your specific setup:

```javascript
const PORT = process.env.PORT || 3000;  // Change port if needed
```

### Alert Thresholds

Modify alert conditions in `server.js`:

```javascript
// Track condition alert
if (data.trackCondition < 30) { ... }

// Obstacle detection alert
if (data.obstacleDistance < 50) { ... }

// Temperature alert
if (data.temperature > 35 || data.temperature < 5) { ... }
```

## Usage

### 1. Access the Web Interface
- Open your browser and go to `http://localhost:3000`
- The interface will automatically connect to your ESP32-CAM

### 2. Monitor Live Data
- View real-time sensor readings
- Watch live video stream
- Monitor system status

### 3. Manage Alerts
- View active alerts in the alerts section
- Clear alerts when resolved
- Mute/unmute alert sounds

### 4. Video Controls
- Start/stop video streaming
- Enter fullscreen mode
- Automatic reconnection on connection loss

## API Endpoints

### WebSocket Endpoints
- `ws://localhost:3000` - Web client connection
- `ws://localhost:3000/esp32` - ESP32-CAM connection

### HTTP Endpoints
- `GET /` - Main web interface
- `GET /api/sensors` - Current sensor data
- `GET /api/alerts` - Alert history
- `POST /api/alerts/clear` - Clear all alerts
- `GET /api/status` - System status

## Troubleshooting

### Common Issues

1. **ESP32-CAM not connecting**
   - Check WiFi credentials
   - Verify ESP32-CAM is powered properly
   - Check serial monitor for error messages

2. **Video stream not working**
   - Ensure ESP32-CAM is connected to WiFi
   - Check camera initialization in serial monitor
   - Verify camera pins are correct

3. **Sensor data not updating**
   - Check sensor connections
   - Verify analog pin assignments
   - Check WebSocket connection status

4. **Web interface not loading**
   - Ensure Node.js server is running
   - Check port configuration
   - Verify all dependencies are installed

### Debug Mode

Enable debug mode by setting environment variable:
```bash
NODE_ENV=development npm start
```

This will enable simulated sensor data for testing without ESP32-CAM.

## Customization

### Adding New Sensors

1. Add sensor pin definition in `esp32_code.ino`
2. Create reading function
3. Update `updateSensorData()` function
4. Add sensor display in web interface

### Modifying UI

- Edit `styles.css` for styling changes
- Modify `index.html` for layout changes
- Update `script.js` for functionality changes

### Adding New Alert Types

1. Add alert condition in `checkForAlerts()` function
2. Update alert display in web interface
3. Add appropriate icons and styling

## Security Considerations

- Change default WiFi credentials
- Use HTTPS in production
- Implement authentication if needed
- Secure WebSocket connections
- Regular firmware updates

## Performance Optimization

- Adjust camera quality based on bandwidth
- Optimize sensor reading frequency
- Use efficient data structures
- Implement data compression if needed

## License

MIT License - see LICENSE file for details

## Support

For support and questions:
- Check the troubleshooting section
- Review ESP32-CAM documentation
- Check Node.js and WebSocket documentation

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Changelog

### Version 1.0.0
- Initial release
- Live video streaming
- Real-time sensor monitoring
- Alert system
- Responsive web interface
- WebSocket communication

