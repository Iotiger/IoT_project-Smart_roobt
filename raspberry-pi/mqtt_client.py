"""
MQTT client for Smart Service Companion Robot
Handles communication with ESP32 and other components
"""

import json
import logging
import threading
import time
from typing import Callable, Dict, Any

import paho.mqtt.client as mqtt

logger = logging.getLogger(__name__)

class MQTTClient:
    def __init__(self, broker_host: str = "localhost", broker_port: int = 1883):
        self.broker_host = broker_host
        self.broker_port = broker_port
        self.client = mqtt.Client()
        self.callbacks: Dict[str, Callable] = {}
        self.connected = False
        
        # Setup MQTT callbacks
        self.client.on_connect = self._on_connect
        self.client.on_disconnect = self._on_disconnect
        self.client.on_message = self._on_message
        self.client.on_publish = self._on_publish
        self.client.on_subscribe = self._on_subscribe
        
    def connect(self):
        """Connect to MQTT broker"""
        try:
            self.client.connect(self.broker_host, self.broker_port, 60)
            self.client.loop_start()
            logger.info(f"Connected to MQTT broker at {self.broker_host}:{self.broker_port}")
        except Exception as e:
            logger.error(f"Failed to connect to MQTT broker: {e}")
    
    def disconnect(self):
        """Disconnect from MQTT broker"""
        self.client.loop_stop()
        self.client.disconnect()
        self.connected = False
        logger.info("Disconnected from MQTT broker")
    
    def _on_connect(self, client, userdata, flags, rc):
        """MQTT connection callback"""
        if rc == 0:
            self.connected = True
            logger.info("MQTT connection established")
            
            # Subscribe to default topics
            self.subscribe("robot/sensors/+")
            self.subscribe("robot/esp32/+")
            self.subscribe("robot/status/+")
        else:
            logger.error(f"MQTT connection failed with code {rc}")
    
    def _on_disconnect(self, client, userdata, rc):
        """MQTT disconnection callback"""
        self.connected = False
        logger.warning("MQTT connection lost")
    
    def _on_message(self, client, userdata, msg):
        """MQTT message callback"""
        topic = msg.topic
        payload = msg.payload.decode('utf-8')
        
        logger.debug(f"Received MQTT message: {topic} -> {payload}")
        
        # Find matching callback
        for pattern, callback in self.callbacks.items():
            if self._topic_matches(topic, pattern):
                try:
                    callback(topic, payload)
                except Exception as e:
                    logger.error(f"Error in MQTT callback for {topic}: {e}")
    
    def _on_publish(self, client, userdata, mid):
        """MQTT publish callback"""
        logger.debug(f"Message published with mid: {mid}")
    
    def _on_subscribe(self, client, userdata, mid, granted_qos):
        """MQTT subscribe callback"""
        logger.debug(f"Subscribed with mid: {mid}, QoS: {granted_qos}")
    
    def _topic_matches(self, topic: str, pattern: str) -> bool:
        """Check if topic matches pattern (supports + wildcard)"""
        if pattern == topic:
            return True
        
        pattern_parts = pattern.split('/')
        topic_parts = topic.split('/')
        
        if len(pattern_parts) != len(topic_parts):
            return False
        
        for pattern_part, topic_part in zip(pattern_parts, topic_parts):
            if pattern_part != '+' and pattern_part != topic_part:
                return False
        
        return True
    
    def subscribe(self, topic: str):
        """Subscribe to MQTT topic"""
        result = self.client.subscribe(topic)
        if result[0] == mqtt.MQTT_ERR_SUCCESS:
            logger.info(f"Subscribed to topic: {topic}")
        else:
            logger.error(f"Failed to subscribe to topic: {topic}")
    
    def publish(self, topic: str, payload: str, qos: int = 0, retain: bool = False):
        """Publish message to MQTT topic"""
        if not self.connected:
            logger.warning("MQTT client not connected, message not sent")
            return False
        
        result = self.client.publish(topic, payload, qos, retain)
        if result.rc == mqtt.MQTT_ERR_SUCCESS:
            logger.debug(f"Published to {topic}: {payload}")
            return True
        else:
            logger.error(f"Failed to publish to {topic}: {result.rc}")
            return False
    
    def set_callback(self, topic_pattern: str, callback: Callable[[str, str], None]):
        """Set callback for topic pattern"""
        self.callbacks[topic_pattern] = callback
        logger.debug(f"Set callback for topic pattern: {topic_pattern}")
    
    # Robot-specific MQTT methods
    
    def publish_motor_control(self, left_speed: int, right_speed: int):
        """Publish motor control commands"""
        # Clamp speeds to valid range
        left_speed = max(-100, min(100, left_speed))
        right_speed = max(-100, min(100, right_speed))
        
        payload = json.dumps({
            'left_speed': left_speed,
            'right_speed': right_speed,
            'timestamp': time.time()
        })
        
        self.publish("robot/motors/control", payload)
        logger.info(f"Motor control: L={left_speed}, R={right_speed}")
    
    def publish_led_control(self, color: tuple, brightness: int = 100, effect: str = "solid"):
        """Publish LED control commands"""
        payload = json.dumps({
            'color': color,
            'brightness': max(0, min(100, brightness)),
            'effect': effect,
            'timestamp': time.time()
        })
        
        self.publish("robot/leds/control", payload)
        logger.info(f"LED control: {color}, brightness={brightness}, effect={effect}")
    
    def publish_action_command(self, action: str, params: dict = None):
        """Publish action command"""
        payload = json.dumps({
            'action': action,
            'params': params or {},
            'timestamp': time.time()
        })
        
        self.publish("robot/commands/action", payload)
        logger.info(f"Action command: {action}")
    
    def publish_emergency_stop(self):
        """Publish emergency stop command"""
        payload = json.dumps({
            'emergency_stop': True,
            'timestamp': time.time()
        })
        
        self.publish("robot/commands/emergency", payload)
        logger.warning("Emergency stop command sent")
    
    def publish_robot_status(self, status: dict):
        """Publish robot status"""
        payload = json.dumps({
            **status,
            'timestamp': time.time()
        })
        
        self.publish("robot/status/raspberry", payload)
    
    def is_connected(self) -> bool:
        """Check if MQTT client is connected"""
        return self.connected



