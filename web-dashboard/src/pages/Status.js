import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { 
  Battery, 
  Thermometer, 
  Droplets, 
  Activity,
  Wifi,
  Cpu,
  HardDrive,
  MemoryStick
} from 'lucide-react';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const StatusContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${props => props.theme.spacing.lg};
  height: 100%;

  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
  }
`;

const StatusPanel = styled.div`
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

const MetricGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: ${props => props.theme.spacing.md};
  margin-bottom: ${props => props.theme.spacing.lg};
`;

const MetricCard = styled.div`
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  padding: ${props => props.theme.spacing.lg};
  text-align: center;
`;

const MetricIcon = styled.div`
  color: ${props => {
    if (props.type === 'battery') return props.value > 20 ? props.theme.colors.success : props.theme.colors.warning;
    if (props.type === 'temperature') return props.value > 30 ? props.theme.colors.warning : props.theme.colors.success;
    if (props.type === 'humidity') return props.value > 70 ? props.theme.colors.warning : props.theme.colors.success;
    return props.theme.colors.primary;
  }};
  margin-bottom: ${props => props.theme.spacing.sm};
`;

const MetricValue = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: ${props => props.theme.spacing.xs};
`;

const MetricLabel = styled.div`
  font-size: 0.875rem;
  color: ${props => props.theme.colors.textSecondary};
`;

const MetricUnit = styled.div`
  font-size: 0.75rem;
  color: ${props => props.theme.colors.textSecondary};
  margin-top: ${props => props.theme.spacing.xs};
`;

const ChartContainer = styled.div`
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  padding: ${props => props.theme.spacing.lg};
  margin-bottom: ${props => props.theme.spacing.lg};
`;

const ChartTitle = styled.h4`
  font-size: 1rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0 0 ${props => props.theme.spacing.md} 0;
`;

const SystemInfo = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${props => props.theme.spacing.md};
`;

const InfoItem = styled.div`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.md};
  padding: ${props => props.theme.spacing.md};
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
`;

const InfoIcon = styled.div`
  color: ${props => props.theme.colors.primary};
`;

const InfoContent = styled.div`
  flex: 1;
`;

const InfoLabel = styled.div`
  font-size: 0.875rem;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: ${props => props.theme.spacing.xs};
`;

const InfoValue = styled.div`
  font-size: 1rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;

const LogContainer = styled.div`
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  padding: ${props => props.theme.spacing.md};
  max-height: 300px;
  overflow-y: auto;
  font-family: 'Courier New', monospace;
  font-size: 0.875rem;
`;

const LogEntry = styled.div`
  margin-bottom: ${props => props.theme.spacing.xs};
  color: ${props => {
    if (props.level === 'error') return props.theme.colors.error;
    if (props.level === 'warning') return props.theme.colors.warning;
    if (props.level === 'info') return props.theme.colors.success;
    return props.theme.colors.textSecondary;
  }};
`;

const LogTime = styled.span`
  color: ${props => props.theme.colors.textSecondary};
  margin-right: ${props => props.theme.spacing.sm};
`;

