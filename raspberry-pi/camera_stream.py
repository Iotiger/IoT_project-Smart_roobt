"""
Camera streaming module for Smart Service Companion Robot
Handles camera capture, processing, and streaming
"""

import cv2
import logging
import threading
import time
from typing import Generator, Optional

logger = logging.getLogger(__name__)

class CameraStream:
    def __init__(self, camera_index: int = 0, resolution: tuple = (640, 480), fps: int = 30):
        self.camera_index = camera_index
        self.resolution = resolution
        self.fps = fps
        self.cap: Optional[cv2.VideoCapture] = None
        self.frame = None
        self.lock = threading.Lock()
        self.running = False
        self.stream_thread = None
        
    def start(self):
        """Start camera capture in background thread"""
        if self.running:
            return
        
        self.cap = cv2.VideoCapture(self.camera_index)
        if not self.cap.isOpened():
            logger.error(f"Failed to open camera {self.camera_index}")
            return
        
        # Set camera properties
        self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, self.resolution[0])
        self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, self.resolution[1])
        self.cap.set(cv2.CAP_PROP_FPS, self.fps)
        
        self.running = True
        self.stream_thread = threading.Thread(target=self._capture_loop, daemon=True)
        self.stream_thread.start()
        
        logger.info(f"Camera started: {self.resolution[0]}x{self.resolution[1]} @ {self.fps}fps")
    
    def stop(self):
        """Stop camera capture"""
        self.running = False
        if self.stream_thread:
            self.stream_thread.join(timeout=1.0)
        
        if self.cap:
            self.cap.release()
            self.cap = None
        
        logger.info("Camera stopped")
    
    def _capture_loop(self):
        """Background thread for camera capture"""
        while self.running:
            try:
                ret, frame = self.cap.read()
                if ret:
                    # Process frame (add timestamp, overlay info, etc.)
                    processed_frame = self._process_frame(frame)
                    
                    with self.lock:
                        self.frame = processed_frame
                else:
                    logger.warning("Failed to read frame from camera")
                    time.sleep(0.1)
                    
            except Exception as e:
                logger.error(f"Camera capture error: {e}")
                time.sleep(0.1)
    
    def _process_frame(self, frame):
        """Process camera frame with overlays and effects"""
        # Add timestamp
        timestamp = time.strftime("%Y-%m-%d %H:%M:%S")
        cv2.putText(frame, timestamp, (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
        
        # Add robot status overlay
        status_text = "Smart Robot - Active"
        cv2.putText(frame, status_text, (10, frame.shape[0] - 20), 
                   cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)
        
        return frame
    
    def get_frame(self) -> Optional[bytes]:
        """Get current frame as JPEG bytes"""
        with self.lock:
            if self.frame is not None:
                _, buffer = cv2.imencode('.jpg', self.frame, [cv2.IMWRITE_JPEG_QUALITY, 80])
                return buffer.tobytes()
        return None
    
    def get_frame_generator(self) -> Generator[bytes, None, None]:
        """Generator for streaming frames"""
        while self.running:
            frame_bytes = self.get_frame()
            if frame_bytes:
                yield (b'--frame\r\n'
                       b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')
            time.sleep(1.0 / self.fps)
    
    def is_running(self) -> bool:
        """Check if camera is running"""
        return self.running and self.cap is not None and self.cap.isOpened()
    
    def get_camera_info(self) -> dict:
        """Get camera information"""
        if not self.cap:
            return {}
        
        return {
            'width': int(self.cap.get(cv2.CAP_PROP_FRAME_WIDTH)),
            'height': int(self.cap.get(cv2.CAP_PROP_FRAME_HEIGHT)),
            'fps': self.cap.get(cv2.CAP_PROP_FPS),
            'is_opened': self.cap.isOpened(),
            'running': self.running
        }




