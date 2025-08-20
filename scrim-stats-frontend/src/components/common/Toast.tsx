import React, { createContext, useContext, useState, ReactNode } from 'react';
import { 
  Alert, 
  AlertProps, 
  Snackbar, 
  Box, 
  Typography,
  useTheme
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import InfoOutlineIcon from '@mui/icons-material/InfoOutlined';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { keyframes } from '@mui/system';

// Define pulse animation
const pulse = keyframes`
  0% {
    box-shadow: 0 0 0 0 rgba(0, 230, 204, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(0, 230, 204, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(0, 230, 204, 0);
  }
`;

// Toast types
export type ToastType = 'success' | 'error' | 'info' | 'warning';

// Toast message interface
export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
  autoHideDuration?: number;
}

// Toast context interface
interface ToastContextProps {
  showToast: (type: ToastType, message: string, duration?: number) => void;
  hideToast: (id: string) => void;
}

// Create context with default values
const ToastContext = createContext<ToastContextProps>({
  showToast: () => {},
  hideToast: () => {},
});

// Hook to use toast context
export const useToast = () => useContext(ToastContext);

// Props for the Toast Provider
interface ToastProviderProps {
  children: ReactNode;
}

// Toast Provider component
export const ToastProvider: React.FC<ToastProviderProps> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const theme = useTheme();
  
  // Create a unique ID for each toast
  const generateId = () => {
    return Date.now().toString() + Math.random().toString(36).substr(2, 5);
  };
  
  // Add a new toast
  const showToast = (type: ToastType, message: string, duration = 5000) => {
    const id = generateId();
    
    setToasts((prevToasts) => [
      ...prevToasts,
      {
        id,
        type,
        message,
        autoHideDuration: duration,
      },
    ]);
    
    // Automatically remove the toast after the duration
    if (duration !== null) {
      setTimeout(() => {
        hideToast(id);
      }, duration);
    }
  };
  
  // Remove a toast by ID
  const hideToast = (id: string) => {
    setToasts((prevToasts) => prevToasts.filter((toast) => toast.id !== id));
  };
  
  // Get icon based on toast type
  const getIcon = (type: ToastType) => {
    switch (type) {
      case 'success':
        return <CheckCircleOutlineIcon />;
      case 'error':
        return <ErrorOutlineIcon />;
      case 'info':
        return <InfoOutlineIcon />;
      case 'warning':
        return <WarningAmberIcon />;
      default:
        return null;
    }
  };
  
  // Get styles based on toast type
  const getStyles = (type: ToastType): { 
    background: string;
    color: string;
    borderColor: string;
    glowColor: string;
  } => {
    switch (type) {
      case 'success':
        return {
          background: 'rgba(74, 222, 128, 0.1)',
          color: theme.palette.success.main,
          borderColor: theme.palette.success.main,
          glowColor: theme.palette.success.main
        };
      case 'error':
        return {
          background: 'rgba(255, 82, 82, 0.1)',
          color: theme.palette.error.main,
          borderColor: theme.palette.error.main,
          glowColor: theme.palette.error.main
        };
      case 'warning':
        return {
          background: 'rgba(255, 185, 70, 0.1)',
          color: theme.palette.warning.main,
          borderColor: theme.palette.warning.main,
          glowColor: theme.palette.warning.main
        };
      case 'info':
      default:
        return {
          background: 'rgba(33, 150, 243, 0.1)',
          color: theme.palette.info.main,
          borderColor: theme.palette.info.main,
          glowColor: theme.palette.info.main
        };
    }
  };
  
  return (
    <ToastContext.Provider value={{ showToast, hideToast }}>
      {children}
      
      {/* Render all toast messages */}
      {toasts.map((toast, index) => {
        const { background, color, borderColor, glowColor } = getStyles(toast.type);
        return (
          <Snackbar
            key={toast.id}
            open={true}
            autoHideDuration={toast.autoHideDuration}
            onClose={() => hideToast(toast.id)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            sx={{ 
              mb: `${index * 80}px`,
              '& .MuiPaper-root': {
                backgroundColor: 'transparent'
              }
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                p: 1.5,
                background: background,
                borderRadius: 1,
                borderLeft: `4px solid ${borderColor}`,
                boxShadow: `0 2px 10px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(0, 0, 0, 0.05)`,
                width: '100%',
                maxWidth: 400,
                animation: `${pulse} 2s infinite`,
                position: 'relative',
                overflow: 'hidden',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  background: `linear-gradient(45deg, transparent, ${color}10, transparent)`,
                  backgroundSize: '200% 200%',
                  animation: 'ripple 2s linear infinite',
                  zIndex: 0
                }
              }}
            >
              <Box
                sx={{
                  mr: 1.5,
                  display: 'flex',
                  color: color
                }}
              >
                {getIcon(toast.type)}
              </Box>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 500,
                  color: 'text.primary'
                }}
              >
                {toast.message}
              </Typography>
            </Box>
          </Snackbar>
        );
      })}
    </ToastContext.Provider>
  );
};

// Toast component for direct use
interface ToastComponentProps extends Omit<AlertProps, 'severity'> {
  message: string;
  type: ToastType;
  open: boolean;
  autoHideDuration?: number;
  onClose: () => void;
}

export const Toast: React.FC<ToastComponentProps> = ({
  message,
  type,
  open,
  autoHideDuration = 5000,
  onClose,
  ...props
}) => {
  return (
    <Snackbar
      open={open}
      autoHideDuration={autoHideDuration}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
    >
      <Alert
        onClose={onClose}
        severity={type}
        variant="filled"
        sx={{ width: '100%' }}
        {...props}
      >
        {message}
      </Alert>
    </Snackbar>
  );
}; 