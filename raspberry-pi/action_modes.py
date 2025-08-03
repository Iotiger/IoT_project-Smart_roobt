"""
Action modes manager for Smart Service Companion Robot
Handles different robot behaviors and sequences
"""

import asyncio
import json
import logging
import time
from typing import Dict, List, Any, Callable

logger = logging.getLogger(__name__)

class ActionModeManager:
    def __init__(self, mqtt_client):
        self.mqtt_client = mqtt_client
        self.current_mode = "idle"
        self.action_sequences = self._initialize_action_sequences()
        self.voice_commands = self._initialize_voice_commands()
        
    def _initialize_action_sequences(self) -> Dict[str, List[Dict]]:
        """Initialize predefined action sequences"""
        return {
            "welcome_mode": [
                {"action": "led_effect", "params": {"color": (0, 0, 255), "effect": "pulse", "duration": 2}},
                {"action": "move", "params": {"left_speed": 30, "right_speed": 30, "duration": 1}},
                {"action": "speak", "params": {"text": "Hello! Welcome to our space!"}},
                {"action": "display", "params": {"content": "Welcome!", "duration": 3}},
                {"action": "led_effect", "params": {"color": (0, 255, 0), "effect": "solid", "duration": 2}},
                {"action": "move", "params": {"left_speed": -20, "right_speed": -20, "duration": 1}},
            ],
            
            "patrol_mode": [
                {"action": "led_effect", "params": {"color": (255, 255, 0), "effect": "solid"}},
                {"action": "speak", "params": {"text": "Starting patrol mode"}},
                {"action": "move", "params": {"left_speed": 40, "right_speed": 40, "duration": 2}},
                {"action": "turn", "params": {"angle": 90, "direction": "right"}},
                {"action": "move", "params": {"left_speed": 40, "right_speed": 40, "duration": 2}},
                {"action": "turn", "params": {"angle": 90, "direction": "right"}},
                {"action": "move", "params": {"left_speed": 40, "right_speed": 40, "duration": 2}},
                {"action": "turn", "params": {"angle": 90, "direction": "right"}},
                {"action": "move", "params": {"left_speed": 40, "right_speed": 40, "duration": 2}},
                {"action": "turn", "params": {"angle": 90, "direction": "right"}},
            ],
            
            "info_kiosk_mode": [
                {"action": "led_effect", "params": {"color": (0, 255, 255), "effect": "solid"}},
                {"action": "speak", "params": {"text": "Info kiosk mode activated"}},
                {"action": "display", "params": {"content": "Information Display", "duration": 10}},
                {"action": "speak", "params": {"text": "Current temperature is 25 degrees Celsius"}},
                {"action": "display", "params": {"content": "Weather: Sunny, 25°C", "duration": 5}},
            ],
            
            "party_mode": [
                {"action": "led_effect", "params": {"color": (255, 0, 255), "effect": "rainbow", "duration": 10}},
                {"action": "speak", "params": {"text": "Party mode! Let's dance!"}},
                {"action": "move", "params": {"left_speed": 20, "right_speed": -20, "duration": 1}},
                {"action": "move", "params": {"left_speed": -20, "right_speed": 20, "duration": 1}},
                {"action": "move", "params": {"left_speed": 20, "right_speed": -20, "duration": 1}},
                {"action": "move", "params": {"left_speed": -20, "right_speed": 20, "duration": 1}},
                {"action": "speak", "params": {"text": "That was fun!"}},
            ],
            
            "emergency_stop": [
                {"action": "led_effect", "params": {"color": (255, 0, 0), "effect": "blink", "duration": 5}},
                {"action": "speak", "params": {"text": "Emergency stop activated"}},
                {"action": "move", "params": {"left_speed": 0, "right_speed": 0}},
            ]
        }
    
    def _initialize_voice_commands(self) -> Dict[str, str]:
        """Initialize voice command mappings"""
        return {
            "welcome": "welcome_mode",
            "hello": "welcome_mode",
            "patrol": "patrol_mode",
            "start patrol": "patrol_mode",
            "info": "info_kiosk_mode",
            "information": "info_kiosk_mode",
            "party": "party_mode",
            "dance": "party_mode",
            "stop": "emergency_stop",
            "emergency": "emergency_stop",
            "halt": "emergency_stop"
        }
    
    async def execute_action(self, action_name: str, params: Dict[str, Any] = None):
        """Execute a specific action or action sequence"""
        if action_name in self.action_sequences:
            await self._execute_sequence(action_name, params or {})
        else:
            logger.warning(f"Unknown action: {action_name}")
    
    async def _execute_sequence(self, sequence_name: str, params: Dict[str, Any]):
        """Execute an action sequence"""
        if sequence_name not in self.action_sequences:
            logger.error(f"Unknown sequence: {sequence_name}")
            return
        
        self.current_mode = sequence_name
        logger.info(f"Executing sequence: {sequence_name}")
        
        sequence = self.action_sequences[sequence_name]
        
        for step in sequence:
            try:
                await self._execute_action_step(step, params)
            except Exception as e:
                logger.error(f"Error executing step {step}: {e}")
                break
        
        self.current_mode = "idle"
        logger.info(f"Sequence {sequence_name} completed")
    
    async def _execute_action_step(self, step: Dict[str, Any], global_params: Dict[str, Any]):
        """Execute a single action step"""
        action = step.get("action")
        params = {**global_params, **step.get("params", {})}
        
        logger.debug(f"Executing action: {action} with params: {params}")
        
        if action == "move":
            await self._action_move(params)
        elif action == "turn":
            await self._action_turn(params)
        elif action == "led_effect":
            await self._action_led_effect(params)
        elif action == "speak":
            await self._action_speak(params)
        elif action == "display":
            await self._action_display(params)
        elif action == "wait":
            await self._action_wait(params)
        else:
            logger.warning(f"Unknown action step: {action}")
    
    async def _action_move(self, params: Dict[str, Any]):
        """Move robot forward/backward"""
        left_speed = params.get("left_speed", 0)
        right_speed = params.get("right_speed", 0)
        duration = params.get("duration", 1.0)
        
        self.mqtt_client.publish_motor_control(left_speed, right_speed)
        await asyncio.sleep(duration)
        self.mqtt_client.publish_motor_control(0, 0)  # Stop
    
    async def _action_turn(self, params: Dict[str, Any]):
        """Turn robot left or right"""
        angle = params.get("angle", 90)
        direction = params.get("direction", "right")
        duration = angle / 90.0 * 1.0  # Approximate turn time
        
        if direction == "right":
            left_speed, right_speed = 30, -30
        else:
            left_speed, right_speed = -30, 30
        
        self.mqtt_client.publish_motor_control(left_speed, right_speed)
        await asyncio.sleep(duration)
        self.mqtt_client.publish_motor_control(0, 0)  # Stop
    
    async def _action_led_effect(self, params: Dict[str, Any]):
        """Control LED effects"""
        color = tuple(params.get("color", (255, 255, 255)))
        brightness = params.get("brightness", 100)
        effect = params.get("effect", "solid")
        duration = params.get("duration", 1.0)
        
        self.mqtt_client.publish_led_control(color, brightness, effect)
        
        if duration > 0:
            await asyncio.sleep(duration)
    
    async def _action_speak(self, params: Dict[str, Any]):
        """Text-to-speech action"""
        text = params.get("text", "")
        if text:
            # Publish to MQTT for ESP32 to handle TTS or play audio file
            self.mqtt_client.publish("robot/audio/speak", json.dumps({"text": text}))
            logger.info(f"Speaking: {text}")
    
    async def _action_display(self, params: Dict[str, Any]):
        """Display content on robot screen"""
        content = params.get("content", "")
        duration = params.get("duration", 5.0)
        
        if content:
            self.mqtt_client.publish("robot/display/content", json.dumps({
                "content": content,
                "duration": duration
            }))
            logger.info(f"Displaying: {content}")
    
    async def _action_wait(self, params: Dict[str, Any]):
        """Wait for specified duration"""
        duration = params.get("duration", 1.0)
        await asyncio.sleep(duration)
    
    def execute_voice_command(self, voice_text: str):
        """Execute voice command"""
        voice_text = voice_text.lower().strip()
        
        # Find matching voice command
        for command, action in self.voice_commands.items():
            if command in voice_text:
                logger.info(f"Voice command matched: '{command}' -> {action}")
                asyncio.create_task(self.execute_action(action))
                return True
        
        logger.warning(f"No matching voice command for: {voice_text}")
        return False
    
    def get_available_actions(self) -> List[str]:
        """Get list of available actions"""
        return list(self.action_sequences.keys())
    
    def get_voice_commands(self) -> Dict[str, str]:
        """Get available voice commands"""
        return self.voice_commands.copy()
    
    def create_custom_sequence(self, name: str, sequence: List[Dict[str, Any]]):
        """Create a custom action sequence"""
        self.action_sequences[name] = sequence
        logger.info(f"Created custom sequence: {name}")
    
    def get_current_mode(self) -> str:
        """Get current action mode"""
        return self.current_mode



