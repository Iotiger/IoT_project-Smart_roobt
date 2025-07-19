# 🤖 Smart Service Companion Robot

A modular, interactive service robot that combines entertainment with practical functionality. Features autonomous patrolling, web-based control dashboard, real-time monitoring, and customizable show sequences.

## 🌟 Features

### Core Capabilities
- **Mobile Interactive Assistant**: Patrols spaces while providing information and entertainment
- **Web Dashboard Control**: Real-time control via smartphone or PC browser
- **Live Camera Streaming**: Front camera feed with obstacle detection
- **Modular Architecture**: Separate controllers for different functions
- **MQTT Communication**: Reliable messaging between components

### Interactive Modes
- **Welcome Mode**: Greeting sequence with LED effects and audio
- **Patrol Mode**: Autonomous movement with live streaming
- **Info Kiosk Mode**: Stationary information display with voice assistant
- **Party Mode**: Synchronized LED lighting with music and animations
- **Custom Shows**: User-defined sequences combining movement, lights, and media

### Safety Features
- Emergency stop functionality
- Obstacle detection and auto-stop
- Power monitoring with auto-shutdown
- Multi-device control with host/guest modes

## 🏗️ Architecture

```
┌─────────────────┐    MQTT     ┌─────────────────┐
│   Raspberry Pi  │◄──────────►│   ESP32 Core    │
│   (Main Brain)  │             │  (Motor Control)│
└─────────────────┘             └─────────────────┘
         │
         │ HTTP/WebSocket
         ▼
┌─────────────────┐
│   Web Dashboard │
│   (React UI)    │
└─────────────────┘
```

### Components

1. **Raspberry Pi 4** - Main controller
   - Camera streaming and processing
   - Web server and API
   - MQTT client
   - Media management
   - Voice recognition

2. **ESP32** - Hardware interface
   - Motor control (PWM)
   - Sensor reading (ultrasonic, temperature, humidity)
   - LED strip control
   - Power monitoring

3. **Web Dashboard** - User interface
   - Real-time camera feed
   - Control panels
   - Media management
   - Telemetry display

4. **MQTT Broker** - Communication layer
   - Message routing
   - State synchronization
   - Event broadcasting

## 🚀 Quick Start

### Prerequisites
- Raspberry Pi 4 (4GB+ recommended)
- ESP32 development board
- Motor drivers and DC motors
- Ultrasonic sensors
- LED strips
- Camera module
- Power distribution board

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Smart_roobt
   ```

2. **Set up Raspberry Pi**
   ```bash
   cd raspberry-pi
   chmod +x setup.sh
   ./setup.sh
   ```

3. **Flash ESP32 firmware**
   ```bash
   cd esp32
   # Use Arduino IDE or PlatformIO to flash the firmware
   ```

4. **Install MQTT broker**
   ```bash
   docker run -it -p 1883:1883 -p 9001:9001 eclipse-mosquitto
   ```

5. **Start the web dashboard**
   ```bash
   cd web-dashboard
   npm install
   npm start
   ```

## 📁 Project Structure

```
Smart_roobt/
├── raspberry-pi/          # Main controller code
│   ├── main.py            # Main application
│   ├── camera_stream.py   # Camera streaming
│   ├── mqtt_client.py     # MQTT communication
│   ├── web_server.py      # Flask web server
│   └── requirements.txt   # Python dependencies
├── esp32/                 # ESP32 firmware
│   ├── src/
│   │   ├── main.cpp       # Main firmware
│   │   ├── motor_control.cpp
│   │   ├── sensor_reading.cpp
│   │   └── led_control.cpp
│   └── platformio.ini     # PlatformIO configuration
├── web-dashboard/         # React web interface
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── services/      # API services
│   │   └── utils/         # Utility functions
│   └── package.json       # Node.js dependencies
├── mqtt/                  # MQTT configuration
│   ├── mosquitto.conf     # Broker configuration
│   └── topics.md          # Topic documentation
├── hardware/              # Hardware documentation
│   ├── wiring_diagram.md  # Connection guide
│   └── components.md      # Parts list
└── docs/                  # Additional documentation
    ├── api.md             # API documentation
    └── troubleshooting.md # Common issues
```

## 🎮 Usage

### Web Dashboard

Access the dashboard at `http://raspberry-pi-ip:5000`

#### Control Panel
- **Joystick**: Manual robot control
- **Quick Actions**: Pre-programmed sequences
- **Media Upload**: Manage videos and audio files
- **Sensor Monitor**: Real-time telemetry

#### Custom Shows
1. Click "Create New Show"
2. Drag actions to timeline
3. Configure parameters
4. Save and assign to buttons

### Voice Commands
- "Hey Robot, welcome mode"
- "Hey Robot, start patrol"
- "Hey Robot, emergency stop"

## 🔧 Configuration

### MQTT Topics
- `robot/motors/left` - Left motor speed (-100 to 100)
- `robot/motors/right` - Right motor speed (-100 to 100)
- `robot/leds/color` - LED strip color (RGB)
- `robot/sensors/ultrasonic` - Distance readings
- `robot/status/battery` - Battery level
- `robot/commands/action` - Action triggers

### Hardware Configuration
Edit `hardware/wiring_diagram.md` for your specific setup.

## 🛠️ Development

### Adding New Features

1. **New Action Mode**:
   - Add to `raspberry-pi/action_modes.py`
   - Update web dashboard components
   - Define MQTT messages

2. **New Sensor**:
   - Implement in ESP32 firmware
   - Add MQTT publishing
   - Update web dashboard display

3. **New Media Type**:
   - Extend media handler in Raspberry Pi
   - Update web upload interface
   - Add playback controls

### Testing
```bash
# Test MQTT communication
python raspberry-pi/test_mqtt.py

# Test web dashboard
cd web-dashboard && npm test

# Test ESP32 firmware
cd esp32 && pio test
```

## 🚨 Troubleshooting

### Common Issues

1. **Robot not responding**
   - Check MQTT broker connection
   - Verify ESP32 is powered and connected
   - Check network connectivity

2. **Camera not streaming**
   - Verify camera is connected
   - Check camera permissions
   - Restart camera service

3. **Motors not moving**
   - Check motor driver connections
   - Verify power supply
   - Test PWM signals

See `docs/troubleshooting.md` for detailed solutions.

## 📊 Performance

- **Latency**: <100ms for control commands
- **Streaming**: 30fps at 720p
- **Battery Life**: 4-6 hours continuous operation
- **Range**: 50m WiFi range

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Arduino community for motor control libraries
- React community for web dashboard components
- MQTT community for reliable messaging protocols

---

**Happy Building! 🚀**

For support, please open an issue or contact the development team.



