import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import styled, { ThemeProvider, createGlobalStyle } from 'styled-components';
import { Toaster } from 'react-hot-toast';

// Components
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Control from './pages/Control';
import Media from './pages/Media';
import Settings from './pages/Settings';
import Status from './pages/Status';

// Services
import { SocketService } from './services/SocketService';
import { ApiService } from './services/ApiService';

// Theme
const theme = {
  colors: {
    primary: '#6366f1',
    secondary: '#8b5cf6',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    background: '#0f172a',
    surface: '#1e293b',
    text: '#f8fafc',
    textSecondary: '#94a3b8',
    border: '#334155'
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    xxl: '3rem'
  },
  borderRadius: {
    sm: '0.375rem',
    md: '0.5rem',
    lg: '0.75rem',
    xl: '1rem'
  },
  shadows: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1)'
  }
};

const GlobalStyle = createGlobalStyle`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
    background-color: ${props => props.theme.colors.background};
    color: ${props => props.theme.colors.text};
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  #root {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }

  ::-webkit-scrollbar {
    width: 8px;
  }

  ::-webkit-scrollbar-track {
    background: ${props => props.theme.colors.surface};
  }

  ::-webkit-scrollbar-thumb {
    background: ${props => props.theme.colors.border};
    border-radius: 4px;
  }

  ::-webkit-scrollbar-thumb:hover {
    background: ${props => props.theme.colors.textSecondary};
  }
`;

const AppContainer = styled.div`
  display: flex;
  min-height: 100vh;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
`;

const MainContent = styled.main`
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: 280px;
  transition: margin-left 0.3s ease;

  @media (max-width: 768px) {
    margin-left: 0;
  }
`;

const ContentArea = styled.div`
  flex: 1;
  padding: ${props => props.theme.spacing.xl};
  overflow-y: auto;
`;

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [robotStatus, setRobotStatus] = useState({
    connected: false,
    battery: 100,
    temperature: 25,
    humidity: 50,
    isMoving: false,
    currentMode: 'idle'
  });
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    // Initialize services
    SocketService.connect();
    ApiService.initialize();

    // Setup event listeners
    SocketService.on('status_update', (status) => {
      setRobotStatus(prev => ({ ...prev, ...status }));
    });

    SocketService.on('emergency_stop', (data) => {
      setNotifications(prev => [...prev, {
        id: Date.now(),
        type: 'error',
        message: 'Emergency stop activated!',
        timestamp: new Date()
      }]);
    });

    SocketService.on('low_battery_warning', (data) => {
      setNotifications(prev => [...prev, {
        id: Date.now(),
        type: 'warning',
        message: `Low battery warning: ${data.level}%`,
        timestamp: new Date()
      }]);
    });

    // Cleanup on unmount
    return () => {
      SocketService.disconnect();
    };
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const addNotification = (notification) => {
    setNotifications(prev => [...prev, {
      id: Date.now(),
      timestamp: new Date(),
      ...notification
    }]);
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <Router>
        <AppContainer>
          <Sidebar 
            isOpen={sidebarOpen} 
            onClose={() => setSidebarOpen(false)}
          />
          <MainContent>
            <Header 
              onMenuClick={toggleSidebar}
              robotStatus={robotStatus}
              notifications={notifications}
              onRemoveNotification={removeNotification}
            />
            <ContentArea>
              <Routes>
                <Route path="/" element={<Dashboard robotStatus={robotStatus} />} />
                <Route path="/control" element={<Control robotStatus={robotStatus} />} />
                <Route path="/media" element={<Media />} />
                <Route path="/status" element={<Status robotStatus={robotStatus} />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </ContentArea>
          </MainContent>
        </AppContainer>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: theme.colors.surface,
              color: theme.colors.text,
              border: `1px solid ${theme.colors.border}`
            }
          }}
        />
      </Router>
    </ThemeProvider>
  );
}

export default App;




