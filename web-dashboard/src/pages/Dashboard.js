import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { 
  Play, 
  Square, 
  Camera, 
  Battery, 
  Thermometer, 
  Droplets,
  Activity,
  Zap,
  Music,
  Info
} from 'lucide-react';

const DashboardContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: auto auto 1fr;
  gap: ${props => props.theme.spacing.lg};
  height: 100%;

  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
  }
`;

const StatusCard = styled.div`
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: ${props => props.theme.spacing.lg};
  box-shadow: ${props => props.theme.shadows.md};
`;

const StatusGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: ${props => props.theme.spacing.md};
`;

const StatusItem = styled.div`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.md};
  padding: ${props => props.theme.spacing.md};
  background: ${props => props.theme.colors.background};
  border-radius: ${props => props.theme.borderRadius.md};
  border: 1px solid ${props => props.theme.colors.border};
`;

const StatusIcon = styled.div`
  color: ${props => {
    if (props.type === 'battery') return props.level > 20 ? props.theme.colors.success : props.theme.colors.warning;
    if (props.type === 'connection') return props.connected ? props.theme.colors.success : props.theme.colors.error;
    return props.theme.colors.primary;
  }};
`;

const StatusValue = styled.div`
  font-size: 1.5rem;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
`;

const StatusLabel = styled.div`
  font-size: 0.875rem;
  color: ${props => props.theme.colors.textSecondary};
`;

const CameraFeed = styled.div`
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: ${props => props.theme.spacing.lg};
  box-shadow: ${props => props.theme.shadows.md};
  grid-column: 1 / -1;
`;

const CameraContainer = styled.div`
  position: relative;
  width: 100%;
  height: 300px;
  background: ${props => props.theme.colors.background};
  border-radius: ${props => props.theme.borderRadius.md};
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const CameraImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const CameraPlaceholder = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${props => props.theme.spacing.md};
  color: ${props => props.theme.colors.textSecondary};
`;

const QuickActions = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: ${props => props.theme.spacing.md};
`;

const ActionButton = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
  padding: ${props => props.theme.spacing.lg};
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  color: ${props => props.theme.colors.text};
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: ${props => props.theme.shadows.sm};

  &:hover {
    background: ${props => props.theme.colors.primary};
    border-color: ${props => props.theme.colors.primary};
    transform: translateY(-2px);
    box-shadow: ${props => props.theme.shadows.lg};
  }

  &:active {
    transform: translateY(0);
  }

  ${props => props.emergency && `
    background: ${props.theme.colors.error};
    border-color: ${props.theme.colors.error};
    color: white;

    &:hover {
      background: ${props.theme.colors.error};
      opacity: 0.9;
    }
  `}
`;

const ActionIcon = styled.div`
  font-size: 2rem;
`;

const ActionLabel = styled.div`
  font-size: 0.875rem;
  font-weight: 600;
  text-align: center;
`;

const ControlPanel = styled.div`
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: ${props => props.theme.spacing.lg};
  box-shadow: ${props => props.theme.shadows.md};
`;

const ControlTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin: 0 0 ${props => props.theme.spacing.lg} 0;
`;

const JoystickContainer = styled.div`
  display: flex;
  justify-content: center;
  margin: ${props => props.theme.spacing.lg} 0;
`;

const Joystick = styled.div`
  width: 200px;
  height: 200px;
  background: ${props => props.theme.colors.background};
  border: 2px solid ${props => props.theme.colors.border};
  border-radius: 50%;
  position: relative;
  cursor: pointer;
`;

const JoystickKnob = styled.div`
  width: 40px;
  height: 40px;
  background: ${props => props.theme.colors.primary};
  border-radius: 50%;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  transition: all 0.1s ease;
