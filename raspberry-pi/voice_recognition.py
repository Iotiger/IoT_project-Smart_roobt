"""
Voice recognition module for Smart Service Companion Robot
Handles speech-to-text and voice command processing
"""

import logging
import threading
import time
from typing import Optional, Callable, List

logger = logging.getLogger(__name__)

class VoiceRecognition:
    def __init__(self, enabled: bool = True):
        self.enabled = enabled
        self.is_listening = False
        self.callbacks: List[Callable[[str], None]] = []
        
        # Try to import speech recognition libraries
        try:
            import speech_recognition as sr
            import pyttsx3
            self.sr = sr
            self.tts_engine = pyttsx3.init()
            self.recognizer = sr.Recognizer()
            self.microphone = sr.Microphone()
            
            # Configure TTS
            self.tts_engine.setProperty('rate', 150)
            self.tts_engine.setProperty('volume', 0.8)
            
            logger.info("Voice recognition libraries loaded successfully")
        except ImportError as e:
            logger.warning(f"Voice recognition libraries not available: {e}")
            self.enabled = False
            self.sr = None
            self.tts_engine = None
            self.recognizer = None
            self.microphone = None
    
    def add_callback(self, callback: Callable[[str], None]):
        """Add callback for voice commands"""
        self.callbacks.append(callback)
    
    def remove_callback(self, callback: Callable[[str], None]):
        """Remove callback for voice commands"""
        if callback in self.callbacks:
            self.callbacks.remove(callback)
    
    def listen_for_command(self, timeout: float = 1.0) -> Optional[str]:
        """Listen for voice command with timeout"""
        if not self.enabled or not self.recognizer or not self.microphone:
            return None
        
        try:
            with self.microphone as source:
                # Adjust for ambient noise
                self.recognizer.adjust_for_ambient_noise(source, duration=0.5)
                
                # Listen for audio
                audio = self.recognizer.listen(source, timeout=timeout, phrase_time_limit=3)
                
                # Recognize speech
                text = self.recognizer.recognize_google(audio).lower()
                
                logger.info(f"Voice input: {text}")
                
                # Notify callbacks
                for callback in self.callbacks:
                    try:
                        callback(text)
                    except Exception as e:
                        logger.error(f"Error in voice callback: {e}")
                
                return text
                
        except self.sr.WaitTimeoutError:
            # No speech detected within timeout
            return None
        except self.sr.UnknownValueError:
            # Speech was unintelligible
            logger.debug("Could not understand speech")
            return None
        except self.sr.RequestError as e:
            # API was unreachable or unresponsive
            logger.error(f"Speech recognition error: {e}")
            return None
        except Exception as e:
            logger.error(f"Unexpected error in voice recognition: {e}")
            return None
    
    def speak(self, text: str):
        """Convert text to speech"""
        if not self.enabled or not self.tts_engine:
            logger.warning("TTS not available")
            return
        
        try:
            self.tts_engine.say(text)
            self.tts_engine.runAndWait()
            logger.info(f"Spoke: {text}")
        except Exception as e:
            logger.error(f"TTS error: {e}")
    
    def start_continuous_listening(self, callback: Callable[[str], None] = None):
        """Start continuous voice listening in background thread"""
        if callback:
            self.add_callback(callback)
        
        if self.is_listening:
            logger.warning("Already listening")
            return
        
        def listen_loop():
            self.is_listening = True
            logger.info("Started continuous voice listening")
            
            while self.is_listening:
                try:
                    command = self.listen_for_command(timeout=0.5)
                    if command and callback:
                        callback(command)
                except Exception as e:
                    logger.error(f"Error in continuous listening: {e}")
                
                time.sleep(0.1)  # Small delay to prevent excessive CPU usage
            
            logger.info("Stopped continuous voice listening")
        
        self.listen_thread = threading.Thread(target=listen_loop, daemon=True)
        self.listen_thread.start()
    
    def stop_continuous_listening(self):
        """Stop continuous voice listening"""
        self.is_listening = False
        if hasattr(self, 'listen_thread'):
            self.listen_thread.join(timeout=1.0)
    
    def is_available(self) -> bool:
        """Check if voice recognition is available"""
        return self.enabled and self.recognizer is not None
    
    def get_microphone_info(self) -> dict:
        """Get information about available microphones"""
        if not self.sr:
            return {}
        
        try:
            mic_list = self.sr.Microphone.list_microphone_names()
            return {
                'available': True,
                'microphones': mic_list,
                'default_index': 0
            }
        except Exception as e:
            logger.error(f"Error getting microphone info: {e}")
            return {'available': False, 'error': str(e)}
    
    def test_microphone(self) -> bool:
        """Test if microphone is working"""
        if not self.enabled or not self.recognizer or not self.microphone:
            return False
        
        try:
            with self.microphone as source:
                self.recognizer.adjust_for_ambient_noise(source, duration=1)
            return True
        except Exception as e:
            logger.error(f"Microphone test failed: {e}")
            return False




