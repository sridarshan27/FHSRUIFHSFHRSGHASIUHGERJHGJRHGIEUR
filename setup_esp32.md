# ESP32-CAM Setup Guide

## Required Software

### 1. Arduino IDE
- Download from: https://www.arduino.cc/en/software
- Install the latest version

### 2. ESP32 Board Package
1. Open Arduino IDE
2. Go to File → Preferences
3. In "Additional Boards Manager URLs", add:
   ```
   https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
   ```
4. Go to Tools → Board → Boards Manager
5. Search for "ESP32"
6. Install "ESP32 by Espressif Systems"

### 3. Required Libraries
Install these libraries in Arduino IDE (Tools → Manage Libraries):

1. **esp_camera** (by Espressif Systems)
2. **WiFi** (built-in)
3. **WebServer** (built-in)
4. **WebSocketsServer** (by Markus Sattler)
5. **ArduinoJson** (by Benoit Blanchon)

## Hardware Setup

### ESP32-CAM Pin Connections

| Component | ESP32-CAM Pin | Notes |
|-----------|---------------|-------|
| Ultrasonic Trig | GPIO 2 | |
| Ultrasonic Echo | GPIO 3 | |
| Temperature Sensor | A0 | LM35 or DHT22 |
| Vibration Sensor | A1 | Analog output |
| Light Sensor | A2 | LDR |
| Track Sensor | A3 | Custom sensor |

### Power Requirements
- ESP32-CAM: 5V (via USB or external power)
- Sensors: 3.3V or 5V (check sensor specifications)

## Configuration Steps

### 1. Update WiFi Credentials
In `esp32_code.ino`, change these lines:
```cpp
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
```

### 2. Upload Code
1. Select Board: "ESP32 Wrover Module"
2. Select Upload Speed: "115200"
3. Select Port: (your ESP32-CAM port)
4. Click Upload

### 3. Monitor Serial Output
1. Open Serial Monitor (Tools → Serial Monitor)
2. Set baud rate to 115200
3. Look for IP address in output

## Testing

### 1. Check WiFi Connection
- ESP32-CAM should connect to your WiFi
- Note the IP address from Serial Monitor

### 2. Test Video Stream
- Open browser and go to: `http://[ESP32_IP]/stream`
- You should see live video feed

### 3. Test Sensor Data
- Go to: `http://[ESP32_IP]/sensors`
- You should see JSON sensor data

## Troubleshooting

### Common Issues

1. **Upload Failed**
   - Hold BOOT button while uploading
   - Check USB cable and drivers
   - Try different upload speed

2. **WiFi Connection Failed**
   - Check SSID and password
   - Ensure 2.4GHz network (ESP32 doesn't support 5GHz)
   - Check signal strength

3. **Camera Not Working**
   - Check camera connections
   - Verify camera initialization in Serial Monitor
   - Try different frame size/quality settings

4. **Sensors Not Reading**
   - Check wiring connections
   - Verify power supply
   - Test sensors individually

### Debug Mode
Add this to your code for debugging:
```cpp
#define DEBUG_MODE true

if (DEBUG_MODE) {
    Serial.println("Debug: Sensor reading = " + String(sensorValue));
}
```

## Next Steps

1. Upload the ESP32 code
2. Note the IP address
3. Update the web server configuration with ESP32 IP
4. Start the Node.js server
5. Open the web interface

## Support

If you encounter issues:
1. Check Serial Monitor for error messages
2. Verify all connections
3. Test components individually
4. Check power supply stability




