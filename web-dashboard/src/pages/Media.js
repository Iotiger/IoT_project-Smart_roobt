import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useDropzone } from 'react-dropzone';
import { 
  Upload, 
  Video, 
  Music, 
  Image, 
  Play, 
  Pause, 
  Trash2, 
  Download,
  Plus,
  Folder,
  FileText
} from 'lucide-react';

const MediaContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: ${props => props.theme.spacing.lg};
  height: 100%;

  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
  }
`;

const MediaPanel = styled.div`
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

const UploadArea = styled.div`
  border: 2px dashed ${props => props.isDragActive ? props.theme.colors.primary : props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: ${props => props.theme.spacing.xl};
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;
  background: ${props => props.isDragActive ? props.theme.colors.background : 'transparent'};

  &:hover {
    border-color: ${props => props.theme.colors.primary};
    background: ${props => props.theme.colors.background};
  }
`;

const UploadIcon = styled.div`
  font-size: 3rem;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: ${props => props.theme.spacing.md};
`;

const UploadText = styled.div`
  font-size: 1rem;
  color: ${props => props.theme.colors.text};
  margin-bottom: ${props => props.theme.spacing.sm};
`;

const UploadSubtext = styled.div`
  font-size: 0.875rem;
  color: ${props => props.theme.colors.textSecondary};
`;

const MediaTypeTabs = styled.div`
  display: flex;
  gap: ${props => props.theme.spacing.sm};
  margin-bottom: ${props => props.theme.spacing.lg};
`;

const TabButton = styled.button`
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

const MediaList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${props => props.theme.spacing.md};
  max-height: 400px;
  overflow-y: auto;
`;

const MediaItem = styled.div`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.md};
  padding: ${props => props.theme.spacing.md};
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.surface};
    border-color: ${props => props.theme.colors.primary};
  }
`;

const MediaIcon = styled.div`
  color: ${props => {
    if (props.type === 'video') return props.theme.colors.error;
    if (props.type === 'audio') return props.theme.colors.warning;
    if (props.type === 'image') return props.theme.colors.success;
    return props.theme.colors.textSecondary;
  }};
`;

const MediaInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

const MediaName = styled.div`
  font-size: 0.875rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: ${props => props.theme.spacing.xs};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const MediaDetails = styled.div`
  font-size: 0.75rem;
  color: ${props => props.theme.colors.textSecondary};
`;

const MediaActions = styled.div`
  display: flex;
  gap: ${props => props.theme.spacing.sm};
`;

const ActionButton = styled.button`
  padding: ${props => props.theme.spacing.sm};
  background: none;
  border: none;
  color: ${props => props.theme.colors.textSecondary};
  cursor: pointer;
  border-radius: ${props => props.theme.borderRadius.sm};
  transition: all 0.2s ease;

  &:hover {
    color: ${props => props.theme.colors.text};
    background: ${props => props.theme.colors.border};
  }

  ${props => props.danger && `
    &:hover {
      color: ${props.theme.colors.error};
      background: ${props.theme.colors.error}20;
    }
  `}
`;

const PlaylistSection = styled.div`
  margin-top: ${props => props.theme.spacing.lg};
`;

const PlaylistItem = styled.div`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.md};
  padding: ${props => props.theme.spacing.md};
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  margin-bottom: ${props => props.theme.spacing.sm};
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.surface};
    border-color: ${props => props.theme.colors.primary};
  }
`;

const PlaylistIcon = styled.div`
  color: ${props => props.theme.colors.primary};
`;

const PlaylistName = styled.div`
  font-size: 0.875rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;

const PlaylistCount = styled.div`
  font-size: 0.75rem;
  color: ${props => props.theme.colors.textSecondary};
  margin-left: auto;
`;

const CreateButton = styled.button`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
  padding: ${props => props.theme.spacing.md};
  background: ${props => props.theme.colors.primary};
  border: none;
  border-radius: ${props => props.theme.borderRadius.md};
  color: white;
  cursor: pointer;
  transition: all 0.2s ease;
  width: 100%;
  margin-top: ${props => props.theme.spacing.md};

  &:hover {
    background: ${props => props.theme.colors.secondary};
    transform: translateY(-1px);
  }
`;

