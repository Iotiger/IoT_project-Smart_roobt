"""
Web server module for Smart Service Companion Robot
Flask application with SocketIO for real-time communication
"""

import logging
from flask import Flask, render_template, request, jsonify, Response
from flask_socketio import SocketIO, emit
from flask_cors import CORS

logger = logging.getLogger(__name__)

def create_app(mqtt_client, action_manager, media_manager, camera):
    """Create and configure Flask application"""
    app = Flask(__name__)
    app.config['SECRET_KEY'] = 'smart_robot_secret_key'
    
    # Enable CORS for cross-origin requests
    CORS(app)
    
    # Initialize SocketIO
    socketio = SocketIO(app, cors_allowed_origins="*")
    
    @app.route('/')
    def index():
        """Main dashboard page"""
        return render_template('index.html')
    
    @app.route('/api/status')
    def get_status():
        """Get robot status"""
        return jsonify({
            'status': 'online',
            'camera': camera.is_running(),
            'mqtt': mqtt_client.is_connected(),
            'actions': action_manager.get_available_actions()
        })
    
    @app.route('/api/control', methods=['POST'])
    def control_robot():
        """Control robot via API"""
        try:
            data = request.json
            command = data.get('command')
            params = data.get('params', {})
            
            if command == 'move':
                left_speed = params.get('left_speed', 0)
                right_speed = params.get('right_speed', 0)
                mqtt_client.publish_motor_control(left_speed, right_speed)
                
            elif command == 'action':
                action_name = params.get('action_name')
                action_params = params.get('params', {})
                action_manager.execute_action(action_name, action_params)
                
            elif command == 'led':
                color = tuple(params.get('color', (255, 255, 255)))
                brightness = params.get('brightness', 100)
                effect = params.get('effect', 'solid')
                mqtt_client.publish_led_control(color, brightness, effect)
                
            elif command == 'emergency_stop':
                mqtt_client.publish_emergency_stop()
            
            return jsonify({'status': 'success'})
            
        except Exception as e:
            logger.error(f"Control API error: {e}")
            return jsonify({'status': 'error', 'message': str(e)})
    
    @app.route('/api/media/upload', methods=['POST'])
    def upload_media():
        """Upload media files"""
        try:
            if 'file' not in request.files:
                return jsonify({'status': 'error', 'message': 'No file provided'})
            
            file = request.files['file']
            media_type = request.form.get('type', 'video')
            
            if file.filename == '':
                return jsonify({'status': 'error', 'message': 'No file selected'})
            
            filename = media_manager.save_uploaded_file(file, media_type)
            return jsonify({'status': 'success', 'filename': filename})
            
        except Exception as e:
            logger.error(f"Media upload error: {e}")
            return jsonify({'status': 'error', 'message': str(e)})
    
    @app.route('/api/media/list')
    def list_media():
        """List all media files"""
        return jsonify(media_manager.list_media())
    
    @app.route('/api/media/delete', methods=['POST'])
    def delete_media():
        """Delete media file"""
        try:
            data = request.json
            filename = data.get('filename')
            file_type = data.get('type')
            
            if not filename or not file_type:
                return jsonify({'status': 'error', 'message': 'Missing filename or type'})
            
            success = media_manager.delete_media(filename, file_type)
            return jsonify({'status': 'success' if success else 'error'})
            
        except Exception as e:
            logger.error(f"Media delete error: {e}")
            return jsonify({'status': 'error', 'message': str(e)})
    
    @app.route('/api/actions')
    def get_actions():
        """Get available actions"""
        return jsonify({
            'actions': action_manager.get_available_actions(),
            'voice_commands': action_manager.get_voice_commands()
        })
    
    @app.route('/video_feed')
    def video_feed():
        """Video streaming endpoint"""
        return Response(
            camera.get_frame_generator(),
            mimetype='multipart/x-mixed-replace; boundary=frame'
        )
    
    # SocketIO event handlers
    @socketio.on('connect')
    def handle_connect():
        """Handle client connection"""
        logger.info('Client connected via SocketIO')
        emit('status', {'message': 'Connected to robot'})
    
    @socketio.on('disconnect')
    def handle_disconnect():
        """Handle client disconnection"""
        logger.info('Client disconnected from SocketIO')
    
    @socketio.on('control_command')
    def handle_control_command(data):
        """Handle real-time control commands"""
        try:
            command = data.get('command')
            params = data.get('params', {})
            
            if command == 'move':
                left_speed = params.get('left_speed', 0)
                right_speed = params.get('right_speed', 0)
                mqtt_client.publish_motor_control(left_speed, right_speed)
                
            elif command == 'action':
                action_name = params.get('action_name')
                action_params = params.get('params', {})
                action_manager.execute_action(action_name, action_params)
                
            elif command == 'led':
                color = tuple(params.get('color', (255, 255, 255)))
                brightness = params.get('brightness', 100)
                effect = params.get('effect', 'solid')
                mqtt_client.publish_led_control(color, brightness, effect)
            
            emit('command_ack', {'status': 'success'})
            
        except Exception as e:
            logger.error(f"SocketIO control error: {e}")
            emit('command_ack', {'status': 'error', 'message': str(e)})
    
    @socketio.on('get_status')
    def handle_get_status():
        """Handle status request"""
        emit('status_update', {
            'camera': camera.is_running(),
            'mqtt': mqtt_client.is_connected(),
            'actions': action_manager.get_available_actions()
        })
    
    return app, socketio



