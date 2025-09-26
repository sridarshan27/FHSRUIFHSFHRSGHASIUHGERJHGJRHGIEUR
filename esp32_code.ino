/*
 * Train Track Detection System - ESP32-CAM Code
 * 
 * This code runs on ESP32-CAM and provides:
 * - Live video streaming
 * - Sensor data collection
 * - WebSocket communication
 * - Obstacle detection
 * - Track condition monitoring
 */

#include "esp_camera.h"
#include <WiFi.h>
#include <WebServer.h>
#include <WebSocketsServer.h>
#include <ArduinoJson.h>
#include <Wire.h>

// WiFi credentials
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Static IP Configuration (to prevent IP changes on restart)
IPAddress local_IP(192, 168, 57, 19);   // Set your desired static IP
IPAddress gateway(192, 168, 57, 1);     // Your router's IP (usually .1)
IPAddress subnet(255, 255, 255, 0);     // Subnet mask
IPAddress primaryDNS(8, 8, 8, 8);       // Primary DNS
IPAddress secondaryDNS(8, 8, 4, 4);     // Secondary DNS

// ESP32-CAM IP Configuration
// Static IP: 192.168.57.19 (will not change on restart)
// To find your router's gateway IP, check your router settings

// Camera pins for ESP32-CAM AI-Thinker
#define PWDN_GPIO_NUM     32
#define RESET_GPIO_NUM    22
#define XCLK_GPIO_NUM      0
#define SIOD_GPIO_NUM     26
#define SIOC_GPIO_NUM     27
#define Y9_GPIO_NUM       35
#define Y8_GPIO_NUM       34
#define Y7_GPIO_NUM       39
#define Y6_GPIO_NUM       36
#define Y5_GPIO_NUM       21
#define Y4_GPIO_NUM       19
#define Y3_GPIO_NUM       18
#define Y5_GPIO_NUM        5
#define Y6_GPIO_NUM        4
#define Y7_GPIO_NUM       15
#define Y8_GPIO_NUM       14
#define Y9_GPIO_NUM       13
#define VSYNC_GPIO_NUM    25
#define HREF_GPIO_NUM     23
#define PCLK_GPIO_NUM     22

// Sensor pins
#define ULTRASONIC_TRIG_PIN 2
#define ULTRASONIC_ECHO_PIN 3
#define TEMP_SENSOR_PIN A0
#define VIBRATION_SENSOR_PIN A1
#define LIGHT_SENSOR_PIN A2
#define TRACK_SENSOR_PIN A3

// Web server and WebSocket
WebServer server(80);
WebSocketsServer webSocket = WebSocketsServer(81);

// Sensor data structure
struct SensorData {
  float trackCondition;
  float obstacleDistance;
  float temperature;
  float humidity;
  float vibration;
  float lightLevel;
  unsigned long timestamp;
};

SensorData sensorData;

// Camera configuration
camera_config_t config;

void setup() {
  Serial.begin(115200);
  
  // Initialize camera
  initCamera();
  
  // Initialize sensors
  initSensors();
  
  // Connect to WiFi
  connectToWiFi();
  
  // Setup web server
  setupWebServer();
  
  // Start WebSocket server
  webSocket.begin();
  webSocket.onEvent(webSocketEvent);
  
  Serial.println("Train Track Detection System Ready!");
}

void loop() {
  // Update sensor readings
  updateSensorData();
  
  // Send sensor data via WebSocket
  sendSensorData();
  
  // Handle web server requests
  server.handleClient();
  
  // Handle WebSocket events
  webSocket.loop();
  
  delay(1000); // Update every second
}

void initCamera() {
  config.ledc_channel = LEDC_CHANNEL_0;
  config.ledc_timer = LEDC_TIMER_0;
  config.pin_d0 = Y2_GPIO_NUM;
  config.pin_d1 = Y3_GPIO_NUM;
  config.pin_d2 = Y4_GPIO_NUM;
  config.pin_d3 = Y5_GPIO_NUM;
  config.pin_d4 = Y6_GPIO_NUM;
  config.pin_d5 = Y7_GPIO_NUM;
  config.pin_d6 = Y8_GPIO_NUM;
  config.pin_d7 = Y9_GPIO_NUM;
  config.pin_xclk = XCLK_GPIO_NUM;
  config.pin_pclk = PCLK_GPIO_NUM;
  config.pin_vsync = VSYNC_GPIO_NUM;
  config.pin_href = HREF_GPIO_NUM;
  config.pin_sscb_sda = SIOD_GPIO_NUM;
  config.pin_sscb_scl = SIOC_GPIO_NUM;
  config.pin_pwdn = PWDN_GPIO_NUM;
  config.pin_reset = RESET_GPIO_NUM;
  config.xclk_freq_hz = 20000000;
  config.pixel_format = PIXFORMAT_JPEG;
  
  // Frame size and quality
  if(psramFound()){
    config.frame_size = FRAMESIZE_UXGA;
    config.jpeg_quality = 10;
    config.fb_count = 2;
  } else {
    config.frame_size = FRAMESIZE_SVGA;
    config.jpeg_quality = 12;
    config.fb_count = 1;
  }

  // Initialize camera
  esp_err_t err = esp_camera_init(&config);
  if (err != ESP_OK) {
    Serial.printf("Camera init failed with error 0x%x", err);
    return;
  }
}

