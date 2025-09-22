import React, { useState } from 'react';
import styled from 'styled-components';
import { 
  Play, 
  Square, 
  RotateCcw, 
  RotateCw,
  MoveUp,
  MoveDown,
  MoveLeft,
  MoveRight,
  Zap,
  Activity,
  Music,
  Info,
  Palette,
  Volume2
} from 'lucide-react';

const ControlContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${props => props.theme.spacing.lg};
  height: 100%;

  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
  }
`;

const ControlPanel = styled.div`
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

const ButtonGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: ${props => props.theme.spacing.md};
  margin-bottom: ${props => props.theme.spacing.lg};
`;

const ControlButton = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
  padding: ${props => props.theme.spacing.lg};
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  color: ${props => props.theme.colors.text};
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.primary};
    border-color: ${props => props.theme.colors.primary};
    transform: translateY(-2px);
  }

  &:active {
    transform: translateY(0);
  }

  ${props => props.active && `
    background: ${props.theme.colors.primary};
    border-color: ${props.theme.colors.primary};
    color: white;
  `}

  ${props => props.emergency && `
    background: ${props.theme.colors.error};
    border-color: ${props.theme.colme.colors.error};
    color: white;

    &:hover {
      background: ${props.theme.colors.error};
      opacity: 0.9;
    }
  `}
`;

const ButtonIcon = styled.div`
  font-size: 1.5rem;
`;

const ButtonLabel = styled.div`
  font-size: 0.875rem;
  font-weight: 600;
  text-align: center;
`;

const ActionGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: ${props => props.theme.spacing.md};
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.md};
  padding: ${props => props.theme.spacing.lg};
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  color: ${props => props.theme.colors.text};
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.primary};
    border-color: ${props => props.theme.colors.primary};
  }
`;

const ActionIcon = styled.div`
  font-size: 1.25rem;
`;

const ActionText = styled.div`
  font-size: 1rem;
  font-weight: 600;
`;

const LEDControl = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${props => props.theme.spacing.md};
`;

const ColorPicker = styled.input`
  width: 100%;
  height: 50px;
  border: none;
  border-radius: ${props => props.theme.borderRadius.md};
  cursor: pointer;
`;

const SliderContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${props => props.theme.spacing.sm};
`;

const SliderLabel = styled.label`
  font-size: 0.875rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;

const Slider = styled.input`
  width: 100%;
  height: 6px;
  border-radius: 3px;
  background: ${props => props.theme.colors.background};
  outline: none;
  cursor: pointer;

  &::-webkit-slider-thumb {
    appearance: none;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: ${props => props.theme.colors.primary};
    cursor: pointer;
  }
`;

const EffectGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: ${props => props.theme.spacing.sm};
`;

const EffectButton = styled.button`
  padding: ${props => props.theme.spacing.sm} ${props => props.theme.spacing.md};
  background: ${props => props.active ? props.theme.colors.primary : props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  color: ${props => props.theme.colors.text};
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.875rem;

  &:hover {
    background: ${props => props.theme.colors.primary};
    border-color: ${props => props.theme.colors.primary};
  }
`;

function Control({ robotStatus }) {
  const [selectedColor, setSelectedColor] = useState('#ffffff');
  const [brightness, setBrightness] = useState(100);
  const [selectedEffect, setSelectedEffect] = useState('solid');
  const [isMoving, setIsMoving] = useState(false);

  const handleMovement = (direction) => {
    console.log(`Movement: ${direction}`);
    setIsMoving(true);
    
    // Stop movement after 1 second
    setTimeout(() => {
      setIsMoving(false);
    }, 1000);
  };

  const handleAction = (action) => {
    console.log(`Action: ${action}`);
  };

  const handleLEDChange = () => {
    const rgb = hexToRgb(selectedColor);
    console.log(`LED: Color=${rgb}, Brightness=${brightness}, Effect=${selectedEffect}`);
  };

  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 255, g: 255, b: 255 };
  };

  const effects = ['solid', 'pulse', 'blink', 'rainbow'];

  return (
    <ControlContainer>
      <ControlPanel>
        <PanelTitle>Movement Control</PanelTitle>
        
        <ButtonGrid>
          <div></div>
          <ControlButton 
            active={isMoving}
            onClick={() => handleMovement('forward')}
          >
            <ButtonIcon><MoveUp size={24} /></ButtonIcon>
            <ButtonLabel>Forward</ButtonLabel>
          </ControlButton>
          <div></div>

          <ControlButton 
            active={isMoving}
            onClick={() => handleMovement('left')}
          >
            <ButtonIcon><MoveLeft size={24} /></ButtonIcon>
            <ButtonLabel>Left</ButtonLabel>
          </ControlButton>
          
          <ControlButton 
            emergency
            onClick={() => handleMovement('stop')}
          >
            <ButtonIcon><Square size={24} /></ButtonIcon>
            <ButtonLabel>Stop</ButtonLabel>
          </ControlButton>
          
          <ControlButton 
            active={isMoving}
            onClick={() => handleMovement('right')}
          >
            <ButtonIcon><MoveRight size={24} /></ButtonIcon>
            <ButtonLabel>Right</ButtonLabel>
          </ControlButton>

          <div></div>
          <ControlButton 
            active={isMoving}
            onClick={() => handleMovement('backward')}
          >
            <ButtonIcon><MoveDown size={24} /></ButtonIcon>
            <ButtonLabel>Backward</ButtonLabel>
          </ControlButton>
          <div></div>
        </ButtonGrid>

        <ButtonGrid>
          <ControlButton onClick={() => handleMovement('turn_left')}>
            <ButtonIcon><RotateCcw size={24} /></ButtonIcon>
            <ButtonLabel>Turn Left</ButtonLabel>
          </ControlButton>
          
          <ControlButton onClick={() => handleMovement('turn_right')}>
            <ButtonIcon><RotateCw size={24} /></ButtonIcon>
            <ButtonLabel>Turn Right</ButtonLabel>
          </ControlButton>
        </ButtonGrid>
      </ControlPanel>

      <ControlPanel>
        <PanelTitle>Action Modes</PanelTitle>
        
        <ActionGrid>
          <ActionButton onClick={() => handleAction('welcome')}>
            <ActionIcon><Zap size={20} /></ActionIcon>
            <ActionText>Welcome Mode</ActionText>
          </ActionButton>

          <ActionButton onClick={() => handleAction('patrol')}>
            <ActionIcon><Activity size={20} /></ActionIcon>
            <ActionText>Patrol Mode</ActionText>
          </ActionButton>

          <ActionButton onClick={() => handleAction('party')}>
            <ActionIcon><Music size={20} /></ActionIcon>
            <ActionText>Party Mode</ActionText>
          </ActionButton>

          <ActionButton onClick={() => handleAction('info')}>
            <ActionIcon><Info size={20} /></ActionIcon>
            <ActionText>Info Kiosk</ActionText>
          </ActionButton>
        </ActionGrid>
      </ControlPanel>

      <ControlPanel>
        <PanelTitle>LED Control</PanelTitle>
        
        <LEDControl>
          <ColorPicker
            type="color"
            value={selectedColor}
            onChange={(e) => setSelectedColor(e.target.value)}
          />
          
          <SliderContainer>
            <SliderLabel>Brightness: {brightness}%</SliderLabel>
            <Slider
              type="range"
              min="0"
              max="100"
              value={brightness}
              onChange={(e) => setBrightness(e.target.value)}
            />
          </SliderContainer>

          <SliderContainer>
            <SliderLabel>Effect</SliderLabel>
            <EffectGrid>
              {effects.map(effect => (
                <EffectButton
                  key={effect}
                  active={selectedEffect === effect}
                  onClick={() => setSelectedEffect(effect)}
                >
                  {effect.charAt(0).toUpperCase() + effect.slice(1)}
                </EffectButton>
              ))}
            </EffectGrid>
          </SliderContainer>

          <ActionButton onClick={handleLEDChange}>
            <ActionIcon><Palette size={20} /></ActionIcon>
            <ActionText>Apply LED Settings</ActionText>
          </ActionButton>
        </LEDControl>
      </ControlPanel>

      <ControlPanel>
        <PanelTitle>Audio Control</PanelTitle>
        
        <ActionGrid>
          <ActionButton onClick={() => handleAction('speak')}>
            <ActionIcon><Volume2 size={20} /></ActionIcon>
            <ActionText>Text to Speech</ActionText>
          </ActionButton>

          <ActionButton onClick={() => handleAction('play_music')}>
            <ActionIcon><Music size={20} /></ActionIcon>
            <ActionText>Play Music</ActionText>
          </ActionButton>
        </ActionGrid>
      </ControlPanel>
    </ControlContainer>
  );
}

export default Control;




