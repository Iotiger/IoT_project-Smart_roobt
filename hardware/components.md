# Hardware Components List

## Main Controllers

### Raspberry Pi 4 (4GB+)
- **Purpose**: Main controller, web server, camera processing
- **Specifications**: 4GB RAM, 64GB microSD card, WiFi, Bluetooth
- **Price Range**: $75-100
- **Alternative**: Raspberry Pi 3B+ (slower but cheaper)

### ESP32 Development Board
- **Purpose**: Motor control, sensor reading, LED control
- **Model**: ESP32-WROOM-32 or ESP32-DevKitC
- **Specifications**: WiFi, Bluetooth, 38 GPIO pins, 2 cores
- **Price Range**: $8-15
- **Alternative**: Arduino Mega with WiFi shield

## Movement System

### DC Motors
- **Type**: 18V DC Gear Motors
- **Specifications**: 100-200 RPM, 2-5A current draw
- **Quantity**: 2 motors
- **Price Range**: $15-30 each
- **Alternative**: 12V motors with appropriate gearbox

### Motor Drivers
- **Type**: L298N Dual H-Bridge Motor Driver
- **Specifications**: 2A per channel, 5-35V input
- **Quantity**: 2 drivers
- **Price Range**: $3-8 each
- **Alternative**: DRV8833, TB6612FNG

### Wheels and Chassis
- **Type**: Robot chassis with wheels
- **Specifications**: Supports 30kg load, 4-6 inch wheels
- **Material**: Aluminum or steel frame
- **Price Range**: $50-100
- **Alternative**: 3D printed chassis

## Sensors

### Ultrasonic Sensors
- **Type**: HC-SR04 Ultrasonic Distance Sensor
- **Specifications**: 2-400cm range, 3mm accuracy
- **Quantity**: 2 sensors
- **Price Range**: $2-5 each
- **Alternative**: VL53L0X Time-of-Flight sensor

### Temperature/Humidity Sensor
- **Type**: DHT22 (AM2302)
- **Specifications**: -40°C to 80°C, 0-100% RH
- **Accuracy**: ±0.5°C, ±2-5% RH
- **Price Range**: $5-10
- **Alternative**: SHT30, BME280

### Battery Monitor
- **Type**: Voltage Divider Circuit
- **Components**: 10kΩ and 2kΩ resistors
- **Purpose**: Monitor battery voltage
- **Price Range**: $1-2
- **Alternative**: INA219 current sensor

## Output Devices

### LED Strip
- **Type**: WS2812B Addressable LED Strip
- **Specifications**: 60 LEDs/meter, 5V, individually addressable
- **Length**: 1-2 meters
- **Price Range**: $10-20
- **Alternative**: APA102, SK6812

### Displays
- **Type**: 7" HDMI Touchscreen Display
- **Specifications**: 1024x600 resolution, capacitive touch
- **Quantity**: 2 displays (body + head)
- **Price Range**: $50-80 each
- **Alternative**: 5" displays, non-touch displays

### Speaker/Audio
- **Type**: USB Speaker or 3.5mm Soundbar
- **Specifications**: 5W+ power, good frequency response
- **Price Range**: $20-50
- **Alternative**: Bluetooth speaker, built-in Pi audio

### Servo Motor (Optional)
- **Type**: SG90 Micro Servo
- **Specifications**: 9g, 1.8kg-cm torque
- **Purpose**: Robotic arm or head movement
- **Price Range**: $3-8
- **Alternative**: MG996R for more torque

## Power System

### LiPo Battery
- **Type**: 3S LiPo Battery (11.1V)
- **Capacity**: 5000-10000mAh
- **Discharge Rate**: 20C or higher
- **Price Range**: $30-80
- **Alternative**: 4S LiPo for more power

### Power Distribution Board
- **Type**: Custom PCB or breadboard
- **Features**: 12V, 5V, 3.3V regulated outputs
- **Current**: 10A+ total capacity
- **Price Range**: $20-50
- **Alternative**: Multiple voltage regulators

### Voltage Regulators
- **Type**: LM2596 Buck Converter (12V to 5V)
- **Specifications**: 3A output, adjustable
- **Quantity**: 1-2 units
- **Price Range**: $2-5 each
- **Alternative**: AMS1117 for 3.3V

## Connectivity

### WiFi Module (if not using ESP32)
- **Type**: ESP8266 or similar
- **Purpose**: WiFi connectivity for Arduino
- **Price Range**: $3-8
- **Note**: ESP32 has built-in WiFi

