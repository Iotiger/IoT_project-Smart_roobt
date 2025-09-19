/*
 * Smart Service Companion Robot - ESP32 Main Firmware
 * Handles motor control, sensor reading, LED control, and MQTT communication
 */

#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>
#include <Servo.h>
#include <DHT.h>

// Pin definitions
#define MOTOR_LEFT_PWM 18
#define MOTOR_LEFT_DIR 19
#define MOTOR_RIGHT_PWM 21
#define MOTOR_RIGHT_DIR 22

#define LED_STRIP_PIN 23
#define LED_COUNT 60

#define ULTRASONIC_TRIG 4
#define ULTRASONIC_ECHO 5
#define DHT_PIN 2
#define DHT_TYPE DHT22

#define BATTERY_PIN A0

// WiFi and MQTT settings
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* mqtt_server = "192.168.1.100";
const int mqtt_port = 1883;

// Global objects
WiFiClient espClient;
PubSubClient client(espClient);
DHT dht(DHT_PIN, DHT_TYPE);
Servo servo;

// Robot state
struct RobotState {
  float battery_level = 100.0;
  float temperature = 25.0;
  float humidity = 50.0;
  int ultrasonic_distance = 0;
  bool is_moving = false;
  String current_mode = "idle";
  unsigned long last_sensor_read = 0;
  unsigned long last_mqtt_publish = 0;
} robot_state;

// LED strip variables
int led_red = 0;
int led_green = 0;
int led_blue = 0;
int led_brightness = 100;
String led_effect = "solid";

void setup() {
  Serial.begin(115200);
  
  // Initialize pins
  pinMode(MOTOR_LEFT_PWM, OUTPUT);
  pinMode(MOTOR_LEFT_DIR, OUTPUT);
  pinMode(MOTOR_RIGHT_PWM, OUTPUT);
  pinMode(MOTOR_RIGHT_DIR, OUTPUT);
  pinMode(ULTRASONIC_TRIG, OUTPUT);
  pinMode(ULTRASONIC_ECHO, INPUT);
  pinMode(BATTERY_PIN, INPUT);
  
  // Initialize sensors
  dht.begin();
  servo.attach(9);
  
  // Initialize LED strip
  setupLEDStrip();
  
  // Connect to WiFi
  setupWiFi();
  
  // Setup MQTT
  client.setServer(mqtt_server, mqtt_port);
  client.setCallback(onMqttMessage);
  
  Serial.println("ESP32 Robot Controller Ready");
}

void loop() {
  // Handle MQTT connection
  if (!client.connected()) {
    reconnectMQTT();
  }
  client.loop();
  
  // Read sensors every 100ms
  if (millis() - robot_state.last_sensor_read > 100) {
    readSensors();
    robot_state.last_sensor_read = millis();
  }
  
  // Publish sensor data every 1 second
  if (millis() - robot_state.last_mqtt_publish > 1000) {
    publishSensorData();
    robot_state.last_mqtt_publish = millis();
  }
  
  // Update LED effects
  updateLEDEffect();
  
  delay(10);
}

void setupWiFi() {
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println();
  Serial.println("WiFi connected");
  Serial.print("IP address: ");
  Serial.println(WiFi.localIP());
}

void reconnectMQTT() {
  while (!client.connected()) {
    Serial.print("Attempting MQTT connection...");
    if (client.connect("ESP32Robot")) {
      Serial.println("connected");
      client.subscribe("robot/motors/control");
      client.subscribe("robot/leds/control");
      client.subscribe("robot/commands/action");
      client.subscribe("robot/commands/emergency");
    } else {
      Serial.print("failed, rc=");
      Serial.print(client.state());
      Serial.println(" try again in 5 seconds");
      delay(5000);
    }
  }
}

void onMqttMessage(char* topic, byte* payload, unsigned int length) {
  String message = "";
  for (int i = 0; i < length; i++) {
    message += (char)payload[i];
  }
  
  Serial.print("Message arrived [");
  Serial.print(topic);
  Serial.print("] ");
  Serial.println(message);
  
  // Parse JSON message
  DynamicJsonDocument doc(1024);
  deserializeJson(doc, message);
  
  if (strcmp(topic, "robot/motors/control") == 0) {
    handleMotorControl(doc);
  } else if (strcmp(topic, "robot/leds/control") == 0) {
    handleLEDControl(doc);
  } else if (strcmp(topic, "robot/commands/action") == 0) {
    handleActionCommand(doc);
  } else if (strcmp(topic, "robot/commands/emergency") == 0) {
    handleEmergencyStop();
  }
}

