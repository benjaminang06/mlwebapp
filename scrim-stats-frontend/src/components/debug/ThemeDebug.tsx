import React, { useState } from 'react';
import { useTheme, Box, Typography, IconButton, Drawer, Paper, Divider } from '@mui/material';
import BugReportIcon from '@mui/icons-material/BugReport';
import CloseIcon from '@mui/icons-material/Close';

/**
 * A debugging component that displays the current theme configuration
 * Only intended for development use
 */
const ThemeDebug: React.FC = () => {
  const theme = useTheme();
  const [open, setOpen] = useState(false);

  const toggleDrawer = () => {
    setOpen(!open);
    console.log("Current theme:", theme);
  };

  const ColorSwatch = ({ color, label }: { color: string, label: string }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
      <Box 
        sx={{ 
          width: 24, 
          height: 24, 
          backgroundColor: color,
          borderRadius: '4px',
          border: '1px solid rgba(0,0,0,0.1)',
          mr: 1 
        }} 
      />
      <Typography variant="body2">{label}: {color}</Typography>
    </Box>
  );

  return (
    <>
      <IconButton 
        onClick={toggleDrawer}
        sx={{ 
          position: 'fixed', 
          bottom: 16, 
          right: 16, 
          backgroundColor: 'rgba(0,0,0,0.6)',
          color: 'white',
          '&:hover': {
            backgroundColor: 'rgba(0,0,0,0.8)',
          }
        }}
      >
        <BugReportIcon />
      </IconButton>

      <Drawer
        anchor="right"
        open={open}
        onClose={toggleDrawer}
      >
        <Paper sx={{ width: 320, p: 2, height: '100%', overflowY: 'auto' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">Theme Debug</Typography>
            <IconButton onClick={toggleDrawer} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
          
          <Divider sx={{ mb: 2 }} />
          
          <Typography variant="subtitle1" gutterBottom>Primary Colors</Typography>
          <ColorSwatch color={theme.palette.primary.main} label="Primary" />
          <ColorSwatch color={theme.palette.primary.light} label="Light" />
          <ColorSwatch color={theme.palette.primary.dark} label="Dark" />
          
          <Typography variant="subtitle1" gutterBottom sx={{ mt: 2 }}>Secondary Colors</Typography>
          <ColorSwatch color={theme.palette.secondary.main} label="Secondary" />
          <ColorSwatch color={theme.palette.secondary.light} label="Light" />
          <ColorSwatch color={theme.palette.secondary.dark} label="Dark" />
          
          <Typography variant="subtitle1" gutterBottom sx={{ mt: 2 }}>Backgrounds</Typography>
          <ColorSwatch color={theme.palette.background.default} label="Default" />
          <ColorSwatch color={theme.palette.background.paper} label="Paper" />
          
          <Typography variant="subtitle1" gutterBottom sx={{ mt: 2 }}>Status Colors</Typography>
          <ColorSwatch color={theme.palette.success.main} label="Success" />
          <ColorSwatch color={theme.palette.error.main} label="Error" />
          <ColorSwatch color={theme.palette.warning.main} label="Warning" />
          <ColorSwatch color={theme.palette.info.main} label="Info" />
          
          <Divider sx={{ my: 2 }} />
          
          <Typography variant="subtitle1" gutterBottom>Typography</Typography>
          <Typography variant="body2">
            Body Font: {theme.typography.fontFamily}
          </Typography>
          <Typography variant="body2">
            Heading Font: {(theme.typography.h1 as any).fontFamily}
          </Typography>
        </Paper>
      </Drawer>
    </>
  );
};

export default ThemeDebug; 