### MQTT Broker
- **Type**: Raspberry Pi or cloud service
- **Software**: Mosquitto MQTT broker
- **Price Range**: Free (self-hosted)
- **Alternative**: Cloud MQTT services

## Cables and Connectors

### Jumper Wires
- **Type**: Male-to-Male, Male-to-Female, Female-to-Female
- **Length**: 10cm, 20cm, 30cm
- **Quantity**: 100+ pieces
- **Price Range**: $5-15
- **Alternative**: Custom cables

### Breadboards
- **Type**: Half-size and full-size breadboards
- **Purpose**: Prototyping and testing
- **Quantity**: 2-3 pieces
- **Price Range**: $3-8 each
- **Alternative**: Perfboard for permanent connections

### Connectors
- **Type**: Various connectors (JST, XT60, etc.)
- **Purpose**: Battery and motor connections
- **Price Range**: $5-20
- **Alternative**: Screw terminals

## Tools and Accessories

### Soldering Equipment
- **Type**: Soldering iron, solder, flux
- **Purpose**: Making permanent connections
- **Price Range**: $20-50
- **Alternative**: Breadboard-only prototyping

### Multimeter
- **Type**: Digital multimeter
- **Purpose**: Testing voltages and continuity
- **Price Range**: $10-30
- **Essential**: For troubleshooting

### Wire Strippers
- **Type**: Automatic wire strippers
- **Purpose**: Preparing wires for connections
- **Price Range**: $5-15
- **Alternative**: Manual strippers

## Optional Enhancements

### Camera Module
- **Type**: Raspberry Pi Camera Module v2
- **Specifications**: 8MP, 1080p video
- **Purpose**: Live streaming and computer vision
- **Price Range**: $25-35
- **Alternative**: USB webcam

### IMU Sensor
- **Type**: MPU6050 6-axis accelerometer/gyroscope
- **Purpose**: Orientation and movement sensing
- **Price Range**: $3-8
- **Alternative**: BNO055 9-axis sensor

### Additional Sensors
- **Light Sensor**: LDR or TSL2561
- **Sound Sensor**: Microphone module
- **Gas Sensor**: MQ-2 for air quality
- **Price Range**: $2-10 each

### 3D Printing
- **Type**: Custom robot body parts
- **Purpose**: Professional appearance
- **Price Range**: $50-200 (if buying printer)
- **Alternative**: Laser cutting, wood construction

## Total Cost Estimation

### Basic Setup (Minimum)
- Raspberry Pi 4: $75
- ESP32: $10
- Motors and drivers: $50
- Chassis: $50
- Sensors: $20
- LED strip: $15
- Power system: $40
- Cables and tools: $30
- **Total**: ~$290

### Complete Setup (Recommended)
- All basic components: $290
- Displays (2x): $130
- Audio system: $30
- Servo motor: $5
- Camera module: $30
- Additional sensors: $20
- 3D printing materials: $30
- **Total**: ~$535

### Professional Setup (Full Features)
- Complete setup: $535
- High-quality chassis: $100
- Premium displays: $160
- Advanced sensors: $50
- Professional tools: $100
- **Total**: ~$945

## Where to Buy

### Online Retailers
- **Amazon**: Wide selection, fast shipping
- **Adafruit**: High-quality components, good documentation
- **SparkFun**: Educational resources, open-source
- **AliExpress**: Lower prices, longer shipping
- **Digi-Key**: Professional components, bulk orders

### Local Stores
- **Electronics stores**: RadioShack, Fry's Electronics
- **Hobby shops**: RC car parts, batteries
- **Hardware stores**: Basic tools and materials

## Maintenance and Spare Parts

### Regular Replacements
- **Batteries**: Every 2-3 years
- **Motors**: Every 1-2 years (depending on use)
- **LEDs**: Individual replacement as needed
- **Cables**: As they wear out

### Spare Parts to Keep
- Extra motors (1-2)
- Spare LED strips
- Extra sensors
- Backup battery
- Common connectors and cables

## Safety Equipment

### Personal Protection
- **Safety glasses**: When soldering or cutting
- **Gloves**: When handling batteries
- **Fire extinguisher**: For LiPo battery safety
- **First aid kit**: Basic medical supplies

### Workspace Safety
- **Fire-resistant surface**: For battery charging
- **Ventilation**: For soldering fumes
- **Proper lighting**: For detailed work
- **Organized workspace**: Prevent accidents



