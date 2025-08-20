import { createTheme } from '@mui/material/styles';
import { PaletteOptions } from '@mui/material';

// Define color palette
const palette: PaletteOptions = {
  primary: {
    main: '#1A2151', // Deep navy blue - professional but bold
    light: '#2A3366',
    dark: '#10163E',
    contrastText: '#FFFFFF',
  },
  secondary: {
    main: '#00E6CC', // Electric cyan - gaming-inspired accent
    light: '#4DFFE5',
    dark: '#00B3A0',
    contrastText: '#232323',
  },
  info: {
    main: '#2196F3', // Info blue
  },
  success: {
    main: '#4ADE80', // Success green
  },
  error: {
    main: '#FF5252', // Error red
  },
  warning: {
    main: '#FFB946', // Warning orange
  },
  background: {
    default: '#232323', // Dark gray for backgrounds
    paper: '#F2F2F2', // Light gray for content areas
  },
  text: {
    primary: '#232323', // Dark text on light backgrounds
    secondary: '#555555', // Secondary text color
  },
  // Custom colors (can be accessed via theme.palette.custom.*)
  custom: {
    tertiary: '#6236FF', // Rich purple - esports energy
  },
};

// Import fonts in the main index.html file or use @font-face in CSS
const fontFamilies = {
  heading: '"Rajdhani", "Roboto", "Helvetica", "Arial", sans-serif',
  body: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
};

// Create and export the theme
const theme = createTheme({
  palette: {
    mode: 'dark', // Explicitly set to dark mode
    primary: palette.primary,
    secondary: palette.secondary,
    info: palette.info,
    success: palette.success,
    error: palette.error,
    warning: palette.warning,
    background: {
      default: '#232323', // Dark gray for backgrounds
      paper: '#2A2A2A', // Slightly lighter for paper elements
    },
    text: {
      primary: '#FFFFFF', // White text for dark backgrounds
      secondary: '#CCCCCC', // Light gray for secondary text
    },
    // Custom colors
    custom: {
      tertiary: '#6236FF', // Rich purple
    },
  },
  typography: {
    fontFamily: fontFamilies.body,
    h1: {
      fontFamily: fontFamilies.heading,
      fontWeight: 700,
      fontSize: '32px',
    },
    h2: {
      fontFamily: fontFamilies.heading,
      fontWeight: 600,
      fontSize: '24px',
    },
    h3: {
      fontFamily: fontFamilies.heading,
      fontWeight: 600,
      fontSize: '18px',
    },
    body1: {
      fontFamily: fontFamilies.body,
      fontSize: '16px',
    },
    body2: {
      fontFamily: fontFamilies.body,
      fontSize: '14px',
    },
    button: {
      fontFamily: fontFamilies.heading,
      fontWeight: 500,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '4px',
          textTransform: 'none',
          transition: 'all 0.3s ease',
        },
        containedPrimary: {
          boxShadow: '0 0 8px rgba(26, 33, 81, 0.3)',
          '&:hover': {
            boxShadow: '0 0 12px rgba(26, 33, 81, 0.5)',
          },
        },
        outlinedSecondary: {
          borderWidth: '2px',
          '&:hover': {
            borderWidth: '2px',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: '8px',
          boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
          overflow: 'hidden',
          border: '1px solid rgba(0, 230, 204, 0.1)', // subtle border with secondary color
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:nth-of-type(odd)': {
            backgroundColor: 'rgba(255, 255, 255, 0.05)', // Darker alternating rows
          },
          '&:hover': {
            backgroundColor: 'rgba(0, 230, 204, 0.05)', // Subtle hover effect
          },
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        root: {
          '&.Mui-focused': {
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: '#00E6CC',
            },
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none', // Remove default gradient
        },
      },
    },
  },
});

// Add type declarations for custom palette colors
declare module '@mui/material/styles' {
  interface Palette {
    custom: {
      tertiary: string;
    };
  }
  interface PaletteOptions {
    custom?: {
      tertiary?: string;
    };
  }
}

export default theme; 