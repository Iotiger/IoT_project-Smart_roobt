import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.callbacks = new Map();
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000;
  }

  connect(url = 'http://localhost:5000') {
    if (this.socket) {
      this.disconnect();
    }

    this.socket = io(url, {
      transports: ['websocket', 'polling'],
      timeout: 20000,
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: this.reconnectDelay
    });

    this.setupEventListeners();
  }

  setupEventListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Connected to robot server');
      this.reconnectAttempts = 0;
      this.emit('connection_status', { connected: true });
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Disconnected from robot server:', reason);
      this.emit('connection_status', { connected: false });
    });

    this.socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      this.reconnectAttempts++;
      this.emit('connection_error', error);
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log('Reconnected after', attemptNumber, 'attempts');
      this.emit('reconnected', { attemptNumber });
    });

    this.socket.on('reconnect_error', (error) => {
      console.error('Reconnection error:', error);
      this.emit('reconnection_error', error);
    });

    this.socket.on('reconnect_failed', () => {
      console.error('Failed to reconnect after', this.maxReconnectAttempts, 'attempts');
      this.emit('reconnection_failed');
    });

    // Robot-specific events
    this.socket.on('status_update', (data) => {
      this.emit('status_update', data);
    });

    this.socket.on('emergency_stop', (data) => {
      this.emit('emergency_stop', data);
    });

    this.socket.on('low_battery_warning', (data) => {
      this.emit('low_battery_warning', data);
    });

    this.socket.on('command_ack', (data) => {
      this.emit('command_ack', data);
    });

    this.socket.on('sensor_data', (data) => {
      this.emit('sensor_data', data);
    });

    this.socket.on('action_completed', (data) => {
      this.emit('action_completed', data);
    });
  }

  on(event, callback) {
    if (!this.callbacks.has(event)) {
      this.callbacks.set(event, []);
    }
    this.callbacks.get(event).push(callback);
  }

  off(event, callback) {
    if (this.callbacks.has(event)) {
      const callbacks = this.callbacks.get(event);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  emit(event, data) {
    if (this.callbacks.has(event)) {
      this.callbacks.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Error in socket callback:', error);
        }
      });
    }
  }

  send(event, data) {
    if (this.socket && this.socket.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn('Socket not connected, cannot send:', event, data);
    }
  }

  // Robot-specific methods
  sendControlCommand(command, params = {}) {
    this.send('control_command', { command, params });
  }

  sendMotorControl(leftSpeed, rightSpeed) {
    this.sendControlCommand('move', { left_speed: leftSpeed, right_speed: rightSpeed });
  }

  sendActionCommand(actionName, params = {}) {
    this.sendControlCommand('action', { action_name: actionName, params });
  }

  sendLEDControl(color, brightness = 100, effect = 'solid') {
    this.sendControlCommand('led', { color, brightness, effect });
  }

  sendEmergencyStop() {
    this.sendControlCommand('emergency_stop');
  }

  requestStatus() {
    this.send('get_status');
  }

  isConnected() {
    return this.socket && this.socket.connected;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.callbacks.clear();
  }

  // Utility methods
  getConnectionState() {
    if (!this.socket) return 'disconnected';
    return this.socket.connected ? 'connected' : 'connecting';
  }

  getReconnectAttempts() {
    return this.reconnectAttempts;
  }
}

// Export singleton instance
export const SocketService = new SocketService();