`;

function Dashboard({ robotStatus }) {
  const [cameraUrl, setCameraUrl] = useState('');
  const [joystickPosition, setJoystickPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    // Set camera feed URL
    setCameraUrl('http://localhost:5000/video_feed');
  }, []);

  const handleQuickAction = (action) => {
    console.log(`Quick action: ${action}`);
    // This would trigger the action via API or socket
  };

  const handleJoystickMove = (event) => {
    // Simple joystick implementation
    const rect = event.currentTarget.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const x = (event.clientX - rect.left - centerX) / centerX;
    const y = (event.clientY - rect.top - centerY) / centerY;
    
    setJoystickPosition({ x, y });
    
    // Convert to motor speeds
    const leftSpeed = Math.round((y + x) * 100);
    const rightSpeed = Math.round((y - x) * 100);
    
    console.log(`Joystick: L=${leftSpeed}, R=${rightSpeed}`);
  };

  return (
    <DashboardContainer>
      <StatusCard>
        <StatusGrid>
          <StatusItem>
            <StatusIcon type="connection" connected={robotStatus.connected}>
              <Activity size={24} />
            </StatusIcon>
            <div>
              <StatusValue>{robotStatus.connected ? 'Online' : 'Offline'}</StatusValue>
              <StatusLabel>Connection</StatusLabel>
            </div>
          </StatusItem>

          <StatusItem>
            <StatusIcon type="battery" level={robotStatus.battery}>
              <Battery size={24} />
            </StatusIcon>
            <div>
              <StatusValue>{robotStatus.battery}%</StatusValue>
              <StatusLabel>Battery</StatusLabel>
            </div>
          </StatusItem>

          <StatusItem>
            <StatusIcon>
              <Thermometer size={24} />
            </StatusIcon>
            <div>
              <StatusValue>{robotStatus.temperature}°C</StatusValue>
              <StatusLabel>Temperature</StatusLabel>
            </div>
          </StatusItem>

          <StatusItem>
            <StatusIcon>
              <Droplets size={24} />
            </StatusIcon>
            <div>
              <StatusValue>{robotStatus.humidity}%</StatusValue>
              <StatusLabel>Humidity</StatusLabel>
            </div>
          </StatusItem>
        </StatusGrid>
      </StatusCard>

      <ControlPanel>
        <ControlTitle>Manual Control</ControlTitle>
        <JoystickContainer>
          <Joystick onMouseMove={handleJoystickMove}>
            <JoystickKnob 
              style={{
                transform: `translate(calc(-50% + ${joystickPosition.x * 80}px), calc(-50% + ${joystickPosition.y * 80}px))`
              }}
            />
          </Joystick>
        </JoystickContainer>
      </ControlPanel>

      <CameraFeed>
        <ControlTitle>Live Camera Feed</ControlTitle>
        <CameraContainer>
          {cameraUrl ? (
            <CameraImage src={cameraUrl} alt="Robot Camera Feed" />
          ) : (
            <CameraPlaceholder>
              <Camera size={48} />
              <div>Camera not available</div>
            </CameraPlaceholder>
          )}
        </CameraContainer>
      </CameraFeed>

      <StatusCard>
        <ControlTitle>Quick Actions</ControlTitle>
        <QuickActions>
          <ActionButton onClick={() => handleQuickAction('welcome')}>
            <ActionIcon>
              <Zap size={32} />
            </ActionIcon>
            <ActionLabel>Welcome Mode</ActionLabel>
          </ActionButton>

          <ActionButton onClick={() => handleQuickAction('patrol')}>
            <ActionIcon>
              <Activity size={32} />
            </ActionIcon>
            <ActionLabel>Start Patrol</ActionLabel>
          </ActionButton>

          <ActionButton onClick={() => handleQuickAction('party')}>
            <ActionIcon>
              <Music size={32} />
            </ActionIcon>
            <ActionLabel>Party Mode</ActionLabel>
          </ActionButton>

          <ActionButton onClick={() => handleQuickAction('info')}>
            <ActionIcon>
              <Info size={32} />
            </ActionIcon>
            <ActionLabel>Info Kiosk</ActionLabel>
          </ActionButton>

          <ActionButton emergency onClick={() => handleQuickAction('emergency')}>
            <ActionIcon>
              <Square size={32} />
            </ActionIcon>
            <ActionLabel>Emergency Stop</ActionLabel>
          </ActionButton>
        </QuickActions>
      </StatusCard>
    </DashboardContainer>
  );
}

export default Dashboard;