void initSensors() {
  // Initialize ultrasonic sensor pins
  pinMode(ULTRASONIC_TRIG_PIN, OUTPUT);
  pinMode(ULTRASONIC_ECHO_PIN, INPUT);
  
  // Initialize analog sensor pins
  pinMode(TEMP_SENSOR_PIN, INPUT);
  pinMode(VIBRATION_SENSOR_PIN, INPUT);
  pinMode(LIGHT_SENSOR_PIN, INPUT);
  pinMode(TRACK_SENSOR_PIN, INPUT);
}

void connectToWiFi() {
  // Configure static IP
  if (!WiFi.config(local_IP, gateway, subnet, primaryDNS, secondaryDNS)) {
    Serial.println("STA Failed to configure static IP");
  }
  
  WiFi.begin(ssid, password);
  
  Serial.println("Connecting to WiFi...");
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(1000);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi connected!");
    Serial.print("Static IP address: ");
    Serial.println(WiFi.localIP());
    Serial.print("Gateway: ");
    Serial.println(WiFi.gatewayIP());
    Serial.print("Subnet: ");
    Serial.println(WiFi.subnetMask());
  } else {
    Serial.println("\nFailed to connect to WiFi. Trying DHCP...");
    WiFi.begin(ssid, password);
    while (WiFi.status() != WL_CONNECTED) {
      delay(1000);
      Serial.print(".");
    }
    Serial.println("\nWiFi connected with DHCP!");
    Serial.print("Dynamic IP address: ");
    Serial.println(WiFi.localIP());
  }
}