function Status({ robotStatus }) {
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: [
      {
        label: 'Battery %',
        data: [],
        borderColor: '#10b981',
        backgroundColor: '#10b98120',
        tension: 0.1
      },
      {
        label: 'Temperature °C',
        data: [],
        borderColor: '#f59e0b',
        backgroundColor: '#f59e0b20',
        tension: 0.1
      },
      {
        label: 'Humidity %',
        data: [],
        borderColor: '#6366f1',
        backgroundColor: '#6366f120',
        tension: 0.1
      }
    ]
  });

  const [systemLogs, setSystemLogs] = useState([
    { time: '12:00:00', level: 'info', message: 'Robot system started' },
    { time: '12:00:05', level: 'info', message: 'MQTT connection established' },
    { time: '12:00:10', level: 'info', message: 'Camera stream started' },
    { time: '12:00:15', level: 'warning', message: 'Battery level below 30%' },
    { time: '12:00:20', level: 'info', message: 'Patrol mode activated' },
    { time: '12:00:25', level: 'error', message: 'Obstacle detected - emergency stop' },
    { time: '12:00:30', level: 'info', message: 'Emergency stop cleared' }
  ]);

  useEffect(() => {
    // Update chart data when robot status changes
    const now = new Date().toLocaleTimeString();
    setChartData(prev => ({
      labels: [...prev.labels.slice(-19), now],
      datasets: prev.datasets.map((dataset, index) => ({
        ...dataset,
        data: [...dataset.data.slice(-19), 
          index === 0 ? robotStatus.battery :
          index === 1 ? robotStatus.temperature :
          robotStatus.humidity
        ]
      }))
    }));
  }, [robotStatus]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#f8fafc'
        }
      }
    },
    scales: {
      x: {
        ticks: {
          color: '#94a3b8'
        },
        grid: {
          color: '#334155'
        }
      },
      y: {
        ticks: {
          color: '#94a3b8'
        },
        grid: {
          color: '#334155'
        }
      }
    }
  };

  return (
    <StatusContainer>
      <StatusPanel>
        <PanelTitle>System Metrics</PanelTitle>
        
        <MetricGrid>
          <MetricCard>
            <MetricIcon type="battery" value={robotStatus.battery}>
              <Battery size={32} />
            </MetricIcon>
            <MetricValue>{robotStatus.battery}%</MetricValue>
            <MetricLabel>Battery Level</MetricLabel>
            <MetricUnit>LiPo 12V</MetricUnit>
          </MetricCard>

          <MetricCard>
            <MetricIcon type="temperature" value={robotStatus.temperature}>
              <Thermometer size={32} />
            </MetricIcon>
            <MetricValue>{robotStatus.temperature}°C</MetricValue>
            <MetricLabel>Temperature</MetricLabel>
            <MetricUnit>Ambient</MetricUnit>
          </MetricCard>

          <MetricCard>
            <MetricIcon type="humidity" value={robotStatus.humidity}>
              <Droplets size={32} />
            </MetricIcon>
            <MetricValue>{robotStatus.humidity}%</MetricValue>
            <MetricLabel>Humidity</MetricLabel>
            <MetricUnit>Relative</MetricUnit>
          </MetricCard>

          <MetricCard>
            <MetricIcon>
              <Activity size={32} />
            </MetricIcon>
            <MetricValue>{robotStatus.isMoving ? 'Moving' : 'Idle'}</MetricValue>
            <MetricLabel>Status</MetricLabel>
            <MetricUnit>{robotStatus.currentMode}</MetricUnit>
          </MetricCard>
        </MetricGrid>

        <ChartContainer>
          <ChartTitle>Sensor Data Over Time</ChartTitle>
          <div style={{ height: '200px' }}>
            <Line data={chartData} options={chartOptions} />
          </div>
        </ChartContainer>
      </StatusPanel>

      <StatusPanel>
        <PanelTitle>System Information</PanelTitle>
        
        <SystemInfo>
          <InfoItem>
            <InfoIcon>
              <Wifi size={20} />
            </InfoIcon>
            <InfoContent>
              <InfoLabel>WiFi Connection</InfoLabel>
              <InfoValue>{robotStatus.connected ? 'Connected' : 'Disconnected'}</InfoValue>
            </InfoContent>
          </InfoItem>

          <InfoItem>
            <InfoIcon>
              <Cpu size={20} />
            </InfoIcon>
            <InfoContent>
              <InfoLabel>CPU Usage</InfoLabel>
              <InfoValue>45%</InfoValue>
            </InfoContent>
          </InfoItem>

          <InfoItem>
            <InfoIcon>
              <MemoryStick size={20} />
            </InfoIcon>
            <InfoContent>
              <InfoLabel>Memory Usage</InfoLabel>
              <InfoValue>2.1GB / 4GB</InfoValue>
            </InfoContent>
          </InfoItem>

          <InfoItem>
            <InfoIcon>
              <HardDrive size={20} />
            </InfoIcon>
            <InfoContent>
              <InfoLabel>Storage</InfoLabel>
              <InfoValue>15GB / 64GB</InfoValue>
            </InfoContent>
          </InfoItem>
        </SystemInfo>

        <ChartContainer>
          <ChartTitle>System Logs</ChartTitle>
          <LogContainer>
            {systemLogs.map((log, index) => (
              <LogEntry key={index} level={log.level}>
                <LogTime>[{log.time}]</LogTime>
                <span>[{log.level.toUpperCase()}]</span> {log.message}
              </LogEntry>
            ))}
          </LogContainer>
        </ChartContainer>
      </StatusPanel>
    </StatusContainer>
  );
}

export default Status;




