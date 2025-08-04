#!/usr/bin/env python3
"""
Smart Service Companion Robot - Raspberry Pi Main Controller
Handles camera streaming, web server, MQTT communication, and action modes
"""

import asyncio
import json
import logging
import threading
import time
from datetime import datetime
from pathlib import Path

import cv2
import paho.mqtt.client as mqtt
from flask import Flask, render_template, request, jsonify, Response
from flask_socketio import SocketIO, emit

from camera_stream import CameraStream
from mqtt_client import MQTTClient
from action_modes import ActionModeManager
from media_manager import MediaManager
from voice_recognition import VoiceRecognition

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

class SmartRobotController:
    def __init__(self):
        self.app = Flask(__name__)
        self.app.config['SECRET_KEY'] = 'smart_robot_secret_key'
        self.socketio = SocketIO(self.app, cors_allowed_origins="*")
        
        # Initialize components
        self.camera = CameraStream()
        self.mqtt_client = MQTTClient()
        self.action_manager = ActionModeManager(self.mqtt_client)
        self.media_manager = MediaManager()
        self.voice_recognition = VoiceRecognition()
        
        # Robot state
        self.robot_state = {
            'battery_level': 100,
            'is_moving': False,
            'current_mode': 'idle',
            'obstacle_detected': False,
            'temperature': 25.0,
            'humidity': 50.0,
            'connected_devices': 0
        }
        
        # Setup routes and event handlers
        self.setup_routes()
        self.setup_socketio_events()
        self.setup_mqtt_callbacks()
        
    def setup_routes(self):
        """Setup Flask routes"""
        
        @self.app.route('/')
        def index():
            return render_template('index.html')
        
        @self.app.route('/api/status')
        def get_status():
            return jsonify(self.robot_state)
        
        @self.app.route('/api/control', methods=['POST'])
        def control_robot():
            data = request.json
            command = data.get('command')
            params = data.get('params', {})
            
            try:
                if command == 'move':
                    self.mqtt_client.publish_motor_control(
                        params.get('left_speed', 0),
                        params.get('right_speed', 0)
                    )
                elif command == 'action':
                    self.action_manager.execute_action(
                        params.get('action_name'),
                        params.get('params', {})
                    )
                elif command == 'emergency_stop':
                    self.emergency_stop()
                
                return jsonify({'status': 'success'})
            except Exception as e:
                logger.error(f"Control error: {e}")
                return jsonify({'status': 'error', 'message': str(e)})
        
        @self.app.route('/api/media/upload', methods=['POST'])
        def upload_media():
            if 'file' not in request.files:
                return jsonify({'status': 'error', 'message': 'No file provided'})
            
            file = request.files['file']
            media_type = request.form.get('type', 'video')
            
            try:
                filename = self.media_manager.save_uploaded_file(file, media_type)
                return jsonify({'status': 'success', 'filename': filename})
            except Exception as e:
                logger.error(f"Upload error: {e}")
                return jsonify({'status': 'error', 'message': str(e)})
        
        @self.app.route('/api/media/list')
        def list_media():
            return jsonify(self.media_manager.list_media())
        
        @self.app.route('/video_feed')
        def video_feed():
            return Response(
                self.camera.get_frame_generator(),
                mimetype='multipart/x-mixed-replace; boundary=frame'
            )
    
    def setup_socketio_events(self):
        """Setup SocketIO event handlers"""
        
        @self.socketio.on('connect')
        def handle_connect():
            logger.info('Client connected')
            self.robot_state['connected_devices'] += 1
            emit('status_update', self.robot_state)
        
        @self.socketio.on('disconnect')
        def handle_disconnect():
            logger.info('Client disconnected')
            self.robot_state['connected_devices'] = max(0, self.robot_state['connected_devices'] - 1)
        
        @self.socketio.on('control_command')
        def handle_control_command(data):
            try:
                command = data.get('command')
                params = data.get('params', {})
                
                if command == 'move':
                    self.mqtt_client.publish_motor_control(
                        params.get('left_speed', 0),
                        params.get('right_speed', 0)
                    )
                elif command == 'action':
                    self.action_manager.execute_action(
                        params.get('action_name'),
                        params.get('params', {})
                    )
                
                emit('command_ack', {'status': 'success'})
            except Exception as e:
                logger.error(f"SocketIO control error: {e}")
                emit('command_ack', {'status': 'error', 'message': str(e)})
    
    def setup_mqtt_callbacks(self):
        """Setup MQTT message callbacks"""
        
        def on_sensor_data(topic, payload):
            try:
                data = json.loads(payload)
                
                if 'ultrasonic' in data:
                    distance = data['ultrasonic']
                    self.robot_state['obstacle_detected'] = distance < 20  # 20cm threshold
                    
                    if self.robot_state['obstacle_detected']:
                        self.emergency_stop()
                
                if 'temperature' in data:
                    self.robot_state['temperature'] = data['temperature']
                
                if 'humidity' in data:
                    self.robot_state['humidity'] = data['humidity']
                
                if 'battery' in data:
                    self.robot_state['battery_level'] = data['battery']
                
                # Broadcast state update
                self.socketio.emit('status_update', self.robot_state)
                
            except Exception as e:
                logger.error(f"MQTT sensor data error: {e}")
        
        def on_esp32_status(topic, payload):
            try:
                data = json.loads(payload)
                logger.info(f"ESP32 status: {data}")
            except Exception as e:
                logger.error(f"MQTT ESP32 status error: {e}")
        
        # Register callbacks
        self.mqtt_client.set_callback('robot/sensors/+', on_sensor_data)
        self.mqtt_client.set_callback('robot/esp32/status', on_esp32_status)
    
    def emergency_stop(self):
        """Emergency stop all robot functions"""
        logger.warning("EMERGENCY STOP ACTIVATED")
        self.mqtt_client.publish_motor_control(0, 0)
        self.robot_state['is_moving'] = False
        self.robot_state['current_mode'] = 'emergency_stop'
        self.socketio.emit('emergency_stop', self.robot_state)
    
    def start_voice_recognition(self):
        """Start voice recognition in background thread"""
        def voice_loop():
            while True:
                try:
                    command = self.voice_recognition.listen_for_command()
                    if command:
                        logger.info(f"Voice command: {command}")
                        self.action_manager.execute_voice_command(command)
                except Exception as e:
                    logger.error(f"Voice recognition error: {e}")
                time.sleep(0.1)
        
        voice_thread = threading.Thread(target=voice_loop, daemon=True)
        voice_thread.start()
    
    def start_status_monitor(self):
        """Start status monitoring in background thread"""
        def status_loop():
            while True:
                try:
                    # Update robot state
                    self.robot_state['timestamp'] = datetime.now().isoformat()
                    
                    # Broadcast status update
                    self.socketio.emit('status_update', self.robot_state)
                    
                    # Check for low battery
                    if self.robot_state['battery_level'] < 20:
                        self.socketio.emit('low_battery_warning', {
                            'level': self.robot_state['battery_level']
                        })
                    
                except Exception as e:
                    logger.error(f"Status monitor error: {e}")
                
                time.sleep(1)  # Update every second
        
        status_thread = threading.Thread(target=status_loop, daemon=True)
        status_thread.start()
    
    def run(self, host='0.0.0.0', port=5000, debug=False):
        """Start the robot controller"""
        logger.info("Starting Smart Service Companion Robot...")
        
        # Start background services
        self.start_voice_recognition()
        self.start_status_monitor()
        
        # Connect to MQTT broker
        self.mqtt_client.connect()
        
        # Start camera streaming
        self.camera.start()
        
        logger.info(f"Robot controller running on http://{host}:{port}")
        
        # Start Flask-SocketIO server
        self.socketio.run(self.app, host=host, port=port, debug=debug)

if __name__ == '__main__':
    robot = SmartRobotController()
    robot.run(debug=True)



