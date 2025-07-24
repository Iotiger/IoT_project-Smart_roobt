# Troubleshooting Guide

## Common Issues and Solutions

### Robot Not Responding

#### Symptoms
- Robot doesn't move when commands are sent
- Web dashboard shows "Disconnected" status
- No response to control commands

#### Solutions

1. **Check MQTT Connection**
   ```bash
   # Test MQTT broker
   mosquitto_pub -h localhost -t "test/topic" -m "test message"
   mosquitto_sub -h localhost -t "test/topic"
   ```

2. **Check ESP32 Connection**
   - Verify ESP32 is powered on
   - Check WiFi connection
   - Monitor serial output for errors

3. **Check Network Connectivity**
   ```bash
   # Ping the robot
   ping raspberry-pi-ip
   
   # Check if services are running
   sudo systemctl status smart-robot
   sudo systemctl status mosquitto
   ```

### Camera Not Streaming

#### Symptoms
- Black screen in web dashboard
- "Camera not available" message
- No video feed

#### Solutions

1. **Check Camera Connection**
   ```bash
   # Test camera
   raspistill -o test.jpg
   ```

2. **Check Camera Permissions**
   ```bash
   # Add user to video group
   sudo usermod -a -G video pi
   ```

3. **Check Camera Configuration**
   ```bash
   # Enable camera in config
   sudo raspi-config
   # Navigate to: Interface Options > Camera > Enable
   ```

4. **Restart Camera Service**
   ```bash
   sudo systemctl restart smart-robot
   ```

### Motors Not Moving

#### Symptoms
- Robot receives commands but doesn't move
- Motors make noise but don't turn
- One motor works but not the other

#### Solutions

1. **Check Motor Driver Connections**
   - Verify PWM and DIR pin connections
   - Check power supply to motor drivers
   - Test motors directly with power supply

2. **Check ESP32 PWM Output**
   ```cpp
   // Test PWM in ESP32 code
   analogWrite(MOTOR_LEFT_PWM, 128);  // 50% duty cycle
   ```

3. **Check Power Supply**
   - Verify 12V supply to motor drivers
   - Check battery voltage
   - Ensure adequate current capacity

4. **Test Individual Motors**
   ```cpp
   // Test left motor only
   setMotorSpeed(MOTOR_LEFT_PWM, MOTOR_LEFT_DIR, 50);
   setMotorSpeed(MOTOR_RIGHT_PWM, MOTOR_RIGHT_DIR, 0);
   ```

### Sensors Not Reading

#### Symptoms
- No sensor data in dashboard
- Incorrect sensor readings
- Sensors show constant values

#### Solutions

1. **Check Sensor Connections**
   - Verify power and ground connections
   - Check data pin connections
   - Test with multimeter

2. **Check Sensor Code**
   ```cpp
   // Test ultrasonic sensor
   digitalWrite(ULTRASONIC_TRIG, HIGH);
   delayMicroseconds(10);
   digitalWrite(ULTRASONIC_TRIG, LOW);
   long duration = pulseIn(ULTRASONIC_ECHO, HIGH);
   ```

3. **Check Pull-up Resistors**
   - Add pull-up resistors if needed
   - Verify voltage levels

4. **Test Sensors Individually**
   ```cpp
   // Test each sensor separately
   Serial.println("Ultrasonic: " + String(robot_state.ultrasonic_distance));
   Serial.println("Temperature: " + String(robot_state.temperature));
   Serial.println("Humidity: " + String(robot_state.humidity));
   ```

### LED Strip Not Working

#### Symptoms
- No LED response to commands
- LEDs flicker or show wrong colors
- Only some LEDs work

#### Solutions

1. **Check Power Supply**
   - Verify 5V supply to LED strip
   - Check current capacity (LEDs need ~60mA each)
   - Ensure proper grounding

2. **Check Data Connection**
   - Verify data pin connection
   - Check for loose connections
   - Test with simple LED first

3. **Check LED Code**
   ```cpp
   // Test basic LED control
   FastLED.setBrightness(50);
   FastLED.show();
   ```

4. **Test LED Strip**
   ```cpp
   // Test all LEDs with same color
   for(int i = 0; i < LED_COUNT; i++) {
     leds[i] = CRGB::Red;
   }
   FastLED.show();
   ```

