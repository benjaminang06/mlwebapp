import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Box,
  Container,
  TextField,
  Button,
  Typography,
  Alert,
  Paper,
  CircularProgress,
  Grid,
  Slide,
  Fade,
  Checkbox,
  FormControlLabel,
  InputAdornment,
  IconButton,
  useTheme,
  Divider
} from '@mui/material';
import { Visibility, VisibilityOff, LockOutlined, PersonOutline } from '@mui/icons-material';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import { ErrorBoundary } from '../common';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login, isLoading, error } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  
  // Get the redirect path from location state or default to home
  const from = (location.state as any)?.from?.pathname || '/dashboard';

  // Clear form errors when auth context error changes
  useEffect(() => {
    if (error) {
      // Auto-dismiss the error after 8 seconds
      const timer = setTimeout(() => {
        setFormError(null);
      }, 8000);
      
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Reset form errors
    setFormError(null);
    
    // Validate inputs
    if (!username.trim()) {
      setFormError('Username is required');
      return;
    }
    
    if (!password.trim()) {
      setFormError('Password is required');
      return;
    }

    const success = await login(username, password, rememberMe);
    if (success) {
      // Navigate to the page they were trying to access or home
      navigate(from, { replace: true });
    }
  };

  // Toggle password visibility
  const handleTogglePasswordVisibility = () => {
    setShowPassword((prevShowPassword) => !prevShowPassword);
  };

  // Determine which error to display with priority to form errors
  const displayError = formError || error;

  return (
    <ErrorBoundary>
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <Slide direction="up" in={true} mountOnEnter unmountOnExit>
          <Paper 
            elevation={3} 
            sx={{ 
              p: 4, 
              borderRadius: 2,
              border: `1px solid rgba(0, 230, 204, 0.1)`,
              background: 'linear-gradient(to bottom right, rgba(26, 33, 81, 0.02), rgba(0, 230, 204, 0.05))'
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
              <Box 
                sx={{ 
                  p: 2, 
                  borderRadius: '50%', 
                  bgcolor: 'rgba(0, 230, 204, 0.1)', 
                  color: theme.palette.secondary.main,
                  mb: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <SportsEsportsIcon sx={{ fontSize: 40 }} />
              </Box>
              <Typography 
                variant="h4" 
                component="h1" 
                sx={{ 
                  fontFamily: theme.typography.h4.fontFamily,
                  fontWeight: 600
                }}
              >
                Login
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Enter your credentials to access your account
              </Typography>
            </Box>
            
            <Fade in={!!displayError}>
              <Box sx={{ mb: displayError ? 2 : 0 }}>
                {displayError && (
                  <Alert 
                    severity="error" 
                    variant="filled"
                    onClose={() => setFormError(null)}
                    sx={{
                      borderRadius: 1,
                      '& .MuiAlert-icon': {
                        color: '#FFFFFF'
                      }
                    }}
                  >
                    {displayError}
                  </Alert>
                )}
              </Box>
            </Fade>
            
            <Box component="form" onSubmit={handleSubmit} noValidate>
              <TextField
                margin="normal"
                required
                fullWidth
                id="username"
                label="Username"
                name="username"
                autoComplete="username"
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
                error={formError === 'Username is required'}
                helperText={formError === 'Username is required' ? 'Username is required' : ''}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonOutline color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '&.Mui-focused fieldset': {
                      borderColor: theme.palette.secondary.main,
                      boxShadow: `0 0 0 2px rgba(0, 230, 204, 0.2)`,
                    },
                  }
                }}
              />
              
              <TextField
                margin="normal"
                required
                fullWidth
                name="password"
                label="Password"
                type={showPassword ? 'text' : 'password'}
                id="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                error={formError === 'Password is required'}
                helperText={formError === 'Password is required' ? 'Password is required' : ''}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlined color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={handleTogglePasswordVisibility}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '&.Mui-focused fieldset': {
                      borderColor: theme.palette.secondary.main,
                      boxShadow: `0 0 0 2px rgba(0, 230, 204, 0.2)`,
                    },
                  }
                }}
              />
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
                <FormControlLabel
                  control={
                    <Checkbox 
                      value="remember" 
                      color="secondary" 
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                  }
                  label={
                    <Typography variant="body2">
                      Remember me
                    </Typography>
                  }
                />
                <Link to="/forgot-password" style={{ textDecoration: 'none' }}>
                  <Typography variant="body2" color="secondary">
                    Forgot password?
                  </Typography>
                </Link>
              </Box>
              
              <Button
                type="submit"
                fullWidth
                variant="contained"
                color="secondary"
                size="large"
                sx={{ 
                  mt: 3, 
                  mb: 2,
                  py: 1.2,
                  fontWeight: 500,
                  position: 'relative',
                  overflow: 'hidden',
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: '-100%',
                    width: '100%',
                    height: '100%',
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
                    transition: 'all 0.5s',
                  },
                  '&:hover::after': {
                    left: '100%',
                  }
                }}
                disabled={isLoading}
              >
                {isLoading ? <CircularProgress size={24} /> : 'Sign In'}
              </Button>
              
              <Divider sx={{ my: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  OR
                </Typography>
              </Divider>

              <Box sx={{ textAlign: 'center', mt: 1 }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Don't have an account?
                </Typography>
                <Button
                  component={Link}
                  to="/register"
                  variant="outlined"
                  color="primary"
                  sx={{ 
                    width: '100%',
                    mt: 1,
                    fontWeight: 500,
                  }}
                >
                  Create Account
                </Button>
              </Box>
            </Box>
          </Paper>
        </Slide>
      </Container>
    </ErrorBoundary>
  );
};

export default Login; 