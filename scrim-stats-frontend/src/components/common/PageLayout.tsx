import React, { ReactNode } from 'react';
import { Container, Box, Paper, Typography, useTheme } from '@mui/material';
import { Breadcrumbs } from './index';

interface PageLayoutProps {
  children: ReactNode;
  title?: string;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | false;
  extraBreadcrumb?: {
    label: string;
    link?: string;
  };
  noPadding?: boolean;
  variant?: 'default' | 'elevated';
}

const PageLayout: React.FC<PageLayoutProps> = ({
  children,
  title,
  maxWidth = 'lg',
  extraBreadcrumb,
  noPadding = false,
  variant = 'default'
}) => {
  const theme = useTheme();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      <Breadcrumbs extraBreadcrumb={extraBreadcrumb} />
      
      <Container maxWidth={maxWidth} sx={{ mt: 3, mb: 5 }}>
        {title && (
          <Typography 
            variant="h4" 
            component="h1" 
            gutterBottom 
            sx={{ 
              mb: 3, 
              fontFamily: theme.typography.h4.fontFamily,
              fontWeight: 600,
              color: theme.palette.text.primary,
              position: 'relative',
              '&::after': {
                content: '""',
                position: 'absolute',
                bottom: -8,
                left: 0,
                width: 60,
                height: 4,
                backgroundColor: theme.palette.secondary.main,
                borderRadius: 2
              }
            }}
          >
            {title}
          </Typography>
        )}
        
        {variant === 'elevated' ? (
          <Paper 
            elevation={2} 
            sx={{ 
              p: noPadding ? 0 : 3,
              borderRadius: '8px',
              overflow: 'hidden',
              // Subtle glow effect on the card borders
              boxShadow: `0 4px 20px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(${theme.palette.primary.main}, 0.05)`
            }}
          >
            {children}
          </Paper>
        ) : (
          <Box sx={{ p: noPadding ? 0 : 1 }}>
            {children}
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default PageLayout; 