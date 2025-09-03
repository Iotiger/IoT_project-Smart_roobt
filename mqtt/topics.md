# MQTT Topics Documentation

## Overview
This document describes the MQTT topic structure used by the Smart Service Companion Robot system.

## Topic Structure
All topics follow the pattern: `robot/{component}/{action}`

## Motor Control Topics

### `robot/motors/control`
**Direction**: Raspberry Pi → ESP32  
**Purpose**: Send motor control commands  
**Payload Format**:
```json
{
  "left_speed": -100 to 100,
  "right_speed": -100 to 100,
  "timestamp": 1234567890
}
```

## LED Control Topics

### `robot/leds/control`
**Direction**: Raspberry Pi → ESP32  
**Purpose**: Control LED strip effects  
**Payload Format**:
```json
{
  "color": [255, 0, 0],
  "brightness": 0 to 100,
  "effect": "solid|pulse|blink|rainbow",
  "timestamp": 1234567890
}
```

## Sensor Data Topics

### `robot/sensors/data`
**Direction**: ESP32 → Raspberry Pi  
**Purpose**: Send sensor readings  
**Payload Format**:
```json
{
  "ultrasonic": 25,
  "temperature": 25.5,
  "humidity": 60.0,
  "battery": 85,
  "is_moving": false,
  "current_mode": "idle",
  "timestamp": 1234567890
}
```

### `robot/sensors/ultrasonic`
**Direction**: ESP32 → Raspberry Pi  
**Purpose**: Ultrasonic distance readings  
**Payload**: `"25"` (distance in cm)

### `robot/sensors/temperature`
**Direction**: ESP32 → Raspberry Pi  
**Purpose**: Temperature readings  
**Payload**: `"25.5"` (temperature in Celsius)

### `robot/sensors/humidity`
**Direction**: ESP32 → Raspberry Pi  
**Purpose**: Humidity readings  
**Payload**: `"60.0"` (humidity percentage)

### `robot/sensors/battery`
**Direction**: ESP32 → Raspberry Pi  
**Purpose**: Battery level readings  
**Payload**: `"85"` (battery percentage)

## Command Topics

### `robot/commands/action`
**Direction**: Raspberry Pi → ESP32  
**Purpose**: Execute action sequences  
**Payload Format**:
```json
{
  "action": "welcome_mode|patrol_mode|party_mode|info_kiosk_mode",
  "params": {},
  "timestamp": 1234567890
}
```

### `robot/commands/emergency`
**Direction**: Raspberry Pi → ESP32  
**Purpose**: Emergency stop command  
**Payload Format**:
```json
{
  "emergency_stop": true,
  "timestamp": 1234567890
}
```

## Status Topics

### `robot/status/raspberry`
**Direction**: Raspberry Pi → Dashboard  
**Purpose**: Raspberry Pi status updates  
**Payload Format**:
```json
{
  "battery_level": 100,
  "is_moving": false,
  "current_mode": "idle",
  "obstacle_detected": false,
  "temperature": 25.0,
  "humidity": 50.0,
  "connected_devices": 2,
  "timestamp": "2023-12-01T12:00:00Z"
}
```

### `robot/status/esp32`
**Direction**: ESP32 → Raspberry Pi  
**Purpose**: ESP32 status updates  
**Payload Format**:
```json
{
  "status": "online",
  "uptime": 3600,
  "free_heap": 200000,
  "wifi_rssi": -45,
  "timestamp": 1234567890
}
```

## Audio Topics

### `robot/audio/speak`
**Direction**: Raspberry Pi → ESP32  
**Purpose**: Text-to-speech commands  
**Payload Format**:
```json
{
  "text": "Hello! Welcome to our space!",
  "volume": 80,
  "speed": 1.0,
  "timestamp": 1234567890
}
```

## Display Topics

### `robot/display/content`
**Direction**: Raspberry Pi → ESP32  
**Purpose**: Display content on robot screen  
**Payload Format**:
```json
{
  "content": "Welcome!",
  "duration": 5.0,
  "type": "text|image|video",
  "timestamp": 1234567890
}
```

## Web Dashboard Topics

### `robot/dashboard/control`
**Direction**: Dashboard → Raspberry Pi  
**Purpose**: Dashboard control commands  
**Payload Format**:
```json
{
  "command": "move|action|led|emergency_stop",
  "params": {},
  "timestamp": 1234567890
}
```

### `robot/dashboard/status`
**Direction**: Raspberry Pi → Dashboard  
**Purpose**: Status updates for dashboard  
**Payload Format**:
```json
{
  "connected": true,
  "battery": 85,
  "temperature": 25.0,
  "humidity": 60.0,
  "is_moving": false,
  "current_mode": "idle",
  "timestamp": "2023-12-01T12:00:00Z"
}
```

## Topic Patterns

### Wildcard Subscriptions
- `robot/sensors/+` - All sensor topics
- `robot/status/+` - All status topics
- `robot/commands/+` - All command topics
- `robot/+/control` - All control topics
- `robot/#` - All robot topics

## Message Quality of Service (QoS)

- **QoS 0**: Sensor data, status updates (fire and forget)
- **QoS 1**: Motor control, LED control (at least once delivery)
- **QoS 2**: Emergency commands (exactly once delivery)

## Retained Messages

- `robot/status/raspberry` - Last known Raspberry Pi status
- `robot/status/esp32` - Last known ESP32 status
- `robot/sensors/battery` - Last known battery level

## Message Retention

- Sensor data: 1 hour
- Status updates: 24 hours
- Commands: Not retained
- Emergency commands: 1 week

## Security Considerations

1. **Authentication**: Use username/password authentication in production
2. **Authorization**: Implement ACL for topic access control
3. **Encryption**: Use TLS/SSL for secure connections
4. **Validation**: Validate all message payloads
5. **Rate Limiting**: Implement rate limiting for command topics




