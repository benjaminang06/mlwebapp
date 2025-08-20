import React from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { Breadcrumbs as MuiBreadcrumbs, Link, Typography, Box, useTheme } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import HomeIcon from '@mui/icons-material/Home';

// Define route mapping for breadcrumb display names
const routeNameMap: { [key: string]: string } = {
  '': 'Home',
  'dashboard': 'Dashboard',
  'matches': 'Matches',
  'team-statistics': 'Team Statistics',
  'upload-match': 'Upload Match',
  'login': 'Login',
  'register': 'Register',
  'diagnostics': 'System Diagnostics',
};

interface BreadcrumbsProps {
  extraBreadcrumb?: {
    label: string;
    link?: string;
  };
}

const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ extraBreadcrumb }) => {
  const location = useLocation();
  const theme = useTheme();
  const pathnames = location.pathname.split('/').filter((x) => x);

  // Don't show breadcrumbs on the landing page
  if (location.pathname === '/') {
    return null;
  }

  return (
    <Box 
      sx={{ 
        py: 1.5, 
        px: 3, 
        backgroundColor: 'rgba(0, 0, 0, 0.03)',
        borderBottom: `1px solid ${theme.palette.divider}`
      }}
    >
      <MuiBreadcrumbs 
        separator={<NavigateNextIcon fontSize="small" />} 
        aria-label="breadcrumb"
      >
        <Link
          component={RouterLink}
          to="/dashboard"
          sx={{ 
            display: 'flex', 
            alignItems: 'center',
            color: theme.palette.text.primary,
            textDecoration: 'none',
            '&:hover': {
              textDecoration: 'underline',
              color: theme.palette.primary.main
            }
          }}
        >
          <HomeIcon sx={{ mr: 0.5 }} fontSize="small" />
          Dashboard
        </Link>

        {pathnames.map((name, index) => {
          // Special case for dynamic segments that include ID numbers
          const isIdSegment = !isNaN(Number(name));
          
          // Special case for match detail pages
          const isMatchDetail = pathnames[0] === 'matches' && index === 1 && isIdSegment;
          
          // Don't create a link for the current page
          const isLast = index === pathnames.length - 1 && !extraBreadcrumb;
          
          // Build the route for the breadcrumb link
          const route = `/${pathnames.slice(0, index + 1).join('/')}`;
          
          // Skip dashboard as it's already included as Home
          if (name === 'dashboard' && index === 0) return null;
          
          // For ID segments, show a generic label
          if (isIdSegment && !isMatchDetail) {
            return (
              <Typography key={route} color="text.primary">
                {isMatchDetail ? 'Match Details' : 'Details'}
              </Typography>
            );
          }
          
          // For match detail pages, show "Match Details"
          if (isMatchDetail) {
            return (
              <Typography key={route} color="text.primary">
                Match Details
              </Typography>
            );
          }

          return isLast ? (
            <Typography key={route} color="text.primary">
              {routeNameMap[name] || name.charAt(0).toUpperCase() + name.slice(1)}
            </Typography>
          ) : (
            <Link
              component={RouterLink}
              to={route}
              key={route}
              sx={{ 
                color: theme.palette.text.primary,
                textDecoration: 'none',
                '&:hover': {
                  textDecoration: 'underline',
                  color: theme.palette.primary.main
                }
              }}
            >
              {routeNameMap[name] || name.charAt(0).toUpperCase() + name.slice(1)}
            </Link>
          );
        })}

        {extraBreadcrumb && (
          extraBreadcrumb.link ? (
            <Link
              component={RouterLink}
              to={extraBreadcrumb.link}
              sx={{ 
                color: theme.palette.text.primary,
                textDecoration: 'none',
                '&:hover': {
                  textDecoration: 'underline',
                  color: theme.palette.primary.main
                }
              }}
            >
              {extraBreadcrumb.label}
            </Link>
          ) : (
            <Typography color="text.primary">
              {extraBreadcrumb.label}
            </Typography>
          )
        )}
      </MuiBreadcrumbs>
    </Box>
  );
};

export default Breadcrumbs; 