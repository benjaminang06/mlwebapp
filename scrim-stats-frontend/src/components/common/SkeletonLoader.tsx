import React from 'react';
import { Skeleton, Box, Card, CardContent, Grid, useTheme } from '@mui/material';

type SkeletonType = 'card' | 'table' | 'list' | 'text' | 'stats';

interface SkeletonLoaderProps {
  type: SkeletonType;
  count?: number;
  height?: number | string;
  width?: number | string;
}

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  type,
  count = 1,
  height,
  width
}) => {
  const theme = useTheme();

  const renderSkeleton = () => {
    switch (type) {
      case 'card':
        return (
          <Card sx={{ mb: 2, borderRadius: 2, overflow: 'hidden' }}>
            <CardContent sx={{ p: 0 }}>
              <Skeleton 
                variant="rectangular" 
                height={height || 180} 
                width="100%" 
                animation="wave"
                sx={{ 
                  bgcolor: 'rgba(0, 230, 204, 0.08)',
                  '&::after': {
                    background: `linear-gradient(90deg, transparent, rgba(0, 230, 204, 0.12), transparent)`,
                  }
                }}
              />
              <Box sx={{ p: 2 }}>
                <Skeleton 
                  variant="text" 
                  height={28} 
                  width="60%" 
                  animation="wave"
                  sx={{ mb: 1, bgcolor: 'rgba(0, 230, 204, 0.08)' }}
                />
                <Skeleton 
                  variant="text" 
                  height={20} 
                  width="90%" 
                  animation="wave"
                  sx={{ mb: 0.5, bgcolor: 'rgba(0, 230, 204, 0.05)' }}
                />
                <Skeleton 
                  variant="text" 
                  height={20} 
                  width="80%" 
                  animation="wave"
                  sx={{ mb: 0.5, bgcolor: 'rgba(0, 230, 204, 0.05)' }}
                />
                <Box sx={{ display: 'flex', mt: 2, justifyContent: 'space-between' }}>
                  <Skeleton 
                    variant="rectangular" 
                    height={32} 
                    width="30%" 
                    animation="wave"
                    sx={{ borderRadius: 1, bgcolor: 'rgba(0, 230, 204, 0.08)' }}
                  />
                  <Skeleton 
                    variant="circular" 
                    height={32} 
                    width={32} 
                    animation="wave"
                    sx={{ bgcolor: 'rgba(0, 230, 204, 0.08)' }}
                  />
                </Box>
              </Box>
            </CardContent>
          </Card>
        );
        
      case 'table':
        return (
          <Box sx={{ width: '100%', overflow: 'hidden', borderRadius: 1, mt: 1 }}>
            {/* Table header */}
            <Box sx={{ display: 'flex', mb: 1, p: 1, bgcolor: 'rgba(0, 230, 204, 0.05)' }}>
              {Array(5).fill(0).map((_, i) => (
                <Skeleton 
                  key={i}
                  variant="text" 
                  height={32} 
                  width={`${Math.floor(100 / 5)}%`} 
                  animation="wave"
                  sx={{ mx: 1, bgcolor: 'rgba(0, 230, 204, 0.08)' }}
                />
              ))}
            </Box>
            
            {/* Table rows */}
            {Array(count).fill(0).map((_, rowIndex) => (
              <Box 
                key={rowIndex} 
                sx={{ 
                  display: 'flex', 
                  mb: 1, 
                  p: 1,
                  bgcolor: rowIndex % 2 === 0 ? 'transparent' : 'rgba(0, 0, 0, 0.02)',
                  borderRadius: 1
                }}
              >
                {Array(5).fill(0).map((_, colIndex) => (
                  <Skeleton 
                    key={colIndex}
                    variant="text" 
                    height={24} 
                    width={`${Math.floor(100 / 5)}%`} 
                    animation="wave"
                    sx={{ 
                      mx: 1, 
                      bgcolor: 'rgba(0, 230, 204, 0.05)'
                    }}
                  />
                ))}
              </Box>
            ))}
          </Box>
        );
        
      case 'list':
        return (
          <Box sx={{ width: '100%' }}>
            {Array(count).fill(0).map((_, i) => (
              <Box 
                key={i} 
                sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  p: 1, 
                  mb: 1,
                  borderRadius: 1,
                  bgcolor: i % 2 === 0 ? 'transparent' : 'rgba(0, 0, 0, 0.02)'
                }}
              >
                <Skeleton 
                  variant="circular" 
                  height={40} 
                  width={40} 
                  animation="wave"
                  sx={{ mr: 2, bgcolor: 'rgba(0, 230, 204, 0.08)' }}
                />
                <Box sx={{ flex: 1 }}>
                  <Skeleton 
                    variant="text" 
                    height={22} 
                    width="60%" 
                    animation="wave"
                    sx={{ mb: 0.5, bgcolor: 'rgba(0, 230, 204, 0.08)' }}
                  />
                  <Skeleton 
                    variant="text" 
                    height={18} 
                    width="40%" 
                    animation="wave"
                    sx={{ bgcolor: 'rgba(0, 230, 204, 0.05)' }}
                  />
                </Box>
                <Skeleton 
                  variant="rectangular" 
                  height={32} 
                  width={80} 
                  animation="wave" 
                  sx={{ borderRadius: 1, bgcolor: 'rgba(0, 230, 204, 0.08)' }}
                />
              </Box>
            ))}
          </Box>
        );
        
      case 'stats':
        return (
          <Grid container spacing={2}>
            {Array(count).fill(0).map((_, i) => (
              <Grid item xs={12} sm={6} md={3} key={i}>
                <Card sx={{ p: 2, height: '100%' }}>
                  <Skeleton 
                    variant="text" 
                    height={24} 
                    width="40%" 
                    animation="wave"
                    sx={{ mb: 1, bgcolor: 'rgba(0, 230, 204, 0.05)' }}
                  />
                  <Skeleton 
                    variant="text" 
                    height={42} 
                    width="70%" 
                    animation="wave"
                    sx={{ mb: 1, bgcolor: 'rgba(0, 230, 204, 0.08)' }}
                  />
                  <Skeleton 
                    variant="text" 
                    height={16} 
                    width="90%" 
                    animation="wave"
                    sx={{ mb: 0.5, bgcolor: 'rgba(0, 230, 204, 0.05)' }}
                  />
                </Card>
              </Grid>
            ))}
          </Grid>
        );
        
      case 'text':
      default:
        return (
          <Box sx={{ width: width || '100%' }}>
            {Array(count).fill(0).map((_, i) => (
              <Skeleton 
                key={i}
                variant="text" 
                height={height || 24} 
                width={i % 3 === 0 ? '100%' : i % 3 === 1 ? '80%' : '60%'} 
                animation="wave"
                sx={{ 
                  mb: 1, 
                  bgcolor: 'rgba(0, 230, 204, 0.05)'
                }}
              />
            ))}
          </Box>
        );
    }
  };

  // For multiple items
  if (count > 1 && type !== 'text' && type !== 'stats') {
    return (
      <Box sx={{ width: '100%' }}>
        {Array(count).fill(0).map((_, i) => (
          <Box key={i}>
            {renderSkeleton()}
          </Box>
        ))}
      </Box>
    );
  }

  return renderSkeleton();
};

export default SkeletonLoader; 