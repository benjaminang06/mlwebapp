# Esports Management App Enhancement Checklist

## Theme Specification: Professional Gaming Aesthetic

### Color Palette
- [x] Primary color: Deep navy blue (#1A2151) - professional but bold
- [x] Secondary color: Electric cyan (#00E6CC) - gaming-inspired accent
- [x] Tertiary color: Rich purple (#6236FF) - esports energy
- [x] Neutral colors:
  - [x] Dark gray (#232323) for backgrounds
  - [x] Light gray (#F2F2F2) for content areas
  - [x] White (#FFFFFF) for text on dark backgrounds
- [x] Status colors:
  - [x] Success: #4ADE80
  - [x] Error: #FF5252
  - [x] Warning: #FFB946
  - [x] Info: #2196F3

### Typography
- [x] Headings: Rajdhani (semi-bold/bold) - a geometric sans-serif with gaming character
- [x] Body: Inter - clean, professional, readable
- [x] Accents: Rajdhani (medium) - for stats, numbers, and data points
- [x] Font sizes:
  - [x] h1: 32px
  - [x] h2: 24px
  - [x] h3: 18px
  - [x] Body: 16px
  - [x] Small text: 14px

### UI Components
- [x] Cards with subtle gradients and thin bordered accents
- [x] Button styles:
  - [x] Primary: Filled with primary color, subtle glow effect on hover
  - [x] Secondary: Outlined with secondary color
  - [x] Tertiary: Text-only with hover underline
- [x] Subtle animations for interactions (hover, click)
- [x] Data tables with alternating row colors and highlight on hover
- [x] Clean, minimal form controls with accent colors for focus states

### Visual Elements
- [x] Modern, minimalist icons with consistent stroke width
- [x] Subtle grid or hexagon patterns for backgrounds
- [x] Esports-inspired loading animations
- [x] Strategic use of accent lighting effects (subtle glows, gradients)
- [x] Use negative space effectively for a clean, professional look

## Development vs. Portfolio Mode
- [x] Create environment-based rendering for development tools
  - [x] Add environment variable to control dev tool visibility
  - [x] Move diagnostic tools behind "admin" or "dev" routes
  - [x] Hide System Diagnostics link from main navigation in portfolio mode
  - [ ] Create a .env.portfolio file with production-like settings

## Landing Page Creation
- [x] Create a new `LandingPage.tsx` component
  - [x] Add hero section with app tagline and value proposition
  - [x] Add feature highlights section (3-4 core features)
  - [x] Add call-to-action buttons (Login/Register)
  - [x] Style with responsive design
- [x] Update routing in `App.tsx` to make landing page the default route
- [x] Add professional images/screenshots of the application
- [x] Create simple animations/transitions for better UX

## Home Page/Dashboard Redesign
- [x] Redesign the current home page (`App.tsx` root route) into a proper dashboard
- [x] Create a proper `DashboardPage.tsx` component
  - [x] Replace bullet point links with styled card components
  - [x] Add summary statistics cards
  - [x] Add recent matches list
  - [x] Add team performance metrics
- [x] Move `BackendConnectionTest` to diagnostics page only (hide in portfolio mode)
- [x] Implement quick action buttons for common tasks

## Navigation & Layout Improvements
- [x] Create a more professional `Navigation` component
  - [x] Add mobile-responsive menu
  - [x] Implement active route highlighting
  - [x] Add user profile/logout in navigation
  - [x] Move/hide development tools in portfolio mode
- [x] Create a consistent page layout wrapper component
- [x] Add breadcrumb navigation for better UX
- [x] Implement footer component
  - [x] Add small link to diagnostics in footer (optional in portfolio mode)

## Core Feature Styling

### Match List Page
- [x] Enhance `MatchListPage.tsx` styling
  - [x] Create consistent card design for matches
  - [x] Improve filtering controls UI
  - [x] Add pagination styling
  - [x] Add animations for loading states
- [x] Apply dark theme to the page container and ensure proper contrast

### Match Detail Page  
- [x] Polish `MatchDetailPage.tsx`
  - [x] Create better visualization for match statistics
  - [x] Improve player performance cards
  - [x] Add hero pick visualization
  - [x] Enhance overall page layout
  - [ ] Make layout consistent with Review Match page display format

### Team Statistics Page
- [x] Enhance `TeamStatisticsPage.tsx`
  - [x] Improve chart visualizations
  - [x] Create better team comparison UI
  - [x] Add filtering/time period controls

### Match Upload Page
- [ ] Improve `MatchUploadPage.tsx`
  - [ ] Enhance form styling and validation feedback
  - [ ] Add progress indicator for submission
  - [ ] Create better UI for player stats input
  - [x] Standardize on full Hero objects throughout components (not just IDs)
  - [ ] Add ability to select MVPs for both teams (winning and losing)
  - [ ] Change "Turret" to "Turret Dmg" in stat columns

### Review Match Page
- [ ] Standardize display columns to match upload format:
  - [ ] Ensure columns display in order: Pick, Player, Role, Hero, K, D, A, DMG Dealt, DMG Tkn, Turret, KDA, Medal
  - [ ] Fix column alignment issues
  - [ ] Make all data tables consistent across the application

## Authentication Improvements
- [x] Redesign `