void handleMotorControl(JsonDocument& doc) {
  int left_speed = doc["left_speed"];
  int right_speed = doc["right_speed"];
  
  setMotorSpeed(MOTOR_LEFT_PWM, MOTOR_LEFT_DIR, left_speed);
  setMotorSpeed(MOTOR_RIGHT_PWM, MOTOR_RIGHT_DIR, right_speed);
  
  robot_state.is_moving = (left_speed != 0 || right_speed != 0);
  
  Serial.printf("Motor control: L=%d, R=%d\n", left_speed, right_speed);
}

void setMotorSpeed(int pwm_pin, int dir_pin, int speed) {
  // Clamp speed to valid range
  speed = constrain(speed, -100, 100);
  
  if (speed > 0) {
    digitalWrite(dir_pin, HIGH);
    analogWrite(pwm_pin, map(speed, 0, 100, 0, 255));
  } else if (speed < 0) {
    digitalWrite(dir_pin, LOW);
    analogWrite(pwm_pin, map(-speed, 0, 100, 0, 255));
  } else {
    digitalWrite(dir_pin, LOW);
    analogWrite(pwm_pin, 0);
  }
}

void handleLEDControl(JsonDocument& doc) {
  led_red = doc["color"][0];
  led_green = doc["color"][1];
  led_blue = doc["color"][2];
  led_brightness = doc["brightness"];
  led_effect = doc["effect"].as<String>();
  
  Serial.printf("LED: R=%d G=%d B=%d, Brightness=%d, Effect=%s\n", 
                led_red, led_green, led_blue, led_brightness, led_effect.c_str());
}

void handleActionCommand(JsonDocument& doc) {
  String action = doc["action"];
  JsonObject params = doc["params"];
  
  Serial.printf("Action command: %s\n", action.c_str());
  
  if (action == "welcome_mode") {
    executeWelcomeMode();
  } else if (action == "patrol_mode") {
    executePatrolMode();
  } else if (action == "party_mode") {
    executePartyMode();
  }
}

void executeWelcomeMode() {
  robot_state.current_mode = "welcome";
  
  // Blue pulsing LED
  led_red = 0;
  led_green = 0;
  led_blue = 255;
  led_effect = "pulse";
  
  // Move forward briefly
  setMotorSpeed(MOTOR_LEFT_PWM, MOTOR_LEFT_DIR, 30);
  setMotorSpeed(MOTOR_RIGHT_PWM, MOTOR_RIGHT_DIR, 30);
  delay(2000);
  setMotorSpeed(MOTOR_LEFT_PWM, MOTOR_LEFT_DIR, 0);
  setMotorSpeed(MOTOR_RIGHT_PWM, MOTOR_RIGHT_DIR, 0);
  
  // Green solid LED
  led_red = 0;
  led_green = 255;
  led_blue = 0;
  led_effect = "solid";
  
  robot_state.current_mode = "idle";
}

void executePatrolMode() {
  robot_state.current_mode = "patrol";
  
  // Yellow solid LED
  led_red = 255;
  led_green = 255;
  led_blue = 0;
  led_effect = "solid";
  
  // Simple patrol pattern
  for (int i = 0; i < 4; i++) {
    setMotorSpeed(MOTOR_LEFT_PWM, MOTOR_LEFT_DIR, 40);
    setMotorSpeed(MOTOR_RIGHT_PWM, MOTOR_RIGHT_DIR, 40);
    delay(2000);
    
    setMotorSpeed(MOTOR_LEFT_PWM, MOTOR_LEFT_DIR, 30);
    setMotorSpeed(MOTOR_RIGHT_PWM, MOTOR_RIGHT_DIR, -30);
    delay(1000);
  }
  
  setMotorSpeed(MOTOR_LEFT_PWM, MOTOR_LEFT_DIR, 0);
  setMotorSpeed(MOTOR_RIGHT_PWM, MOTOR_RIGHT_DIR, 0);
  
  robot_state.current_mode = "idle";
}