void setupWebServer() {
  // Serve main page
  server.on("/", HTTP_GET, []() {
    server.sendHeader("Connection", "close");
    server.send(200, "text/html", getMainPage());
  });
  
  // Serve video stream
  server.on("/stream", HTTP_GET, []() {
    server.sendHeader("Content-Type", "multipart/x-mixed-replace; boundary=frame");
    server.sendHeader("Access-Control-Allow-Origin", "*");
    server.sendHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    server.sendHeader("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    
    String response = "HTTP/1.1 200 OK\r\n";
    response += "Content-Type: multipart/x-mixed-replace; boundary=frame\r\n\r\n";
    server.sendContent(response);
    
    while (true) {
      camera_fb_t * fb = esp_camera_fb_get();
      if (!fb) {
        Serial.println("Camera capture failed");
        break;
      }
      
      server.sendContent("--frame\r\n");
      server.sendContent("Content-Type: image/jpeg\r\n\r\n");
      server.sendContent((const char *)fb->buf, fb->len);
      server.sendContent("\r\n");
      
      esp_camera_fb_return(fb);
      delay(100);
    }
  });
  
  // Serve sensor data as JSON
  server.on("/sensors", HTTP_GET, []() {
    server.sendHeader("Access-Control-Allow-Origin", "*");
    server.send(200, "application/json", getSensorDataJSON());
  });
  
  // Serve sensor data as JSON (alternative endpoint for compatibility)
  server.on("/data", HTTP_GET, []() {
    server.sendHeader("Access-Control-Allow-Origin", "*");
    server.send(200, "application/json", getSensorDataJSON());
  });
  
  server.begin();
}

void webSocketEvent(uint8_t num, WStype_t type, uint8_t * payload, size_t length) {
  switch(type) {
    case WStype_DISCONNECTED:
      Serial.printf("[%u] Disconnected!\n", num);
      break;
    case WStype_CONNECTED:
      {
        IPAddress ip = webSocket.remoteIP(num);
        Serial.printf("[%u] Connected from %d.%d.%d.%d url: %s\n", num, ip[0], ip[1], ip[2], ip[3], payload);
      }
      break;
    case WStype_TEXT:
      Serial.printf("[%u] get Text: %s\n", num, payload);
      break;
  }
}

void updateSensorData() {
  // Read ultrasonic sensor for obstacle detection
  sensorData.obstacleDistance = readUltrasonicDistance();
  
  // Read temperature sensor (simulated with analog reading)
  sensorData.temperature = readTemperature();
  
  // Read humidity sensor (simulated)
  sensorData.humidity = readHumidity();
  
  // Read vibration sensor
  sensorData.vibration = readVibration();
  
  // Read light sensor
  sensorData.lightLevel = readLightLevel();
  
  // Read track condition sensor
  sensorData.trackCondition = readTrackCondition();
  
  // Update timestamp
  sensorData.timestamp = millis();
}

float readUltrasonicDistance() {
  digitalWrite(ULTRASONIC_TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(ULTRASONIC_TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(ULTRASONIC_TRIG_PIN, LOW);
  
  long duration = pulseIn(ULTRASONIC_ECHO_PIN, HIGH);
  float distance = duration * 0.034 / 2;
  
  return distance > 0 ? distance : 999; // Return 999 if no echo
}

float readTemperature() {
  int reading = analogRead(TEMP_SENSOR_PIN);
  float voltage = reading * (3.3 / 4095.0);
  float temperature = (voltage - 0.5) * 100; // LM35 temperature sensor
  return temperature;
}

float readHumidity() {
  int reading = analogRead(TEMP_SENSOR_PIN); // Using same pin for demo
  return map(reading, 0, 4095, 20, 80);
}

float readVibration() {
  int reading = analogRead(VIBRATION_SENSOR_PIN);
  return map(reading, 0, 4095, 0, 100);
}

float readLightLevel() {
  int reading = analogRead(LIGHT_SENSOR_PIN);
  return map(reading, 0, 4095, 0, 1000);
}

float readTrackCondition() {
  int reading = analogRead(TRACK_SENSOR_PIN);
  return map(reading, 0, 4095, 0, 100);
}

void sendSensorData() {
  String json = getSensorDataJSON();
  webSocket.broadcastTXT(json);
}

String getSensorDataJSON() {
  DynamicJsonDocument doc(1024);
  
  // Sensor readings
  doc["trackCondition"] = sensorData.trackCondition;
  doc["obstacleDistance"] = sensorData.obstacleDistance;
  doc["temperature"] = sensorData.temperature;
  doc["humidity"] = sensorData.humidity;
  doc["vibration"] = sensorData.vibration;
  doc["lightLevel"] = sensorData.lightLevel;
  doc["timestamp"] = sensorData.timestamp;
  
  // Alternative sensor names for compatibility
  doc["ultrasonic"] = sensorData.obstacleDistance;
  doc["flightDist"] = sensorData.obstacleDistance;
  
  // Generate alert message
  String alertMessage = "✅ All systems normal";
  if (sensorData.obstacleDistance < 50 && sensorData.obstacleDistance > 0) {
    alertMessage = "⚠️ Obstacle detected at " + String(sensorData.obstacleDistance) + "cm";
  } else if (sensorData.trackCondition < 30) {
    alertMessage = "⚠️ Poor track condition: " + String(sensorData.trackCondition) + "%";
  } else if (sensorData.temperature > 35 || sensorData.temperature < 5) {
    alertMessage = "⚠️ Temperature alert: " + String(sensorData.temperature) + "°C";
  } else if (sensorData.vibration > 70) {
    alertMessage = "⚠️ High vibration: " + String(sensorData.vibration) + "Hz";
  }
  
  doc["alert"] = alertMessage;
  
  String jsonString;
  serializeJson(doc, jsonString);
  return jsonString;
}

String getMainPage() {
  return R"rawliteral(
<!DOCTYPE html>
<html>
<head>
    <title>ESP32-CAM Stream</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <style>
        body { margin: 0; padding: 20px; background: #000; color: #fff; }
        .container { max-width: 800px; margin: 0 auto; }
        img { width: 100%; height: auto; }
        .info { margin-top: 20px; padding: 20px; background: #333; border-radius: 10px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>ESP32-CAM Live Stream</h1>
        <img src="/stream" alt="Live Stream">
        <div class="info">
            <h3>Stream Information</h3>
            <p>This is the raw video stream from ESP32-CAM.</p>
            <p>For the full Train Track Detection System, visit the main website.</p>
        </div>
    </div>
</body>
</html>
)rawliteral";
}
