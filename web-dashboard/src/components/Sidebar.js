import React from 'react';
import { NavLink } from 'react-router-dom';
import styled from 'styled-components';
import { 
  Home, 
  Gamepad2, 
  Video, 
  BarChart3, 
  Settings, 
  X,
  Activity,
  Camera,
  Music,
  Zap
} from 'lucide-react';

const SidebarContainer = styled.aside`
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  width: 280px;
  background: ${props => props.theme.colors.surface};
  border-right: 1px solid ${props => props.theme.colors.border};
  transform: ${props => props.isOpen ? 'translateX(0)' : 'translateX(-100%)'};
  transition: transform 0.3s ease;
  z-index: 200;
  overflow-y: auto;

  @media (min-width: 769px) {
    transform: translateX(0);
  }
`;

const SidebarHeader = styled.div`
  padding: ${props => props.theme.spacing.xl};
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const SidebarTitle = styled.h2`
  font-size: 1.25rem;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin: 0;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: ${props => props.theme.colors.textSecondary};
  cursor: pointer;
  padding: ${props => props.theme.spacing.sm};
  border-radius: ${props => props.theme.borderRadius.md};

  &:hover {
    color: ${props => props.theme.colors.text};
    background-color: ${props => props.theme.colors.border};
  }

  @media (min-width: 769px) {
    display: none;
  }
`;

const Nav = styled.nav`
  padding: ${props => props.theme.spacing.lg} 0;
`;

const NavSection = styled.div`
  margin-bottom: ${props => props.theme.spacing.xl};
`;

const SectionTitle = styled.h3`
  font-size: 0.75rem;
  font-weight: 600;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin: 0 0 ${props => props.theme.spacing.md} ${props => props.theme.spacing.xl};
`;

const NavItem = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.md};
  padding: ${props => props.theme.spacing.md} ${props => props.theme.spacing.xl};
  color: ${props => props.theme.colors.textSecondary};
  text-decoration: none;
  transition: all 0.2s ease;
  position: relative;

  &:hover {
    color: ${props => props.theme.colors.text};
    background-color: ${props => props.theme.colors.background};
  }

  &.active {
    color: ${props => props.theme.colors.primary};
    background-color: ${props => props.theme.colors.background};

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 3px;
      background: ${props => props.theme.colors.primary};
    }
  }
`;

const NavIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
`;

const NavText = styled.span`
  font-size: 0.875rem;
  font-weight: 500;
`;

const QuickActions = styled.div`
  padding: ${props => props.theme.spacing.lg} ${props => props.theme.spacing.xl};
  border-top: 1px solid ${props => props.theme.colors.border};
`;

const QuickActionTitle = styled.h4`
  font-size: 0.875rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0 0 ${props => props.theme.spacing.md} 0;
`;

const QuickActionButton = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
  padding: ${props => props.theme.spacing.sm} ${props => props.theme.spacing.md};
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  color: ${props => props.theme.colors.text};
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: ${props => props.theme.spacing.sm};

  &:hover {
    background: ${props => props.theme.colors.primary};
    border-color: ${props => props.theme.colors.primary};
  }

  &:last-child {
    margin-bottom: 0;
  }
`;

const EmergencyButton = styled(QuickActionButton)`
  background: ${props => props.theme.colors.error};
  border-color: ${props => props.theme.colors.error};
  color: white;

  &:hover {
    background: ${props => props.theme.colors.error};
    opacity: 0.9;
  }
`;

function Sidebar({ isOpen, onClose }) {
  const handleQuickAction = (action) => {
    // This would trigger the action via API or socket
    console.log(`Quick action: ${action}`);
  };

  return (
    <SidebarContainer isOpen={isOpen}>
      <SidebarHeader>
        <SidebarTitle>Robot Control</SidebarTitle>
        <CloseButton onClick={onClose}>
          <X size={20} />
        </CloseButton>
      </SidebarHeader>

      <Nav>
        <NavSection>
          <SectionTitle>Main</SectionTitle>
          <NavItem to="/" onClick={onClose}>
            <NavIcon>
              <Home size={20} />
            </NavIcon>
            <NavText>Dashboard</NavText>
          </NavItem>
          <NavItem to="/control" onClick={onClose}>
            <NavIcon>
              <Gamepad2 size={20} />
            </NavIcon>
            <NavText>Control</NavText>
          </NavItem>
          <NavItem to="/media" onClick={onClose}>
            <NavIcon>
              <Video size={20} />
            </NavIcon>
            <NavText>Media</NavText>
          </NavItem>
        </NavSection>

        <NavSection>
          <SectionTitle>Monitoring</SectionTitle>
          <NavItem to="/status" onClick={onClose}>
            <NavIcon>
              <BarChart3 size={20} />
            </NavIcon>
            <NavText>Status</NavText>
          </NavItem>
          <NavItem to="/camera" onClick={onClose}>
            <NavIcon>
              <Camera size={20} />
            </NavIcon>
            <NavText>Camera Feed</NavText>
          </NavItem>
        </NavSection>

        <NavSection>
          <SectionTitle>System</SectionTitle>
          <NavItem to="/settings" onClick={onClose}>
            <NavIcon>
              <Settings size={20} />
            </NavIcon>
            <NavText>Settings</NavText>
          </NavItem>
        </NavSection>
      </Nav>

      <QuickActions>
        <QuickActionTitle>Quick Actions</QuickActionTitle>
        
        <QuickActionButton onClick={() => handleQuickAction('welcome')}>
          <Zap size={16} />
          Welcome Mode
        </QuickActionButton>
        
        <QuickActionButton onClick={() => handleQuickAction('patrol')}>
          <Activity size={16} />
          Start Patrol
        </QuickActionButton>
        
        <QuickActionButton onClick={() => handleQuickAction('party')}>
          <Music size={16} />
          Party Mode
        </QuickActionButton>
        
        <EmergencyButton onClick={() => handleQuickAction('emergency')}>
          <X size={16} />
          Emergency Stop
        </EmergencyButton>
      </QuickActions>
    </SidebarContainer>
  );
}

export default Sidebar;