function Media() {
  const [selectedType, setSelectedType] = useState('video');
  const [mediaFiles, setMediaFiles] = useState({
    videos: [],
    audio: [],
    images: []
  });
  const [playlists, setPlaylists] = useState([]);

  useEffect(() => {
    // Load media files and playlists
    loadMediaFiles();
    loadPlaylists();
  }, []);

  const loadMediaFiles = async () => {
    try {
      // This would call the API to load media files
      console.log('Loading media files...');
    } catch (error) {
      console.error('Error loading media files:', error);
    }
  };

  const loadPlaylists = async () => {
    try {
      // This would call the API to load playlists
      console.log('Loading playlists...');
    } catch (error) {
      console.error('Error loading playlists:', error);
    }
  };

  const onDrop = async (acceptedFiles) => {
    try {
      for (const file of acceptedFiles) {
        // Upload file to server
        console.log('Uploading file:', file.name);
        // This would call the API to upload the file
      }
    } catch (error) {
      console.error('Error uploading files:', error);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'video/*': ['.mp4', '.avi', '.mov', '.mkv'],
      'audio/*': ['.mp3', '.wav', '.ogg', '.m4a'],
      'image/*': ['.jpg', '.jpeg', '.png', '.gif', '.webp']
    }
  });

  const getFileIcon = (type) => {
    switch (type) {
      case 'video': return <Video size={20} />;
      case 'audio': return <Music size={20} />;
      case 'image': return <Image size={20} />;
      default: return <FileText size={20} />;
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handlePlay = (file) => {
    console.log('Playing:', file.name);
  };

  const handleDelete = (file) => {
    console.log('Deleting:', file.name);
  };

  const handleCreatePlaylist = () => {
    console.log('Creating new playlist');
  };

  return (
    <MediaContainer>
      <MediaPanel>
        <PanelTitle>Upload Media</PanelTitle>
        
        <UploadArea {...getRootProps()} isDragActive={isDragActive}>
          <input {...getInputProps()} />
          <UploadIcon>
            <Upload size={48} />
          </UploadIcon>
          <UploadText>
            {isDragActive ? 'Drop files here...' : 'Drag & drop files here, or click to select'}
          </UploadText>
          <UploadSubtext>
            Supports video, audio, and image files
          </UploadSubtext>
        </UploadArea>

        <MediaTypeTabs>
          <TabButton 
            active={selectedType === 'video'} 
            onClick={() => setSelectedType('video')}
          >
            Videos
          </TabButton>
          <TabButton 
            active={selectedType === 'audio'} 
            onClick={() => setSelectedType('audio')}
          >
            Audio
          </TabButton>
          <TabButton 
            active={selectedType === 'image'} 
            onClick={() => setSelectedType('image')}
          >
            Images
          </TabButton>
        </MediaTypeTabs>

        <MediaList>
          {mediaFiles[selectedType + 's'].map((file, index) => (
            <MediaItem key={index}>
              <MediaIcon type={selectedType}>
                {getFileIcon(selectedType)}
              </MediaIcon>
              <MediaInfo>
                <MediaName>{file.name}</MediaName>
                <MediaDetails>
                  {formatFileSize(file.size)} • {file.uploadTime}
                </MediaDetails>
              </MediaInfo>
              <MediaActions>
                <ActionButton onClick={() => handlePlay(file)}>
                  <Play size={16} />
                </ActionButton>
                <ActionButton onClick={() => handleDelete(file)} danger>
                  <Trash2 size={16} />
                </ActionButton>
              </MediaActions>
            </MediaItem>
          ))}
        </MediaList>
      </MediaPanel>

      <MediaPanel>
        <PanelTitle>Playlists & Sequences</PanelTitle>
        
        <PlaylistSection>
          {playlists.map((playlist, index) => (
            <PlaylistItem key={index}>
              <PlaylistIcon>
                <Folder size={20} />
              </PlaylistIcon>
              <PlaylistName>{playlist.name}</PlaylistName>
              <PlaylistCount>{playlist.itemCount} items</PlaylistCount>
            </PlaylistItem>
          ))}
        </PlaylistSection>

        <CreateButton onClick={handleCreatePlaylist}>
          <Plus size={20} />
          Create New Playlist
        </CreateButton>
      </MediaPanel>
    </MediaContainer>
  );
}

export default Media;




