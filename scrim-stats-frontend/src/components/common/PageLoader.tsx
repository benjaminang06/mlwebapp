import React from 'react';
import { Box, Typography, CircularProgress, useTheme } from '@mui/material';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import { keyframes } from '@mui/system';

// Define a pulse animation
const pulse = keyframes`
  0% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(0, 230, 204, 0.5);
  }
  
  70% {
    transform: scale(1);
    box-shadow: 0 0 0 10px rgba(0, 230, 204, 0);
  }
  
  100% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(0, 230, 204, 0);
  }
`;

// Define a rotate animation for the icon
const rotate = keyframes`
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
`;

// Define a glow animation
const glow = keyframes`
  0% {
    box-shadow: 0 0 5px 2px rgba(0, 230, 204, 0.3);
  }
  50% {
    box-shadow: 0 0 20px 2px rgba(0, 230, 204, 0.6);
  }
  100% {
    box-shadow: 0 0 5px 2px rgba(0, 230, 204, 0.3);
  }
`;

interface PageLoaderProps {
  message?: string;
  fullPage?: boolean;
  size?: 'small' | 'medium' | 'large';
}

const PageLoader: React.FC<PageLoaderProps> = ({ 
  message = 'Loading...', 
  fullPage = true,
  size = 'medium'
}) => {
  const theme = useTheme();
  
  // Size mappings for the loader
  const sizeMappings = {
    small: {
      iconSize: 30,
      circleSize: 36,
      fontSize: 14,
      padding: 2
    },
    medium: {
      iconSize: 50,
      circleSize: 60, 
      fontSize: 16,
      padding: 3
    },
    large: {
      iconSize: 70,
      circleSize: 80,
      fontSize: 18,
      padding: 4
    }
  };
  
  const { iconSize, circleSize, fontSize, padding } = sizeMappings[size];
  
  return (
    <Box 
      sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center',
        minHeight: fullPage ? 'calc(100vh - 64px)' : '100%', // Adjust for AppBar
        width: '100%',
        p: padding
      }}
    >
      <Box 
        sx={{ 
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 2
        }}
      >
        <Box
          sx={{
            width: circleSize,
            height: circleSize,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'rgba(0, 230, 204, 0.1)',
            animation: `${pulse} 2s infinite`,
            position: 'relative',
            color: theme.palette.secondary.main,
            '&::after': {
              content: '""',
              position: 'absolute',
              width: circleSize + 20,
              height: circleSize + 20,
              borderRadius: '50%',
              border: `2px solid ${theme.palette.secondary.main}`,
              opacity: 0.3,
              animation: `${glow} 3s infinite`
            }
          }}
        >
          <SportsEsportsIcon 
            sx={{ 
              fontSize: iconSize,
              animation: `${rotate} 4s linear infinite`
            }} 
          />
        </Box>
        <CircularProgress 
          size={circleSize + 15}
          thickness={1.5}
          sx={{ 
            position: 'absolute',
            color: theme.palette.secondary.main,
          }} 
        />
      </Box>
      {message && (
        <Typography 
          variant="body1" 
          sx={{ 
            fontSize, 
            fontFamily: theme.typography.h6.fontFamily,
            color: theme.palette.text.secondary,
            position: 'relative',
            '&::after': {
              content: '""',
              position: 'absolute',
              width: '100%',
              height: 2,
              bottom: -4,
              left: 0,
              background: `linear-gradient(90deg, transparent, ${theme.palette.secondary.main}, transparent)`,
            }
          }}
        >
          {message}
        </Typography>
      )}
    </Box>
  );
};

export default PageLoader; 