import React, { useState } from 'react';
import styled from 'styled-components';
import { 
  Settings as SettingsIcon, 
  Wifi, 
  Camera, 
  Volume2, 
  Palette,
  Shield,
  Save,
  RotateCcw
} from 'lucide-react';

const SettingsContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: ${props => props.theme.spacing.lg};
  height: 100%;

  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
  }
`;

const SettingsPanel = styled.div`
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: ${props => props.theme.spacing.lg};
  box-shadow: ${props => props.theme.shadows.md};
`;

const PanelTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin: 0 0 ${props => props.theme.spacing.lg} 0;
`;

const SettingsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${props => props.theme.spacing.sm};
`;

const SettingsItem = styled.button`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.md};
  padding: ${props => props.theme.spacing.md};
  background: ${props => props.active ? props.theme.colors.primary : props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  color: ${props => props.theme.colors.text};
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;

  &:hover {
    background: ${props => props.theme.colors.primary};
    border-color: ${props => props.theme.colors.primary};
  }
`;

const SettingsIcon = styled.div`
  color: ${props => props.theme.colors.textSecondary};
`;

const SettingsLabel = styled.div`
  font-size: 0.875rem;
  font-weight: 600;
`;

const SettingsContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${props => props.theme.spacing.lg};
`;

const SettingGroup = styled.div`
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  padding: ${props => props.theme.spacing.lg};
`;

const SettingTitle = styled.h4`
  font-size: 1rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0 0 ${props => props.theme.spacing.md} 0;
`;

const SettingItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${props => props.theme.spacing.md} 0;
  border-bottom: 1px solid ${props => props.theme.colors.border};

  &:last-child {
    border-bottom: none;
  }
`;

const SettingLabel = styled.div`
  font-size: 0.875rem;
  color: ${props => props.theme.colors.text};
`;

const SettingDescription = styled.div`
  font-size: 0.75rem;
  color: ${props => props.theme.colors.textSecondary};
  margin-top: ${props => props.theme.spacing.xs};
`;

const SettingControl = styled.div`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
`;

const Toggle = styled.button`
  width: 44px;
  height: 24px;
  background: ${props => props.active ? props.theme.colors.primary : props.theme.colors.border};
  border: none;
  border-radius: 12px;
  position: relative;
  cursor: pointer;
  transition: all 0.2s ease;

  &::after {
    content: '';
    position: absolute;
    top: 2px;
    left: ${props => props.active ? '22px' : '2px'};
    width: 20px;
    height: 20px;
    background: white;
    border-radius: 50%;
    transition: all 0.2s ease;
  }
`;

const Input = styled.input`
  padding: ${props => props.theme.spacing.sm} ${props => props.theme.spacing.md};
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  color: ${props => props.theme.colors.text};
  font-size: 0.875rem;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;

const Select = styled.select`
  padding: ${props => props.theme.spacing.sm} ${props => props.theme.spacing.md};
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  color: ${props => props.theme.colors.text};
  font-size: 0.875rem;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;

const Button = styled.button`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
  padding: ${props => props.theme.spacing.sm} ${props => props.theme.spacing.md};
  background: ${props => props.primary ? props.theme.colors.primary : props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  color: ${props => props.theme.colors.text};
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.875rem;

  &:hover {
    background: ${props => props.primary ? props.theme.colors.secondary : props.theme.colors.primary};
    border-color: ${props => props.theme.colors.primary};
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: ${props => props.theme.spacing.sm};
  margin-top: ${props => props.theme.spacing.lg};
`;

function Settings() {
  const [activeSection, setActiveSection] = useState('network');
  const [settings, setSettings] = useState({
    network: {
      wifiSSID: 'SmartRobot_Network',
      wifiPassword: '********',
      mqttBroker: '192.168.1.100',
      mqttPort: 1883,
      autoConnect: true
    },
    camera: {
      resolution: '720p',
      framerate: 30,
      quality: 80,
      nightVision: false,
      recording: false
    },
    audio: {
      volume: 80,
      ttsEnabled: true,
      voiceCommands: true,
      microphone: true
    },
    display: {
      brightness: 100,
      theme: 'dark',
      screensaver: true,
      timeout: 300
    },
    robot: {
      maxSpeed: 100,
      turnSpeed: 50,
      obstacleDistance: 20,
      autoPatrol: false,
      emergencyStop: true
    },
    security: {
      password: '********',
      twoFactor: false,
      remoteAccess: true,
      encryption: true
    }
  });

  const settingsSections = [
    { id: 'network', label: 'Network', icon: Wifi },
    { id: 'camera', label: 'Camera', icon: Camera },
    { id: 'audio', label: 'Audio', icon: Volume2 },
    { id: 'display', label: 'Display', icon: Palette },
    { id: 'robot', label: 'Robot', icon: SettingsIcon },
    { id: 'security', label: 'Security', icon: Shield }
  ];

  const handleSettingChange = (section, key, value) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value
      }
    }));
  };

  const handleSave = () => {
    console.log('Saving settings:', settings);
    // This would save settings to the server
  };

  const handleReset = () => {
    console.log('Resetting settings to defaults');
    // This would reset settings to defaults
  };

  const renderSettingContent = () => {
    const currentSettings = settings[activeSection];

    switch (activeSection) {
      case 'network':
        return (
          <SettingGroup>
            <SettingTitle>WiFi Configuration</SettingTitle>
            <SettingItem>
              <div>
                <SettingLabel>SSID</SettingLabel>
                <SettingDescription>Network name</SettingDescription>
              </div>
              <SettingControl>
                <Input
                  value={currentSettings.wifiSSID}
                  onChange={(e) => handleSettingChange('network', 'wifiSSID', e.target.value)}
                />
              </SettingControl>
            </SettingItem>
            <SettingItem>
              <div>
                <SettingLabel>Password</SettingLabel>
                <SettingDescription>Network password</SettingDescription>
              </div>
              <SettingControl>
                <Input
                  type="password"
                  value={currentSettings.wifiPassword}
                  onChange={(e) => handleSettingChange('network', 'wifiPassword', e.target.value)}
                />
              </SettingControl>
            </SettingItem>
            <SettingItem>
              <div>
                <SettingLabel>Auto Connect</SettingLabel>
                <SettingDescription>Connect automatically on startup</SettingDescription>
              </div>
              <SettingControl>
                <Toggle
                  active={currentSettings.autoConnect}
                  onClick={() => handleSettingChange('network', 'autoConnect', !currentSettings.autoConnect)}
                />
              </SettingControl>
            </SettingItem>
          </SettingGroup>
        );

      case 'camera':
        return (
          <SettingGroup>
            <SettingTitle>Camera Settings</SettingTitle>
            <SettingItem>
              <div>
                <SettingLabel>Resolution</SettingLabel>
                <SettingDescription>Video resolution</SettingDescription>
              </div>
              <SettingControl>
                <Select
                  value={currentSettings.resolution}
                  onChange={(e) => handleSettingChange('camera', 'resolution', e.target.value)}
                >
                  <option value="480p">480p</option>
                  <option value="720p">720p</option>
                  <option value="1080p">1080p</option>
                </Select>
              </SettingControl>
            </SettingItem>
            <SettingItem>
              <div>
                <SettingLabel>Frame Rate</SettingLabel>
                <SettingDescription>Frames per second</SettingDescription>
              </div>
              <SettingControl>
                <Select
                  value={currentSettings.framerate}
                  onChange={(e) => handleSettingChange('camera', 'framerate', parseInt(e.target.value))}
                >
                  <option value={15}>15 FPS</option>
                  <option value={30}>30 FPS</option>
                  <option value={60}>60 FPS</option>
                </Select>
              </SettingControl>
            </SettingItem>
            <SettingItem>
              <div>
                <SettingLabel>Quality</SettingLabel>
                <SettingDescription>Video quality (1-100)</SettingDescription>
              </div>
              <SettingControl>
                <Input
                  type="number"
                  min="1"
                  max="100"
                  value={currentSettings.quality}
                  onChange={(e) => handleSettingChange('camera', 'quality', parseInt(e.target.value))}
                />
              </SettingControl>
            </SettingItem>
          </SettingGroup>
        );

      case 'robot':
        return (
          <SettingGroup>
            <SettingTitle>Robot Behavior</SettingTitle>
            <SettingItem>
              <div>
                <SettingLabel>Max Speed</SettingLabel>
                <SettingDescription>Maximum movement speed (1-100)</SettingDescription>
              </div>
              <SettingControl>
                <Input
                  type="number"
                  min="1"
                  max="100"
                  value={currentSettings.maxSpeed}
                  onChange={(e) => handleSettingChange('robot', 'maxSpeed', parseInt(e.target.value))}
                />
              </SettingControl>
            </SettingItem>
            <SettingItem>
              <div>
                <SettingLabel>Obstacle Distance</SettingLabel>
                <SettingDescription>Stop distance in centimeters</SettingDescription>
              </div>
              <SettingControl>
                <Input
                  type="number"
                  min="5"
                  max="100"
                  value={currentSettings.obstacleDistance}
                  onChange={(e) => handleSettingChange('robot', 'obstacleDistance', parseInt(e.target.value))}
                />
              </SettingControl>
            </SettingItem>
            <SettingItem>
              <div>
                <SettingLabel>Auto Patrol</SettingLabel>
                <SettingDescription>Start patrol mode automatically</SettingDescription>
              </div>
              <SettingControl>
                <Toggle
                  active={currentSettings.autoPatrol}
                  onClick={() => handleSettingChange('robot', 'autoPatrol', !currentSettings.autoPatrol)}
                />
              </SettingControl>
            </SettingItem>
          </SettingGroup>
        );

      default:
        return <div>Settings for {activeSection} coming soon...</div>;
    }
  };

  return (
    <SettingsContainer>
      <SettingsPanel>
        <PanelTitle>Settings</PanelTitle>
        <SettingsList>
          {settingsSections.map(section => (
            <SettingsItem
              key={section.id}
              active={activeSection === section.id}
              onClick={() => setActiveSection(section.id)}
            >
              <SettingsIcon>
                <section.icon size={20} />
              </SettingsIcon>
              <SettingsLabel>{section.label}</SettingsLabel>
            </SettingsItem>
          ))}
        </SettingsList>
      </SettingsPanel>

      <SettingsPanel>
        <SettingsContent>
          {renderSettingContent()}
          
          <ButtonGroup>
            <Button primary onClick={handleSave}>
              <Save size={16} />
              Save Settings
            </Button>
            <Button onClick={handleReset}>
              <RotateCcw size={16} />
              Reset to Defaults
            </Button>
          </ButtonGroup>
        </SettingsContent>
      </SettingsPanel>
    </SettingsContainer>
  );
}

export default Settings;



