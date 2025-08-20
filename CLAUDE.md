# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an Esports Management Application for tracking scrim (practice match) statistics. It's a full-stack application with a Django REST Framework backend and React TypeScript frontend, designed for Mobile Legends: Bang Bang teams to track match performance, player statistics, and team analytics.

## Workflow Requirements

### 1. Before Starting Work
- Write a plan to `.claude/tasks/TASK_name.md`
- Plan should include detailed implementation steps and reasoning
- Think MVP - don't overplan
- **REQUIRED**: Ask for plan review before proceeding
- **CRITICAL**: After making a plan, ask the user if they want to create a new branch for the feature

### 2. Git Workflow (MANDATORY)
- **NEVER commit directly to main** - Create feature branch from `main` (use format: `feature/description-of-change`)
- Write tests for new functionality
- When the user approves the completed feature, ask if you should merge to main

## Architecture

**Backend**: Django REST Framework API with PostgreSQL (development uses SQLite)
- Located in `scrim_stats_backend/`
- Uses service layer pattern in `services/` directory
- JWT authentication with token refresh

**Frontend**: React + TypeScript with Vite
- Located in `scrim-stats-frontend/`
- Material-UI (MUI) components
- Custom theme in `src/config/theme.ts`
- Authentication context in `src/context/AuthContext.tsx`

## Development Commands

### Frontend Development (scrim-stats-frontend/)
```bash
# Start development server
npm run dev

# Build for production
npm run build

# Run linter
npm run lint

# Preview production build
npm run preview
```

### Backend Development (scrim_stats_backend/)
```bash
# Activate virtual environment (if using esports_env)
source esports_env/bin/activate  # or esports_env\Scripts\activate on Windows

# Start Django development server
python manage.py runserver

# Run migrations
python manage.py makemigrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Import heroes data
python manage.py import_heroes
```

## Key Architectural Patterns

### Frontend Component Organization
- **Feature-based directories**: `components/match/`, `components/team/`, `components/auth/`, etc.
- **Barrel exports**: Each component directory has an `index.ts` for clean imports
- **Page components**: Top-level views in `pages/` directory
- **Services**: API layer in `services/` directory with centralized axios configuration

### Backend Service Layer
- **Service classes**: Business logic separated into `services/` directory
- **Models**: Django models in `api/models.py`
- **Serializers**: DRF serializers in `api/serializers.py`
- **Views**: API endpoints in `api/views.py`

### State Management
- **AuthContext**: Global authentication state
- **Local state**: React hooks for component-specific state
- **Custom hooks**: Reusable logic in `hooks/` directory

## Core Data Models

**Key entities**:
- `Team`: Esports teams (both managed and opponent teams)
- `Player`: Players with team history and roles
- `Match`: Individual matches with metadata
- `PlayerMatchStat`: Player performance statistics per match
- `ScrimGroup`: Grouping related matches
- `Hero`: Mobile Legends characters with statistics

## API Configuration

- **Base URL**: `http://localhost:8000` (development)
- **Authentication**: JWT tokens with automatic refresh
- **Endpoints**: RESTful API under `/api/` prefix
- **CORS**: Configured for frontend communication

## Important Files to Understand

### Frontend
- `src/App.tsx`: Main application with routing and navigation
- `src/services/api.service.ts`: Axios configuration and API services
- `src/context/AuthContext.tsx`: Authentication management
- `src/config/theme.ts`: Material-UI theme customization
- `src/types/`: TypeScript interfaces for all data models

### Backend
- `api/models.py`: Django models defining data structure
- `api/serializers.py`: DRF serializers for API responses
- `services/`: Business logic layer (match_services.py, team_services.py, etc.)
- `api/views.py`: API endpoint implementations

## Code Style Guidelines (from .cursor/rules)

- **Prefer simple solutions** and avoid code duplication
- **Check for existing similar functionality** before implementing new features
- **Keep files under 200-300 lines** - refactor when larger
- **Avoid mocking data** in dev/prod environments (only for tests)
- **Never overwrite .env files** without confirmation
- **Exhaust existing implementation options** before introducing new patterns

## Environment-Specific Notes

- **Development**: Uses SQLite database, diagnostic tools available
- **Production**: Configured for PostgreSQL (check settings.py)
- **Frontend**: Diagnostic routes only show in development mode

## Authentication Flow

1. User logs in via `/login` → receives JWT access/refresh tokens
2. Tokens stored in localStorage (remember me) or sessionStorage
3. Automatic token refresh on 401 responses
4. Protected routes use `ProtectedRoute` component
5. Logout clears all tokens and redirects to login

## Common Development Tasks

### Adding New Components
1. Create in appropriate feature directory (`components/match/`, etc.)
2. Add to barrel export in `index.ts`
3. Follow naming conventions (PascalCase, descriptive names)
4. Use TypeScript interfaces from `types/` directory

### Backend API Changes
1. Update models in `api/models.py`
2. Create/run migrations
3. Update serializers in `api/serializers.py`
4. Update service layer if needed
5. Update views in `api/views.py`

### Adding New Services
1. Backend: Create service class in `services/` directory
2. Frontend: Add service functions to appropriate file in `services/`
3. Update TypeScript types if needed

## Testing

- Frontend: Uses Vitest (configured in package.json)
- Backend: Django's built-in testing framework
- Test files should be co-located with components being tested

## Branch Structure

- **Main branch**: `clean-code`
- **Current working branch**: `style-proj` (as of last status)
- Use descriptive branch names for features

This application is actively developed with recent focus on UI/UX improvements, performance optimization, and code organization cleanup.