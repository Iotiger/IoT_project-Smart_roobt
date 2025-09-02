# API Documentation

## Overview
The Smart Service Companion Robot provides a REST API for controlling the robot and managing media files.

## Base URL
```
http://raspberry-pi-ip:5000/api
```

## Authentication
Currently, no authentication is required. In production, implement proper authentication.

## Endpoints

### Robot Control

#### GET /status
Get current robot status.

**Response:**
```json
{
  "status": "online",
  "camera": true,
  "mqtt": true,
  "actions": ["welcome_mode", "patrol_mode", "party_mode", "info_kiosk_mode"]
}
```

#### POST /control
Send control commands to the robot.

**Request Body:**
```json
{
  "command": "move|action|led|emergency_stop",
  "params": {
    "left_speed": 50,
    "right_speed": 50,
    "action_name": "welcome_mode",
    "color": [255, 0, 0],
    "brightness": 100,
    "effect": "solid"
  }
}
```

**Response:**
```json
{
  "status": "success"
}
```

### Media Management

#### GET /media/list
Get list of all media files.

**Response:**
```json
{
  "videos": {
    "welcome_video.mp4": {
      "filename": "welcome_video.mp4",
      "file_type": "video",
      "file_size": 1024000,
      "upload_time": "2023-12-01T12:00:00Z"
    }
  },
  "audio": {},
  "images": {}
}
```

#### POST /media/upload
Upload a media file.

**Request:** Multipart form data
- `file`: The media file
- `type`: File type (video|audio|image)

**Response:**
```json
{
  "status": "success",
  "filename": "uploaded_file.mp4"
}
```

#### POST /media/delete
Delete a media file.

**Request Body:**
```json
{
  "filename": "file_to_delete.mp4",
  "type": "video"
}
```

**Response:**
```json
{
  "status": "success"
}
```

### Actions

#### GET /actions
Get available actions and voice commands.

**Response:**
```json
{
  "actions": ["welcome_mode", "patrol_mode", "party_mode", "info_kiosk_mode"],
  "voice_commands": {
    "welcome": "welcome_mode",
    "patrol": "patrol_mode",
    "party": "party_mode",
    "info": "info_kiosk_mode"
  }
}
```

## WebSocket Events

### Connection
Connect to: `ws://raspberry-pi-ip:5000/socket.io/`

### Events

#### Client → Server

**control_command**
```json
{
  "command": "move",
  "params": {
    "left_speed": 50,
    "right_speed": 50
  }
}
```

**get_status**
No parameters required.

#### Server → Client

**status_update**
```json
{
  "battery_level": 85,
  "is_moving": false,
  "current_mode": "idle",
  "obstacle_detected": false,
  "temperature": 25.0,
  "humidity": 60.0,
  "connected_devices": 2,
  "timestamp": "2023-12-01T12:00:00Z"
}
```

**emergency_stop**
```json
{
  "battery_level": 85,
  "is_moving": false,
  "current_mode": "emergency_stop",
  "obstacle_detected": true,
  "temperature": 25.0,
  "humidity": 60.0,
  "connected_devices": 2,
  "timestamp": "2023-12-01T12:00:00Z"
}
```

**low_battery_warning**
```json
{
  "level": 15
}
```

**command_ack**
```json
{
  "status": "success"
}
```

## Error Responses

All endpoints may return error responses in the following format:

```json
{
  "status": "error",
  "message": "Error description"
}
```

## Status Codes

- `200 OK` - Request successful
- `400 Bad Request` - Invalid request data
- `404 Not Found` - Endpoint not found
- `500 Internal Server Error` - Server error

## Rate Limiting

Currently, no rate limiting is implemented. Consider implementing rate limiting for production use.

## Examples

### Move Robot Forward
```bash
curl -X POST http://raspberry-pi-ip:5000/api/control \
  -H "Content-Type: application/json" \
  -d '{
    "command": "move",
    "params": {
      "left_speed": 50,
      "right_speed": 50
    }
  }'
```

### Execute Welcome Mode
```bash
curl -X POST http://raspberry-pi-ip:5000/api/control \
  -H "Content-Type: application/json" \
  -d '{
    "command": "action",
    "params": {
      "action_name": "welcome_mode"
    }
  }'
```

### Upload Video File
```bash
curl -X POST http://raspberry-pi-ip:5000/api/media/upload \
  -F "file=@welcome_video.mp4" \
  -F "type=video"
```

### Get Robot Status
```bash
curl http://raspberry-pi-ip:5000/api/status
```




