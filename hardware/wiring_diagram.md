# Hardware Wiring Diagram

## Overview
This document provides detailed wiring instructions for the Smart Service Companion Robot hardware components.

## Components List

### Main Controllers
- **Raspberry Pi 4** (4GB+ recommended)
- **ESP32 Development Board** (ESP32-WROOM-32 or similar)
- **Arduino Mega** (optional, for additional I/O)

### Motors and Movement
- **2x 18V DC Motors** with encoders
- **2x Motor Driver Boards** (L298N or similar)
- **Wheeled Chassis** (supports ~30kg load)

### Sensors
- **2x Ultrasonic Sensors** (HC-SR04)
- **Temperature/Humidity Sensor** (DHT22)
- **Battery Voltage Divider Circuit**

### Outputs
- **LED Strip** (WS2812B, 60 LEDs)
- **2x HDMI Displays** (7" touchscreen recommended)
- **Speaker/Soundbar** (USB or 3.5mm)
- **Small Servo Motor** (optional robotic arm)

### Power
- **LiPo Battery** (12V, 5000mAh+)
- **Power Distribution Board** (5V/12V regulated rails)
- **Voltage Regulators** (5V, 3.3V)

## Wiring Connections

### ESP32 Pin Assignments

#### Motor Control
```
ESP32 Pin 18  → Motor Driver 1 PWM (Left Motor)
ESP32 Pin 19  → Motor Driver 1 DIR (Left Motor)
ESP32 Pin 21  → Motor Driver 2 PWM (Right Motor)
ESP32 Pin 22  → Motor Driver 2 DIR (Right Motor)
ESP32 GND     → Motor Driver GND
ESP32 5V      → Motor Driver VCC
```

#### Sensors
```
ESP32 Pin 4   → Ultrasonic 1 TRIG
ESP32 Pin 5   → Ultrasonic 1 ECHO
ESP32 Pin 16  → Ultrasonic 2 TRIG
ESP32 Pin 17  → Ultrasonic 2 ECHO
ESP32 Pin 2   → DHT22 Data
ESP32 Pin A0  → Battery Voltage Divider
```

#### LED Strip
```
ESP32 Pin 23  → LED Strip Data Input
ESP32 5V      → LED Strip VCC
ESP32 GND     → LED Strip GND
```

#### Communication
```
ESP32 Pin 1   → Raspberry Pi UART TX
ESP32 Pin 3   → Raspberry Pi UART RX
ESP32 GND     → Raspberry Pi GND
```

### Raspberry Pi Connections

#### Camera
```
Raspberry Pi Camera Port → Camera Module
```

#### Display
```
Raspberry Pi HDMI Port 1 → Main Display
Raspberry Pi HDMI Port 2 → Head Display
```

#### Audio
```
Raspberry Pi 3.5mm → Speaker/Soundbar
```

#### Power
```
Raspberry Pi 5V Pin → Power Distribution Board 5V
Raspberry Pi GND    → Power Distribution Board GND
```

### Motor Driver Connections (L298N)

#### Left Motor Driver
```
L298N IN1  → ESP32 Pin 19 (Direction)
L298N IN2  → ESP32 Pin 18 (PWM)
L298N ENA  → ESP32 Pin 18 (Enable)
L298N VCC  → 12V Power
L298N GND  → Common GND
L298N OUT1 → Left Motor Terminal 1
L298N OUT2 → Left Motor Terminal 2
```

#### Right Motor Driver
```
L298N IN1  → ESP32 Pin 22 (Direction)
L298N IN2  → ESP32 Pin 21 (PWM)
L298N ENA  → ESP32 Pin 21 (Enable)
L298N VCC  → 12V Power
L298N GND  → Common GND
L298N OUT1 → Right Motor Terminal 1
L298N OUT2 → Right Motor Terminal 2
```

### Power Distribution

#### Main Power Input
```
LiPo Battery (+) → Power Distribution Board VIN
LiPo Battery (-) → Power Distribution Board GND
```

#### Voltage Rails
```
Power Board 12V → Motor Drivers VCC
Power Board 5V  → ESP32 VCC, LED Strip VCC
Power Board 3.3V → Sensors VCC
```

#### Battery Monitoring
```
Battery (+) → Voltage Divider (10kΩ + 2kΩ)
Voltage Divider Output → ESP32 A0
```

## Circuit Diagrams

### Motor Driver Circuit
```
                   12V Power
                       |
                ┌──────┴──────┐
                │             │
            ┌────▼────┐   ┌───▼───┐
            │  L298N  │   │ L298N │
            │ Driver  │   │Driver │
            │  Left   │   │ Right │
            └────┬────┘   └───┬───┘
                 │            │
            ┌────▼────┐   ┌───▼───┐
            │  Left   │   │ Right │
            │ Motor   │   │ Motor │
            └─────────┘   └───────┘
```

### Sensor Circuit
```
ESP32 A0 ──┬── 2kΩ ──┬── Battery (+)
           │         │
           └── 10kΩ ──┴── GND
```

### LED Strip Circuit
```
ESP32 Pin 23 ──► LED Strip Data
ESP32 5V ──────► LED Strip VCC
ESP32 GND ─────► LED Strip GND
```

## Power Requirements

### Component Power Consumption
- **Raspberry Pi 4**: ~3A @ 5V (15W)
- **ESP32**: ~200mA @ 3.3V (0.66W)
- **2x DC Motors**: ~2A each @ 12V (48W total)
- **LED Strip**: ~1A @ 5V (5W)
- **Displays**: ~1A each @ 5V (10W total)
- **Sensors**: ~50mA @ 3.3V (0.165W)

### Total Power Consumption
- **Idle**: ~25W
- **Moving**: ~75W
- **Peak**: ~100W

### Battery Life Estimation
- **5000mAh @ 12V**: ~4-6 hours continuous operation
- **10000mAh @ 12V**: ~8-12 hours continuous operation

## Safety Considerations

### Electrical Safety
1. **Fuse Protection**: Install appropriate fuses on power lines
2. **Grounding**: Ensure proper grounding of all components
3. **Voltage Levels**: Double-check voltage compatibility
4. **Current Limits**: Don't exceed component current ratings

### Mechanical Safety
1. **Secure Mounting**: Ensure all components are securely mounted
2. **Wire Management**: Use cable ties and conduits for neat wiring
3. **Strain Relief**: Protect connections from mechanical stress
4. **Emergency Stop**: Install physical emergency stop button

### Software Safety
1. **Watchdog Timers**: Implement watchdog timers for critical functions
2. **Error Handling**: Add comprehensive error handling
3. **Safe Defaults**: Ensure safe default states on startup
4. **Emergency Procedures**: Implement emergency stop procedures

## Troubleshooting

### Common Issues

#### Motors Not Moving
1. Check motor driver connections
2. Verify PWM signals from ESP32
3. Check power supply to motor drivers
4. Test motors directly with power supply

#### Sensors Not Reading
1. Check sensor power connections
2. Verify data pin connections
3. Check pull-up resistors if needed
4. Test sensors individually

#### LED Strip Not Working
1. Check data pin connection
2. Verify power supply (5V)
3. Check ground connections
4. Test with simple LED first

#### Communication Issues
1. Check UART connections between Pi and ESP32
2. Verify MQTT broker connection
3. Check WiFi connectivity
4. Monitor serial output for errors

### Testing Procedures

#### Individual Component Testing
1. **Motors**: Test each motor individually
2. **Sensors**: Test each sensor with simple code
3. **LEDs**: Test LED strip with basic patterns
4. **Communication**: Test UART and MQTT separately

#### Integration Testing
1. **Motor Control**: Test motor control via MQTT
2. **Sensor Reading**: Test sensor data publishing
3. **LED Control**: Test LED control via MQTT
4. **Full System**: Test complete system integration

## Maintenance

### Regular Checks
- **Battery Level**: Monitor battery voltage regularly
- **Connections**: Check for loose connections
- **Cleanliness**: Keep components clean and dry
- **Software Updates**: Keep firmware and software updated

### Replacement Parts
- **Motors**: Replace if performance degrades
- **Battery**: Replace when capacity drops below 80%
- **Sensors**: Replace if readings become unreliable
- **LEDs**: Replace individual LEDs as needed




