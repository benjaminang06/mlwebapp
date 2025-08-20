import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box, Button, Typography, AppBar, Toolbar, useMediaQuery, IconButton, Drawer, List, ListItem, ListItemText, Divider } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
// import MatchUploadForm from './components/match/MatchUploadForm'; // No longer needed here
import MatchUploadPage from './pages/MatchUploadPage';
import MatchListPage from './pages/MatchListPage'; 
import MatchDetailPage from './pages/MatchDetailPage';
import TeamStatisticsPage from './pages/TeamStatisticsPage';
import LandingPage from './pages/LandingPage'; // This will be created next
import DashboardPage from './pages/DashboardPage'; // This will be created next
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import BackendConnectionTest from './components/BackendConnectionTest';
import ApiDiagnostic from './components/ApiDiagnostic';
import theme from './config/theme'; // Import the theme we created
import { ToastProvider, ErrorBoundary, PageLayout } from './components/common';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import ThemeDebug from './components/debug/ThemeDebug';

// Navigation component with responsive design
const Navigation = () => {
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  // Hide diagnostics in production/portfolio mode
  const isDevelopment = process.env.NODE_ENV === 'development';

  const navItems = [
    { text: 'Dashboard', path: '/dashboard', protected: true },
    { text: 'Matches', path: '/matches', protected: true },
    { text: 'Team Stats', path: '/team-statistics', protected: true },
    { text: 'Upload Match', path: '/upload-match', protected: true },
  ];

  const authItems = [
    { text: 'Login', path: '/login', protected: false },
    { text: 'Register', path: '/register', protected: false },
  ];

  // Only show diagnostics in development mode
  const devItems = isDevelopment ? [
    { text: 'System Diagnostics', path: '/diagnostics', protected: false }
  ] : [];

  const toggleDrawer = (open: boolean) => (event: React.KeyboardEvent | React.MouseEvent) => {
    if (
      event.type === 'keydown' &&
      ((event as React.KeyboardEvent).key === 'Tab' || (event as React.KeyboardEvent).key === 'Shift')
    ) {
      return;
    }
    setDrawerOpen(open);
  };

  const navList = (
    <Box
      sx={{ width: 250 }}
      role="presentation"
      onClick={toggleDrawer(false)}
      onKeyDown={toggleDrawer(false)}
    >
      <List>
        <ListItem>
          <Typography variant="h6" sx={{ fontFamily: theme.typography.h6.fontFamily }}>
            MLPro Manager
          </Typography>
        </ListItem>
        <Divider />
        {navItems.map((item) => (
          <ListItem 
            key={item.text} 
            component={Link} 
            to={item.path}
            sx={{ 
              bgcolor: isActive(item.path) ? 'rgba(0, 230, 204, 0.1)' : 'transparent',
              borderLeft: isActive(item.path) ? `4px solid ${theme.palette.secondary.main}` : '4px solid transparent'
            }}
          >
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
        <Divider />
        {authItems.map((item) => (
          <ListItem 
            key={item.text} 
            component={Link} 
            to={item.path}
            sx={{ 
              bgcolor: isActive(item.path) ? 'rgba(0, 230, 204, 0.1)' : 'transparent',
              borderLeft: isActive(item.path) ? `4px solid ${theme.palette.secondary.main}` : '4px solid transparent'
            }}
          >
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
        {devItems.length > 0 && (
          <>
            <Divider />
            {devItems.map((item) => (
              <ListItem 
                key={item.text} 
                component={Link} 
                to={item.path}
                sx={{ 
                  bgcolor: isActive(item.path) ? 'rgba(0, 230, 204, 0.1)' : 'transparent',
                  borderLeft: isActive(item.path) ? `4px solid ${theme.palette.secondary.main}` : '4px solid transparent'
                }}
              >
                <ListItemText primary={item.text} />
              </ListItem>
            ))}
          </>
        )}
      </List>
    </Box>
  );

  return (
    <AppBar position="static" elevation={0} sx={{ bgcolor: theme.palette.primary.main }}>
      <Toolbar>
        <Typography 
          variant="h6" 
          component={Link} 
          to="/" 
          sx={{ 
            flexGrow: 1, 
            textDecoration: 'none', 
            color: 'white',
            fontFamily: theme.typography.h6.fontFamily,
            fontWeight: 600
          }}
        >
          MLPro Manager
        </Typography>
        
        {isMobile ? (
          <>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="end"
              onClick={toggleDrawer(true)}
            >
              <MenuIcon />
            </IconButton>
            <Drawer
              anchor="right"
              open={drawerOpen}
              onClose={toggleDrawer(false)}
            >
              {navList}
            </Drawer>
          </>
        ) : (
          <Box sx={{ display: 'flex', gap: 2 }}>
            {navItems.map((item) => (
              <Button 
                key={item.text}
                color="inherit" 
                component={Link} 
                to={item.path}
                sx={{ 
                  borderBottom: isActive(item.path) ? `2px solid ${theme.palette.secondary.main}` : '2px solid transparent',
                  borderRadius: 0,
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    borderBottom: `2px solid ${theme.palette.secondary.light}`
                  }
                }}
              >
                {item.text}
              </Button>
            ))}
            {authItems.map((item) => (
              <Button 
                key={item.text}
                color="inherit" 
                component={Link} 
                to={item.path}
                sx={{ 
                  borderBottom: isActive(item.path) ? `2px solid ${theme.palette.secondary.main}` : '2px solid transparent',
                  borderRadius: 0,
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    borderBottom: `2px solid ${theme.palette.secondary.light}`
                  }
                }}
              >
                {item.text}
              </Button>
            ))}
            {devItems.map((item) => (
              <Button 
                key={item.text}
                color="inherit" 
                component={Link} 
                to={item.path}
                sx={{ 
                  borderBottom: isActive(item.path) ? `2px solid ${theme.palette.secondary.main}` : '2px solid transparent',
                  borderRadius: 0,
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    borderBottom: `2px solid ${theme.palette.secondary.light}`
                  }
                }}
              >
                {item.text}
              </Button>
            ))}
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
};

function App() {
  // Determine if we're in development mode
  const isDevelopment = process.env.NODE_ENV === 'development';

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ErrorBoundary>
        <AuthProvider>
          <ToastProvider>
            <Router>
              <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
                <Navigation />
                <Box component="main" sx={{ flexGrow: 1, p: 0 }}>
                  <Routes>
                    {/* Landing page for non-authenticated users */}
                    <Route path="/" element={<LandingPage />} />
                    
                    {/* Dashboard for authenticated users */}
                    <Route 
                      path="/dashboard" 
                      element={
                        <ProtectedRoute>
                          <DashboardPage />
                        </ProtectedRoute>
                      } 
                    />
                    
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    
                    {/* Protected Routes */}
                    <Route 
                      path="/upload-match"
                      element={
                        <ProtectedRoute>
                          <MatchUploadPage />
                        </ProtectedRoute>
                      } 
                    />
                    <Route
                      path="/matches"
                      element={
                        <ProtectedRoute>
                          <MatchListPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/matches/:matchId"
                      element={
                        <ProtectedRoute>
                          <MatchDetailPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/team-statistics"
                      element={
                        <ProtectedRoute>
                          <TeamStatisticsPage />
                        </ProtectedRoute>
                      }
                    />
                    
                    {/* Diagnostic Tools - only in development mode */}
                    {process.env.NODE_ENV === 'development' && (
                      <Route 
                        path="/diagnostics" 
                        element={
                          <PageLayout title="System Diagnostics">
                            <BackendConnectionTest />
                            <Box sx={{ mt: 4 }}>
                              <ApiDiagnostic />
                            </Box>
                          </PageLayout>
                        } 
                      />
                    )}
                    
                    {/* Add a catch-all route for 404 */}
                    <Route 
                      path="*" 
                      element={
                        <Box 
                          sx={{ 
                            display: 'flex', 
                            flexDirection: 'column', 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            height: 'calc(100vh - 200px)',
                            textAlign: 'center',
                            p: 3
                          }}
                        >
                          <SportsEsportsIcon 
                            sx={{ 
                              fontSize: 80, 
                              color: theme.palette.secondary.main,
                              mb: 2,
                              opacity: 0.6
                            }} 
                          />
                          <Typography variant="h3" component="h1" gutterBottom>
                            404 - Page Not Found
                          </Typography>
                          <Typography variant="body1" color="text.secondary" sx={{ mb: 3, maxWidth: 500 }}>
                            The page you're looking for doesn't exist or has been moved.
                          </Typography>
                          <Button 
                            variant="contained" 
                            color="secondary" 
                            component={Link} 
                            to="/"
                            size="large"
                          >
                            Return to Home
                          </Button>
                        </Box>
                      } 
                    />
                  </Routes>
                </Box>
                
                {/* Footer */}
                <Box 
                  component="footer" 
                  sx={{ 
                    mt: 'auto', 
                    py: 2, 
                    px: 3,
                    textAlign: 'center',
                    borderTop: `1px solid ${theme.palette.divider}`,
                    bgcolor: 'rgba(0, 0, 0, 0.02)'
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Esports Management App © {new Date().getFullYear()}
                    {process.env.NODE_ENV === 'development' && (
                      <Box component="span" sx={{ ml: 2 }}>
                        <Link to="/diagnostics" style={{ color: 'inherit', textDecoration: 'none' }}>
                          System Diagnostics
                        </Link>
                      </Box>
                    )}
                  </Typography>
                </Box>
              </Box>
              {/* Add Theme Debugger in development mode only */}
              {isDevelopment && <ThemeDebug />}
            </Router>
          </ToastProvider>
        </AuthProvider>
      </ErrorBoundary>
    </ThemeProvider>
  );
}

export default App; 