import React from 'react';
import MatchUploadForm from '../components/match/MatchUploadForm';
import { Container, Typography, Box, Paper, useTheme, alpha } from '@mui/material';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import { PageLayout } from '../components/common';

const MatchUploadPage: React.FC = () => {
  const theme = useTheme();
  
  return (
    <PageLayout 
      title="Upload Match Results"
      maxWidth="xl"
      variant="elevated"
    >
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column',
        gap: 2
      }}>
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 2,
          mb: 2
        }}>
          <SportsEsportsIcon sx={{ 
            fontSize: 32, 
            color: theme.palette.secondary.main 
          }} />
          <Typography 
            variant="h6" 
            sx={{ 
              color: alpha(theme.palette.text.primary, 0.8),
              fontWeight: 400
            }}
          >
            Record match data, player stats, and draft information for your team or other teams
          </Typography>
        </Box>
        <MatchUploadForm />
      </Box>
    </PageLayout>
  );
};

export default MatchUploadPage; 