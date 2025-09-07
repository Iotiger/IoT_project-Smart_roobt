"""
Media manager for Smart Service Companion Robot
Handles video, audio, and image file management
"""

import os
import json
import logging
from pathlib import Path
from typing import List, Dict, Any, Optional
from werkzeug.utils import secure_filename

logger = logging.getLogger(__name__)

class MediaManager:
    def __init__(self, media_dir: str = "media"):
        self.media_dir = Path(media_dir)
        self.media_dir.mkdir(exist_ok=True)
        
        # Create subdirectories
        self.video_dir = self.media_dir / "videos"
        self.audio_dir = self.media_dir / "audio"
        self.image_dir = self.media_dir / "images"
        
        for subdir in [self.video_dir, self.audio_dir, self.image_dir]:
            subdir.mkdir(exist_ok=True)
        
        # Allowed file extensions
        self.allowed_extensions = {
            'video': ['.mp4', '.avi', '.mov', '.mkv', '.webm'],
            'audio': ['.mp3', '.wav', '.ogg', '.m4a', '.aac'],
            'image': ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp']
        }
        
        # Media metadata file
        self.metadata_file = self.media_dir / "metadata.json"
        self.metadata = self._load_metadata()
    
    def _load_metadata(self) -> Dict[str, Any]:
        """Load media metadata from file"""
        if self.metadata_file.exists():
            try:
                with open(self.metadata_file, 'r') as f:
                    return json.load(f)
            except Exception as e:
                logger.error(f"Error loading metadata: {e}")
        
        return {
            'videos': {},
            'audio': {},
            'images': {},
            'playlists': {},
            'sequences': {}
        }
    
    def _save_metadata(self):
        """Save media metadata to file"""
        try:
            with open(self.metadata_file, 'w') as f:
                json.dump(self.metadata, f, indent=2)
        except Exception as e:
            logger.error(f"Error saving metadata: {e}")
    
    def _get_file_type(self, filename: str) -> Optional[str]:
        """Determine file type based on extension"""
        ext = Path(filename).suffix.lower()
        
        for file_type, extensions in self.allowed_extensions.items():
            if ext in extensions:
                return file_type
        
        return None
    
    def _is_allowed_file(self, filename: str, file_type: str) -> bool:
        """Check if file extension is allowed for given type"""
        ext = Path(filename).suffix.lower()
        return ext in self.allowed_extensions.get(file_type, [])
    
    def save_uploaded_file(self, file, file_type: str) -> str:
        """Save uploaded file and return filename"""
        if not file or not file.filename:
            raise ValueError("No file provided")
        
        filename = secure_filename(file.filename)
        
        if not self._is_allowed_file(filename, file_type):
            raise ValueError(f"File type not allowed for {file_type}")
        
        # Get appropriate directory
        if file_type == 'video':
            target_dir = self.video_dir
        elif file_type == 'audio':
            target_dir = self.audio_dir
        elif file_type == 'image':
            target_dir = self.image_dir
        else:
            raise ValueError(f"Unknown file type: {file_type}")
        
        # Ensure unique filename
        file_path = target_dir / filename
        counter = 1
        while file_path.exists():
            name, ext = os.path.splitext(filename)
            filename = f"{name}_{counter}{ext}"
            file_path = target_dir / filename
            counter += 1
        
        # Save file
        file.save(str(file_path))
        
        # Update metadata
        file_info = {
            'filename': filename,
            'original_name': file.filename,
            'file_type': file_type,
            'file_size': file_path.stat().st_size,
            'upload_time': str(file_path.stat().st_mtime)
        }
        
        self.metadata[file_type + 's'][filename] = file_info
        self._save_metadata()
        
        logger.info(f"Saved {file_type} file: {filename}")
        return filename
    
    def list_media(self, file_type: str = None) -> Dict[str, Any]:
        """List all media files or filter by type"""
        if file_type:
            return self.metadata.get(file_type + 's', {})
        return self.metadata
    
    def get_media_info(self, filename: str, file_type: str) -> Optional[Dict[str, Any]]:
        """Get information about a specific media file"""
        return self.metadata.get(file_type + 's', {}).get(filename)
    
    def delete_media(self, filename: str, file_type: str) -> bool:
        """Delete a media file and its metadata"""
        try:
            # Get file path
            if file_type == 'video':
                file_path = self.video_dir / filename
            elif file_type == 'audio':
                file_path = self.audio_dir / filename
            elif file_type == 'image':
                file_path = self.image_dir / filename
            else:
                return False
            
            # Delete file
            if file_path.exists():
                file_path.unlink()
            
            # Remove from metadata
            if filename in self.metadata.get(file_type + 's', {}):
                del self.metadata[file_type + 's'][filename]
                self._save_metadata()
            
            logger.info(f"Deleted {file_type} file: {filename}")
            return True
            
        except Exception as e:
            logger.error(f"Error deleting file {filename}: {e}")
            return False
    
    def create_playlist(self, name: str, media_items: List[Dict[str, str]]) -> bool:
        """Create a media playlist"""
        try:
            playlist = {
                'name': name,
                'items': media_items,
                'created_time': str(time.time())
            }
            
            self.metadata['playlists'][name] = playlist
            self._save_metadata()
            
            logger.info(f"Created playlist: {name}")
            return True
            
        except Exception as e:
            logger.error(f"Error creating playlist {name}: {e}")
            return False
    
    def get_playlist(self, name: str) -> Optional[Dict[str, Any]]:
        """Get playlist by name"""
        return self.metadata.get('playlists', {}).get(name)
    
    def list_playlists(self) -> Dict[str, Any]:
        """List all playlists"""
        return self.metadata.get('playlists', {})
    
    def create_sequence(self, name: str, sequence: List[Dict[str, Any]]) -> bool:
        """Create a custom action sequence with media"""
        try:
            sequence_info = {
                'name': name,
                'sequence': sequence,
                'created_time': str(time.time())
            }
            
            self.metadata['sequences'][name] = sequence_info
            self._save_metadata()
            
            logger.info(f"Created sequence: {name}")
            return True
            
        except Exception as e:
            logger.error(f"Error creating sequence {name}: {e}")
            return False
    
    def get_sequence(self, name: str) -> Optional[Dict[str, Any]]:
        """Get sequence by name"""
        return self.metadata.get('sequences', {}).get(name)
    
    def list_sequences(self) -> Dict[str, Any]:
        """List all sequences"""
        return self.metadata.get('sequences', {})
    
    def get_media_path(self, filename: str, file_type: str) -> Optional[Path]:
        """Get full path to media file"""
        if file_type == 'video':
            file_path = self.video_dir / filename
        elif file_type == 'audio':
            file_path = self.audio_dir / filename
        elif file_type == 'image':
            file_path = self.image_dir / filename
        else:
            return None
        
        return file_path if file_path.exists() else None
    
    def get_storage_info(self) -> Dict[str, Any]:
        """Get storage information"""
        total_size = 0
        file_counts = {'videos': 0, 'audio': 0, 'images': 0}
        
        for file_type in ['videos', 'audio', 'images']:
            for filename, info in self.metadata.get(file_type, {}).items():
                total_size += info.get('file_size', 0)
                file_counts[file_type] += 1
        
        return {
            'total_size_bytes': total_size,
            'total_size_mb': round(total_size / (1024 * 1024), 2),
            'file_counts': file_counts,
            'total_files': sum(file_counts.values())
        }




