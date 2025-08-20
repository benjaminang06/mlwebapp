import React from 'react';
import { 
  Box, 
  Button, 
  Container, 
  Typography, 
  Grid, 
  Card, 
  CardContent,
  useTheme,
  alpha
} from '@mui/material';
import { Link } from 'react-router-dom';
import AssessmentIcon from '@mui/icons-material/Assessment';
import GroupsIcon from '@mui/icons-material/Groups';
import TimelineIcon from '@mui/icons-material/Timeline';
import BarChartIcon from '@mui/icons-material/BarChart';

const LandingPage: React.FC = () => {
  const theme = useTheme();

  return (
    <Box sx={{ 
      bgcolor: theme.palette.background.default,
      minHeight: 'calc(100vh - 64px)',
      color: '#FFFFFF'
    }}>
      {/* Hero Section */}
      <Box
        sx={{
          position: 'relative',
          height: '500px',
          display: 'flex',
          alignItems: 'center',
          backgroundImage: 'linear-gradient(135deg, #1A2151 0%, #2a3060 100%)',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%239C92AC" fill-opacity="0.05"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
            zIndex: 0
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            bottom: 0,
            left: 0,
            width: '100%',
            height: '100px',
            background: `linear-gradient(to top, ${theme.palette.background.default}, transparent)`,
            zIndex: 1
          }
        }}
      >
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2 }}>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7}>
              <Typography
                variant="h1"
                fontWeight="bold"
                sx={{
                  fontSize: { xs: '2.5rem', md: '3.5rem' },
                  mb: 2,
                  background: `linear-gradient(135deg, #FFFFFF 0%, ${theme.palette.secondary.main} 100%)`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  textShadow: '0 0 20px rgba(0, 230, 204, 0.3)'
                }}
              >
                MLPro Manager
              </Typography>
              <Typography
                variant="h2"
                sx={{
                  fontSize: { xs: '1.25rem', md: '1.75rem' },
                  fontWeight: 400,
                  mb: 4,
                  color: alpha('#FFFFFF', 0.9)
                }}
              >
                Track your matches. Analyze performance. Dominate the competition.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  component={Link}
                  to="/register"
                  variant="contained"
                  color="secondary"
                  size="large"
                  sx={{
                    px: 4,
                    py: 1.5,
                    boxShadow: `0 0 20px ${alpha(theme.palette.secondary.main, 0.5)}`,
                    fontWeight: 600
                  }}
                >
                  Get Started
                </Button>
                <Button
                  component={Link}
                  to="/login"
                  variant="outlined"
                  color="secondary"
                  size="large"
                  sx={{
                    px: 4,
                    py: 1.5,
                    borderWidth: 2,
                    '&:hover': {
                      borderWidth: 2
                    },
                    fontWeight: 600
                  }}
                >
                  Login
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={5} sx={{ display: { xs: 'none', md: 'block' } }}>
              <Box
                sx={{
                  position: 'relative',
                  height: '300px',
                  width: '100%',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  boxShadow: `0 10px 30px ${alpha(theme.palette.common.black, 0.3)}`,
                  background: `linear-gradient(45deg, ${theme.palette.primary.dark} 0%, ${theme.palette.background.default} 100%)`,
                  border: `1px solid ${alpha(theme.palette.secondary.main, 0.3)}`,
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'url("https://images.unsplash.com/photo-1542751371-adc38448a05e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80") center/cover no-repeat',
                    opacity: 0.6,
                    zIndex: 0
                  }
                }}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 1,
                    p: 3,
                    textAlign: 'center'
                  }}
                >
                  <Typography
                    variant="h3"
                    fontWeight="bold"
                    sx={{
                      mb: 2,
                      color: '#FFFFFF',
                      textShadow: '0 2px 4px rgba(0,0,0,0.5)'
                    }}
                  >
                    Elevate Your Team's Performance
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography
          variant="h2"
          align="center"
          sx={{
            mb: 6,
            color: '#FFFFFF',
            fontWeight: 600
          }}
        >
          Key Features
        </Typography>
        <Grid container spacing={4}>
          {[
            {
              title: 'Match Tracking',
              description: 'Record and analyze every detail of your practice matches and official games.',
              icon: <AssessmentIcon sx={{ fontSize: 40, color: theme.palette.secondary.main }} />
            },
            {
              title: 'Team Management',
              description: 'Manage roster changes, track player performance, and optimize team composition.',
              icon: <GroupsIcon sx={{ fontSize: 40, color: theme.palette.secondary.main }} />
            },
            {
              title: 'Performance Analytics',
              description: 'Visualize performance trends and identify areas for improvement with detailed statistics.',
              icon: <TimelineIcon sx={{ fontSize: 40, color: theme.palette.secondary.main }} />
            },
            {
              title: 'Hero Stats',
              description: 'Track hero pick rates, win rates, and performance metrics to optimize your strategy.',
              icon: <BarChartIcon sx={{ fontSize: 40, color: theme.palette.secondary.main }} />
            }
          ].map((feature, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card
                sx={{
                  height: '100%',
                  backgroundColor: alpha(theme.palette.primary.main, 0.8),
                  backdropFilter: 'blur(10px)',
                  color: '#FFFFFF',
                  border: `1px solid ${alpha(theme.palette.secondary.main, 0.2)}`,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-5px)',
                    boxShadow: `0 10px 20px rgba(0,0,0,0.2), 0 0 10px ${alpha(theme.palette.secondary.main, 0.5)}`,
                    border: `1px solid ${alpha(theme.palette.secondary.main, 0.5)}`
                  }
                }}
              >
                <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                  <Box sx={{ mb: 2 }}>{feature.icon}</Box>
                  <Typography variant="h5" component="h3" fontWeight={600} sx={{ mb: 1 }}>
                    {feature.title}
                  </Typography>
                  <Typography variant="body1">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* CTA Section */}
      <Box
        sx={{
          bgcolor: alpha(theme.palette.primary.main, 0.9),
          py: 8,
          position: 'relative',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: 'linear-gradient(135deg, rgba(98, 54, 255, 0.1) 0%, rgba(0, 230, 204, 0.1) 100%)',
            zIndex: 0
          }
        }}
      >
        <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1 }}>
          <Typography
            variant="h3"
            align="center"
            sx={{
              mb: 3,
              color: '#FFFFFF',
              fontWeight: 600
            }}
          >
            Ready to take your team to the next level?
          </Typography>
          <Typography
            variant="body1"
            align="center"
            sx={{
              mb: 4,
              color: alpha('#FFFFFF', 0.8),
              fontSize: '1.1rem'
            }}
          >
            Join the growing community of professional and amateur teams using our platform to track and analyze scrim performance.
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Button
              component={Link}
              to="/register"
              variant="contained"
              color="secondary"
              size="large"
              sx={{
                px: 6,
                py: 1.5,
                fontWeight: 600,
                boxShadow: `0 0 20px ${alpha(theme.palette.secondary.main, 0.5)}`
              }}
            >
              Get Started Now
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Footer */}
      <Box sx={{ bgcolor: theme.palette.background.default, color: '#FFFFFF', py: 4, borderTop: `1px solid ${alpha('#FFFFFF', 0.1)}` }}>
        <Container maxWidth="lg">
          <Typography variant="body2" align="center" sx={{ opacity: 0.7 }}>
            © {new Date().getFullYear()} Esports Management App. All rights reserved.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
};

export default LandingPage; 