void executePartyMode() {
  robot_state.current_mode = "party";
  
  // Rainbow LED effect
  led_effect = "rainbow";
  
  // Dance movement
  for (int i = 0; i < 4; i++) {
    setMotorSpeed(MOTOR_LEFT_PWM, MOTOR_LEFT_DIR, 20);
    setMotorSpeed(MOTOR_RIGHT_PWM, MOTOR_RIGHT_DIR, -20);
    delay(500);
    
    setMotorSpeed(MOTOR_LEFT_PWM, MOTOR_LEFT_DIR, -20);
    setMotorSpeed(MOTOR_RIGHT_PWM, MOTOR_RIGHT_DIR, 20);
    delay(500);
  }
  
  setMotorSpeed(MOTOR_LEFT_PWM, MOTOR_LEFT_DIR, 0);
  setMotorSpeed(MOTOR_RIGHT_PWM, MOTOR_RIGHT_DIR, 0);
  
  robot_state.current_mode = "idle";
}

void handleEmergencyStop() {
  Serial.println("EMERGENCY STOP!");
  
  // Stop all motors immediately
  setMotorSpeed(MOTOR_LEFT_PWM, MOTOR_LEFT_DIR, 0);
  setMotorSpeed(MOTOR_RIGHT_PWM, MOTOR_RIGHT_DIR, 0);
  
  // Red blinking LED
  led_red = 255;
  led_green = 0;
  led_blue = 0;
  led_effect = "blink";
  
  robot_state.is_moving = false;
  robot_state.current_mode = "emergency_stop";
}

void readSensors() {
  // Read ultrasonic sensor
  digitalWrite(ULTRASONIC_TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(ULTRASONIC_TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(ULTRASONIC_TRIG, LOW);
  
  long duration = pulseIn(ULTRASONIC_ECHO, HIGH);
  robot_state.ultrasonic_distance = duration * 0.034 / 2;
  
  // Read DHT sensor
  robot_state.temperature = dht.readTemperature();
  robot_state.humidity = dht.readHumidity();
  
  // Read battery voltage
  int battery_raw = analogRead(BATTERY_PIN);
  robot_state.battery_level = map(battery_raw, 0, 4095, 0, 100);
}

void publishSensorData() {
  DynamicJsonDocument doc(1024);
  doc["ultrasonic"] = robot_state.ultrasonic_distance;
  doc["temperature"] = robot_state.temperature;
  doc["humidity"] = robot_state.humidity;
  doc["battery"] = robot_state.battery_level;
  doc["is_moving"] = robot_state.is_moving;
  doc["current_mode"] = robot_state.current_mode;
  doc["timestamp"] = millis();
  
  String payload;
  serializeJson(doc, payload);
  
  client.publish("robot/sensors/data", payload.c_str());
}

void setupLEDStrip() {
  // Initialize LED strip (WS2812B)
  // This would require the FastLED library
  Serial.println("LED strip initialized");
}

void updateLEDEffect() {
  // Update LED strip based on current effect
  if (led_effect == "solid") {
    setLEDSolid();
  } else if (led_effect == "pulse") {
    setLEDPulse();
  } else if (led_effect == "blink") {
    setLEDBlink();
  } else if (led_effect == "rainbow") {
    setLEDRainbow();
  }
}

void setLEDSolid() {
  // Set all LEDs to solid color
  // Implementation depends on LED library used
}

void setLEDPulse() {
  // Pulse effect
  static unsigned long last_pulse = 0;
  static bool pulse_up = true;
  static int pulse_brightness = 0;
  
  if (millis() - last_pulse > 50) {
    if (pulse_up) {
      pulse_brightness += 5;
      if (pulse_brightness >= 255) pulse_up = false;
    } else {
      pulse_brightness -= 5;
      if (pulse_brightness <= 0) pulse_up = true;
    }
    last_pulse = millis();
  }
  
  // Apply pulse brightness to LED strip
}

void setLEDBlink() {
  // Blink effect
  static unsigned long last_blink = 0;
  static bool blink_on = false;
  
  if (millis() - last_blink > 500) {
    blink_on = !blink_on;
    last_blink = millis();
  }
  
  // Apply blink state to LED strip
}

void setLEDRainbow() {
  // Rainbow effect
  static unsigned long last_rainbow = 0;
  static int rainbow_hue = 0;
  
  if (millis() - last_rainbow > 50) {
    rainbow_hue = (rainbow_hue + 1) % 360;
    last_rainbow = millis();
  }
  
  // Apply rainbow hue to LED strip
}




