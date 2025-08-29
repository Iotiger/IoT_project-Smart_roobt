import axios from 'axios';

class ApiService {
  constructor() {
    this.baseURL = 'http://localhost:5000/api';
    this.client = null;
  }

  initialize() {
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        console.log('API Request:', config.method?.toUpperCase(), config.url);
        return config;
      },
      (error) => {
        console.error('API Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => {
        console.log('API Response:', response.status, response.config.url);
        return response;
      },
      (error) => {
        console.error('API Response Error:', error.response?.status, error.message);
        return Promise.reject(error);
      }
    );
  }

  // Robot control methods
  async getStatus() {
    try {
      const response = await this.client.get('/status');
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get robot status: ${error.message}`);
    }
  }

  async controlRobot(command, params = {}) {
    try {
      const response = await this.client.post('/control', {
        command,
        params
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to control robot: ${error.message}`);
    }
  }

  async moveRobot(leftSpeed, rightSpeed) {
    return this.controlRobot('move', {
      left_speed: leftSpeed,
      right_speed: rightSpeed
    });
  }

  async executeAction(actionName, params = {}) {
    return this.controlRobot('action', {
      action_name: actionName,
      params
    });
  }

  async controlLEDs(color, brightness = 100, effect = 'solid') {
    return this.controlRobot('led', {
      color,
      brightness,
      effect
    });
  }

  async emergencyStop() {
    return this.controlRobot('emergency_stop');
  }

  // Media management methods
  async getMediaList() {
    try {
      const response = await this.client.get('/media/list');
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get media list: ${error.message}`);
    }
  }

  async uploadMedia(file, type = 'video') {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', type);

      const response = await this.client.post('/media/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to upload media: ${error.message}`);
    }
  }

  async deleteMedia(filename, type) {
    try {
      const response = await this.client.post('/media/delete', {
        filename,
        type
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to delete media: ${error.message}`);
    }
  }

  // Actions and sequences
  async getActions() {
    try {
      const response = await this.client.get('/actions');
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get actions: ${error.message}`);
    }
  }

  // Camera methods
  getCameraFeedURL() {
    return `${this.baseURL.replace('/api', '')}/video_feed`;
  }

  // Utility methods
  async testConnection() {
    try {
      await this.getStatus();
      return true;
    } catch (error) {
      return false;
    }
  }

  setBaseURL(url) {
    this.baseURL = url;
    if (this.client) {
      this.client.defaults.baseURL = url;
    }
  }

  getBaseURL() {
    return this.baseURL;
  }
}

// Export singleton instance
export const ApiService = new ApiService();