### Web Dashboard Issues

#### Symptoms
- Dashboard doesn't load
- Can't connect to robot
- Controls don't work

#### Solutions

1. **Check Web Server**
   ```bash
   # Check if web server is running
   sudo systemctl status smart-robot
   
   # Check port availability
   netstat -tlnp | grep :5000
   ```

2. **Check Browser Console**
   - Open browser developer tools
   - Look for JavaScript errors
   - Check network requests

3. **Check CORS Settings**
   - Verify CORS is enabled in Flask app
   - Check if requests are being blocked

4. **Clear Browser Cache**
   - Clear browser cache and cookies
   - Try incognito/private mode

### MQTT Connection Issues

#### Symptoms
- MQTT messages not being received
- Connection timeouts
- Broker not responding

#### Solutions

1. **Check MQTT Broker**
   ```bash
   # Check broker status
   sudo systemctl status mosquitto
   
   # Check broker logs
   sudo journalctl -u mosquitto -f
   ```

2. **Test MQTT Connection**
   ```bash
   # Test publish/subscribe
   mosquitto_pub -h localhost -t "test/topic" -m "hello"
   mosquitto_sub -h localhost -t "test/topic"
   ```

3. **Check Firewall**
   ```bash
   # Allow MQTT ports
   sudo ufw allow 1883
   sudo ufw allow 9001
   ```

4. **Check Network Configuration**
   - Verify broker host and port
   - Check if broker is accessible
   - Test with different client

### Performance Issues

#### Symptoms
- Slow response times
- High CPU usage
- Memory leaks

#### Solutions

1. **Monitor System Resources**
   ```bash
   # Check CPU and memory usage
   htop
   
   # Check disk usage
   df -h
   ```

2. **Optimize Code**
   - Reduce unnecessary loops
   - Optimize image processing
   - Use efficient data structures

3. **Check Log Files**
   ```bash
   # Check application logs
   sudo journalctl -u smart-robot -f
   
   # Check system logs
   dmesg | tail
   ```

4. **Restart Services**
   ```bash
   # Restart robot service
   sudo systemctl restart smart-robot
   
   # Restart MQTT broker
   sudo systemctl restart mosquitto
   ```

## Debugging Tools

### Serial Monitor
Use Arduino IDE or PlatformIO serial monitor to debug ESP32:
```cpp
Serial.begin(115200);
Serial.println("Debug message");
```

### MQTT Explorer
Use MQTT Explorer to monitor MQTT messages:
- Download from: https://mqtt-explorer.com/
- Connect to: `localhost:1883`
- Monitor topics: `robot/#`

### Network Tools
```bash
# Check network connectivity
ping raspberry-pi-ip

# Check open ports
nmap raspberry-pi-ip

# Monitor network traffic
tcpdump -i any port 1883
```

### Log Analysis
```bash
# View real-time logs
sudo journalctl -u smart-robot -f

# Search for errors
sudo journalctl -u smart-robot | grep -i error

# View system logs
dmesg | grep -i error
```

## Getting Help

### Check Logs
Always check logs first when troubleshooting:
```bash
# Application logs
sudo journalctl -u smart-robot -f

# System logs
dmesg | tail -50

# MQTT logs
sudo journalctl -u mosquitto -f
```

### Test Components Individually
1. Test each component separately
2. Use simple test code
3. Verify hardware connections
4. Check power supply

### Common Solutions
1. Restart services
2. Check connections
3. Verify power supply
4. Update software
5. Check configuration

### When to Seek Help
- Multiple components failing
- Hardware damage suspected
- Software crashes repeatedly
- Performance severely degraded
- Safety concerns

## Prevention

### Regular Maintenance
1. Check connections monthly
2. Update software regularly
3. Monitor system resources
4. Clean components
5. Test all functions

### Backup Configuration
```bash
# Backup configuration
cp config/robot_config.json config/robot_config.json.backup

# Backup media files
tar -czf media_backup.tar.gz media/
```

### Monitoring
Set up monitoring for:
- Battery level
- Temperature
- Network connectivity
- Service status
- Error rates



