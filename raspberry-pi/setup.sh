#!/bin/bash

# Smart Service Companion Robot - Raspberry Pi Setup Script
# This script installs all required dependencies and sets up the robot controller

set -e

echo "🤖 Setting up Smart Service Companion Robot on Raspberry Pi..."

# Update system packages
echo "📦 Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install Python dependencies
echo "🐍 Installing Python dependencies..."
sudo apt install -y python3-pip python3-venv python3-dev

# Install system dependencies
echo "🔧 Installing system dependencies..."
sudo apt install -y \
    libopencv-dev \
    python3-opencv \
    libatlas-base-dev \
    libhdf5-dev \
    libhdf5-serial-dev \
    libatlas-base-dev \
    libjasper-dev \
    libqtgui4 \
    libqt4-test \
    python3-pyqt5 \
    libportaudio2 \
    libportaudio0 \
    libportaudiocpp0 \
    portaudio19-dev \
    python3-pyaudio \
    espeak \
    espeak-data \
    libespeak1 \
    libespeak-dev \
    festival \
    festival-dev \
    mosquitto \
    mosquitto-clients

# Create virtual environment
echo "🌐 Creating Python virtual environment..."
python3 -m venv venv
source venv/bin/activate

# Install Python packages
echo "📚 Installing Python packages..."
pip install --upgrade pip
pip install -r requirements.txt

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p media/videos media/audio media/images
mkdir -p logs
mkdir -p config

# Set up camera
echo "📷 Setting up camera..."
if ! grep -q "start_x=1" /boot/config.txt; then
    echo "start_x=1" | sudo tee -a /boot/config.txt
fi

if ! grep -q "gpu_mem=128" /boot/config.txt; then
    echo "gpu_mem=128" | sudo tee -a /boot/config.txt
fi

# Set up MQTT broker
echo "📡 Setting up MQTT broker..."
sudo systemctl enable mosquitto
sudo systemctl start mosquitto

# Create systemd service
echo "⚙️ Creating systemd service..."
sudo tee /etc/systemd/system/smart-robot.service > /dev/null <<EOF
[Unit]
Description=Smart Service Companion Robot
After=network.target

[Service]
Type=simple
User=pi
WorkingDirectory=$(pwd)
Environment=PATH=$(pwd)/venv/bin
ExecStart=$(pwd)/venv/bin/python main.py
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

# Enable service
sudo systemctl daemon-reload
sudo systemctl enable smart-robot

# Set up firewall
echo "🔥 Configuring firewall..."
sudo ufw allow 5000/tcp
sudo ufw allow 1883/tcp
sudo ufw allow 9001/tcp

# Create startup script
echo "🚀 Creating startup script..."
cat > start_robot.sh << 'EOF'
#!/bin/bash
cd "$(dirname "$0")"
source venv/bin/activate
python main.py
EOF

chmod +x start_robot.sh

# Create configuration file
echo "⚙️ Creating configuration file..."
cat > config/robot_config.json << 'EOF'
{
  "mqtt": {
    "broker_host": "localhost",
    "broker_port": 1883,
    "client_id": "raspberry_pi"
  },
  "camera": {
    "index": 0,
    "resolution": [640, 480],
    "fps": 30
  },
  "robot": {
    "max_speed": 100,
    "turn_speed": 50,
    "obstacle_distance": 20
  },
  "web": {
    "host": "0.0.0.0",
    "port": 5000,
    "debug": false
  }
}
EOF

# Set permissions
echo "🔐 Setting permissions..."
chmod +x main.py
chmod +x start_robot.sh

# Create log rotation
echo "📝 Setting up log rotation..."
sudo tee /etc/logrotate.d/smart-robot > /dev/null <<EOF
$(pwd)/logs/*.log {
    daily
    missingok
    rotate 7
    compress
    delaycompress
    notifempty
    create 644 pi pi
}
EOF

echo "✅ Setup complete!"
echo ""
echo "🚀 To start the robot:"
echo "   sudo systemctl start smart-robot"
echo ""
echo "📊 To check status:"
echo "   sudo systemctl status smart-robot"
echo ""
echo "📝 To view logs:"
echo "   sudo journalctl -u smart-robot -f"
echo ""
echo "🌐 Web dashboard will be available at:"
echo "   http://$(hostname -I | awk '{print $1}'):5000"
echo ""
echo "🔧 To configure the robot, edit:"
echo "   config/robot_config.json"
echo ""
echo "Happy building! 🤖"



