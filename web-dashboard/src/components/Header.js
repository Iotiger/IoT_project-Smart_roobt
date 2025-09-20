import React, { useState } from 'react';
import styled from 'styled-components';
import { Menu, Bell, Wifi, WifiOff, Battery, Thermometer, Droplets } from 'lucide-react';

const HeaderContainer = styled.header`
  background: ${props => props.theme.colors.surface};
  border-bottom: 1px solid ${props => props.theme.colors.border};
  padding: ${props => props.theme.spacing.md} ${props => props.theme.spacing.xl};
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: sticky;
  top: 0;
  z-index: 100;
  backdrop-filter: blur(10px);
`;

const LeftSection = styled.div`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.md};
`;

const MenuButton = styled.button`
  background: none;
  border: none;
  color: ${props => props.theme.colors.text};
  cursor: pointer;
  padding: ${props => props.theme.spacing.sm};
  border-radius: ${props => props.theme.borderRadius.md};
  transition: background-color 0.2s ease;

  &:hover {
    background-color: ${props => props.theme.colors.border};
  }

  @media (min-width: 769px) {
    display: none;
  }
`;

const Title = styled.h1`
  font-size: 1.5rem;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin: 0;
`;

const RightSection = styled.div`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.lg};
`;

const StatusIndicators = styled.div`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.md};
`;

const StatusItem = styled.div`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
  padding: ${props => props.theme.spacing.sm} ${props => props.theme.spacing.md};
  background: ${props => props.theme.colors.background};
  border-radius: ${props => props.theme.borderRadius.md};
  border: 1px solid ${props => props.theme.colors.border};
`;

const StatusIcon = styled.div`
  color: ${props => {
    if (props.type === 'connection') return props.connected ? props.theme.colors.success : props.theme.colors.error;
    if (props.type === 'battery') return props.level > 20 ? props.theme.colors.success : props.theme.colors.warning;
    return props.theme.colors.textSecondary;
  }};
`;

const StatusText = styled.span`
  font-size: 0.875rem;
  font-weight: 500;
  color: ${props => props.theme.colors.text};
`;

const NotificationButton = styled.button`
  position: relative;
  background: none;
  border: none;
  color: ${props => props.theme.colors.text};
  cursor: pointer;
  padding: ${props => props.theme.spacing.sm};
  border-radius: ${props => props.theme.borderRadius.md};
  transition: background-color 0.2s ease;

  &:hover {
    background-color: ${props => props.theme.colors.border};
  }
`;

const NotificationBadge = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  background: ${props => props.theme.colors.error};
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 600;
`;

const NotificationDropdown = styled.div`
  position: absolute;
  top: 100%;
  right: 0;
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  box-shadow: ${props => props.theme.shadows.xl};
  min-width: 300px;
  max-height: 400px;
  overflow-y: auto;
  z-index: 1000;
`;

const NotificationItem = styled.div`
  padding: ${props => props.theme.spacing.md};
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.md};

  &:last-child {
    border-bottom: none;
  }
`;

const NotificationContent = styled.div`
  flex: 1;
`;

const NotificationMessage = styled.div`
  font-size: 0.875rem;
  color: ${props => props.theme.colors.text};
  margin-bottom: ${props => props.theme.spacing.xs};
`;

const NotificationTime = styled.div`
  font-size: 0.75rem;
  color: ${props => props.theme.colors.textSecondary};
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: ${props => props.theme.colors.textSecondary};
  cursor: pointer;
  padding: ${props => props.theme.spacing.xs};
  border-radius: ${props => props.theme.borderRadius.sm};

  &:hover {
    color: ${props => props.theme.colors.text};
    background-color: ${props => props.theme.colors.border};
  }
`;

function Header({ onMenuClick, robotStatus, notifications, onRemoveNotification }) {
  const [showNotifications, setShowNotifications] = useState(false);

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  const getBatteryColor = (level) => {
    if (level > 50) return 'success';
    if (level > 20) return 'warning';
    return 'error';
  };

  return (
    <HeaderContainer>
      <LeftSection>
        <MenuButton onClick={onMenuClick}>
          <Menu size={20} />
        </MenuButton>
        <Title>Smart Robot Dashboard</Title>
      </LeftSection>

      <RightSection>
        <StatusIndicators>
          <StatusItem>
            <StatusIcon type="connection" connected={robotStatus.connected}>
              {robotStatus.connected ? <Wifi size={16} /> : <WifiOff size={16} />}
            </StatusIcon>
            <StatusText>
              {robotStatus.connected ? 'Connected' : 'Disconnected'}
            </StatusText>
          </StatusItem>

          <StatusItem>
            <StatusIcon type="battery" level={robotStatus.battery}>
              <Battery size={16} />
            </StatusIcon>
            <StatusText>{robotStatus.battery}%</StatusText>
          </StatusItem>

          <StatusItem>
            <StatusIcon>
              <Thermometer size={16} />
            </StatusIcon>
            <StatusText>{robotStatus.temperature}°C</StatusText>
          </StatusItem>

          <StatusItem>
            <StatusIcon>
              <Droplets size={16} />
            </StatusIcon>
            <StatusText>{robotStatus.humidity}%</StatusText>
          </StatusItem>
        </StatusIndicators>

        <div style={{ position: 'relative' }}>
          <NotificationButton onClick={() => setShowNotifications(!showNotifications)}>
            <Bell size={20} />
            {notifications.length > 0 && (
              <NotificationBadge>{notifications.length}</NotificationBadge>
            )}
          </NotificationButton>

          {showNotifications && (
            <NotificationDropdown>
              {notifications.length === 0 ? (
                <NotificationItem>
                  <NotificationContent>
                    <NotificationMessage>No notifications</NotificationMessage>
                  </NotificationContent>
                </NotificationItem>
              ) : (
                notifications.map(notification => (
                  <NotificationItem key={notification.id}>
                    <NotificationContent>
                      <NotificationMessage>{notification.message}</NotificationMessage>
                      <NotificationTime>{formatTime(notification.timestamp)}</NotificationTime>
                    </NotificationContent>
                    <CloseButton onClick={() => onRemoveNotification(notification.id)}>
                      ×
                    </CloseButton>
                  </NotificationItem>
                ))
              )}
            </NotificationDropdown>
          )}
        </div>
      </RightSection>
    </HeaderContainer>
  );
}

export default Header;




