import React, { useState, useEffect, useRef } from 'react';
import { Formik, FormikProps } from 'formik';
import { Box, Stepper, Step, StepLabel, Button, Typography, Paper, FormControl, InputLabel, Select, MenuItem, TextField, Alert, Snackbar, Switch, FormControlLabel, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions, Grid, SelectChangeEvent, RadioGroup, FormControlLabel as MuiFormControlLabel, Radio, Autocomplete, useTheme } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { Match, PlayerMatchStat, ScrimGroup, MatchFormData } from '../../types/match.types';
import { Player } from '../../types/player.types';
import { Team } from '../../types/team.types';
import { api } from '../../services/api.service';
import { useAuth } from '../../context/AuthContext';
import AuthStatus from '../common/AuthStatus';
import DraftForm from './DraftForm';
import { draftService } from '../../services/draftService';
import { Hero } from '../../types/hero.types';
import BoxScoreInput from './BoxScoreInput';
import { formatDuration } from '../../utils/matchUtils';
import { initialMatchValues, matchValidationSchema } from '../../config/matchForm.config';
import { getId } from '../../utils/formUtils';
import MatchDetailsStep from './MatchDetailsStep';
import ReviewStep from './ReviewStep';
import { alpha } from '@mui/material/styles';

// --- NEW: Define a key for session storage ---
const FORM_STATE_KEY = 'matchUploadFormState';
// --- END NEW ---

// --- NEW: Define interface for saved state ---
interface SavedFormState {
    values: MatchFormData;
    activeStep: number;
    includeDraftInfo: boolean | null;
}
// --- END NEW ---

const steps = ['Match Details', 'Player Stats', 'Review'];

// Custom step icon component with gaming-inspired styling
const StepIcon = ({ active, completed, icon }: { active: boolean; completed: boolean; icon: React.ReactNode }) => {
  const theme = useTheme();
  return (
    <Box
      sx={{
        width: 40,
        height: 40,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '50%',
        backgroundColor: completed 
          ? theme.palette.secondary.main 
          : active 
            ? theme.palette.primary.light
            : alpha(theme.palette.primary.light, 0.2),
        boxShadow: active || completed 
          ? `0 0 15px ${alpha(theme.palette.secondary.main, 0.5)}` 
          : 'none',
        color: completed || active ? '#fff' : alpha('#fff', 0.5),
        fontWeight: 'bold',
        border: `2px solid ${completed ? theme.palette.secondary.main : active ? theme.palette.secondary.main : 'transparent'}`,
        transition: 'all 0.3s ease',
      }}
    >
      {icon}
    </Box>
  );
};

// Custom connector component
const StepConnector = ({ active, completed }: { active: boolean; completed: boolean }) => {
  const theme = useTheme();
  return (
    <Box
      sx={{
        flex: 1,
        height: 2,
        backgroundColor: completed 
          ? theme.palette.secondary.main
          : alpha(theme.palette.primary.light, 0.2),
        boxShadow: completed ? `0 0 8px ${alpha(theme.palette.secondary.main, 0.5)}` : 'none',
      }}
    />
  );
};

export const getEmptyPlayerStat = (isOurTeam: boolean): Partial<PlayerMatchStat> => ({
  is_our_team: isOurTeam,
  player_id: undefined,
  ign: '',
  hero_played: null,
  role_played: '',
    kills: 0,
    deaths: 0,
    assists: 0,
  damage_dealt: undefined,
  damage_taken: undefined,
  turret_damage: undefined,
  gold_earned: undefined,
  player_notes: '',
  kda: null,
  medal: null,
});

/**
 * Match payload type for API submission
 */
interface MatchPayload {
  match_date: string | null;
  scrim_type: string;
  game_number: number;
  match_duration: string | null;
  general_notes: string | null;
  mvp: number | null;
  mvp_loss: number | null;
  blue_side_team: number | null;
  red_side_team: number | null;
  our_team: number | null;
  winning_team: number | null;
  score_details?: Record<string, unknown> | null;
  scrim_group?: number | null;
}

/**
 * Player stat payload type for API submission
 */
interface PlayerStatPayload {
  match: number;
  player: number; // Backend API expects 'player', frontend uses 'player_id'
  team: number;
  role_played: string | null;
  hero_played: number;
  kills: number;
  deaths: number;
  assists: number;
  kda: number | null;
  medal: string | null;
  damage_dealt: number | null;
  damage_taken: number | null;
  turret_damage: number | null;
  gold_earned: number | null;
  player_notes: string | null;
  teamfight_participation: number | null;
}

const MatchUploadForm: React.FC = () => {
  const [activeStep, setActiveStep] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const [teams, setTeams] = useState<Team[]>([]);
  const [managedTeams, setManagedTeams] = useState<Team[]>([]);
  const [connectionAlert, setConnectionAlert] = useState<{show: boolean, message: string, severity: 'error' | 'success' | 'info' | 'warning'}>({ show: false, message: '', severity: 'info' });
  const { isAuthenticated } = useAuth();
  const [availableHeroes, setAvailableHeroes] = useState<Hero[]>([]);
  const theme = useTheme();
  
  const [includeDraftInfo, setIncludeDraftInfo] = useState<boolean | null>(null);

  const [newOpponentDialogOpen, setNewOpponentDialogOpen] = useState(false);
  const [newTeam1DialogOpen, setNewTeam1DialogOpen] = useState(false);
  const [newTeam2DialogOpen, setNewTeam2DialogOpen] = useState(false);

  // --- NEW: State to hold loaded initial values ---
  const [loadedInitialValues, setLoadedInitialValues] = useState<MatchFormData | null>(null);
  const [isLoadingInitialValues, setIsLoadingInitialValues] = useState(true);
  // --- END NEW ---
  
  // Add specific loading states for different API operations
  const [isLoadingTeams, setIsLoadingTeams] = useState(false);
  const [isLoadingHeroes, setIsLoadingHeroes] = useState(false);
  const [isCreatingTeam, setIsCreatingTeam] = useState(false);

  const formikRef = useRef<FormikProps<MatchFormData> | null>(null);

  useEffect(() => {
    // --- UPDATED: Load initial values, active step, AND includeDraftInfo from sessionStorage ---
    try {
      const savedStateString = sessionStorage.getItem(FORM_STATE_KEY);
      if (savedStateString) {
        const savedState: SavedFormState = JSON.parse(savedStateString);
        // Basic validation/check if it looks like our saved state structure
        if (savedState && typeof savedState === 'object' && 
            savedState.values && 'match_datetime' in savedState.values && 
            typeof savedState.activeStep === 'number' &&
            (savedState.includeDraftInfo === null || typeof savedState.includeDraftInfo === 'boolean')
        ) {
           console.log("Loaded form state from sessionStorage:", savedState);
           // Merge with defaults to ensure all keys exist, prioritizing saved state
           setLoadedInitialValues({ ...initialMatchValues, ...savedState.values });
           setActiveStep(savedState.activeStep); // Set loaded step
           setIncludeDraftInfo(savedState.includeDraftInfo); // <<<< SET LOADED DRAFT INFO FLAG
        } else {
            console.warn("Invalid data found in sessionStorage, using defaults.");
            setLoadedInitialValues(initialMatchValues);
            setActiveStep(0); // Default step
            setIncludeDraftInfo(null); // Default draft info flag
        }
      } else {
        console.log("No saved form state found, using defaults.");
        setLoadedInitialValues(initialMatchValues);
        setActiveStep(0); // Default step
        setIncludeDraftInfo(null); // Default draft info flag
      }
    } catch (error) {
        console.error("Error reading or parsing sessionStorage:", error);
        setLoadedInitialValues(initialMatchValues);
        setActiveStep(0); // Default step on error
        setIncludeDraftInfo(null); // Default draft info flag on error
    } finally {
        setIsLoadingInitialValues(false);
    }
    // --- END UPDATE ---

    const fetchHeroes = async () => {
      setIsLoadingHeroes(true);
      try {
        const heroes: Hero[] = await draftService.getHeroes();
        setAvailableHeroes(heroes);
      } catch (error) {
        console.error('Error fetching heroes:', error);
        setConnectionAlert({ show: true, message: 'Failed to load hero list.', severity: 'warning' });
      } finally {
        setIsLoadingHeroes(false);
      }
    };
    fetchHeroes();
  }, []);
  
  useEffect(() => {
    const fetchTeams = async () => {
      setIsLoadingTeams(true);
      try {
        const results = await Promise.allSettled([
          api.get<{ count: number, next: string | null, previous: string | null, results: Team[] }>('/api/teams/'),
          api.get<{ count: number, next: string | null, previous: string | null, results: Team[] }>('/api/teams/managed/')
        ]);

        let allTeams: Team[] = [];
        let managed: Team[] = [];
        let fetchError = false;

        if (results[0].status === 'fulfilled') {
            allTeams = results[0].value.data.results || [];
        } else {
            console.error('Error fetching all teams:', results[0].reason);
            fetchError = true;
        }

        if (results[1].status === 'fulfilled') {
            managed = results[1].value.data.results || [];
        } else {
            console.error('Error fetching managed teams:', results[1].reason);
            fetchError = true;
        }
        
        setTeams(allTeams); 
        setManagedTeams(managed);

        if (fetchError) {
            setConnectionAlert({ show: true, message: 'Failed to load some team data. Functionality may be limited.', severity: 'warning' });
        }
        
      } catch (error) {
        console.error('Generic error fetching teams:', error);
        setConnectionAlert({ show: true, message: 'Failed to load essential team data. Please check connection and refresh.', severity: 'error' });
      } finally {
        setIsLoadingTeams(false);
      }
    };
    
    if (isAuthenticated) {
      fetchTeams();
    } else {
        setConnectionAlert({ show: true, message: 'Please log in to manage matches.', severity: 'info' });
    }
  }, [isAuthenticated]);

  const handleNext = () => {
    if (activeStep === 0 && includeDraftInfo === null) {
      setConnectionAlert({ show: true, message: 'Please choose whether to include draft information before proceeding.', severity: 'warning' });
      return;
    }
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleAddNewTeam = async (teamData: Partial<Team>, formik: FormikProps<MatchFormData>, teamType: 'opponent' | 'team1' | 'team2') => {
    setConnectionAlert({ show: false, message: '', severity: 'info' });
    setIsCreatingTeam(true);
    try {
      const response = await api.post<Team>('/api/teams/', {
        team_name: teamData.team_name,
        team_abbreviation: teamData.team_abbreviation,
        team_category: teamData.team_category,
        is_opponent_only: teamType === 'opponent'
      });
      
      const newTeam = response.data;
      
      setTeams(prevTeams => [...prevTeams, newTeam]);
      
      const newTeamIdStr = String(newTeam.team_id);
      if (teamType === 'opponent') {
        formik.setFieldValue('opponent_team', newTeamIdStr);
        formik.setFieldValue('is_new_opponent', false);
        setNewOpponentDialogOpen(false);
      } else if (teamType === 'team1') {
        formik.setFieldValue('team_1', newTeamIdStr);
        formik.setFieldValue('team_1_new', false);
        setNewTeam1DialogOpen(false);
      } else if (teamType === 'team2') {
        formik.setFieldValue('team_2', newTeamIdStr);
        formik.setFieldValue('team_2_new', false);
        setNewTeam2DialogOpen(false);
      }
      
      formik.setFieldValue(`${teamType}_name`, '');
      formik.setFieldValue(`${teamType}_abbreviation`, '');
      formik.setFieldValue(`${teamType}_category`, '');

      setConnectionAlert({ show: true, message: `Team '${newTeam.team_name}' created successfully!`, severity: 'success' });
      
    } catch (error: any) {
      console.error('Error creating team:', error);
       let errorMsg = 'Failed to create team. Please try again.';
        if (error.response && error.response.data) {
            const errors = error.response.data;
             if (typeof errors === 'object') {
                errorMsg = Object.entries(errors)
                    .map(([key, value]) => {
                        if (Array.isArray(value)) return `${key}: ${value.join(', ')}`;
                        if (typeof value === 'object') return `${key}: ${JSON.stringify(value)}`;
                        return `${key}: ${value}`;
                    }).join('; ');
            } else if (typeof errors === 'string') {
                errorMsg = errors;
            }
        }
      setConnectionAlert({ show: true, message: `Team creation failed: ${errorMsg}`, severity: 'error' });
    } finally {
      setIsCreatingTeam(false);
    }
  };
  
  const getTeamName = (teamId: string | undefined): string => {
    if (!teamId) return 'N/A';
    const team = teams.find(t => String(t.team_id) === String(teamId));
    return team ? `${team.team_name} (${team.team_abbreviation})` : 'Unknown Team';
  };

  // Helper to get Hero Name (used by ReviewStep)
  const getHeroName = (heroValue: Hero | Partial<Hero> | string | null | undefined): string => {
    if (!heroValue) return '-';
    if (typeof heroValue === 'string') return heroValue;
    if (typeof heroValue === 'number') return `Hero ID ${heroValue}`; // Fallback
    if (typeof heroValue === 'object' && heroValue !== null && 'name' in heroValue) {
      return heroValue.name || 'Unknown Hero';
    }
    return 'Invalid Hero Data';
  };

  // Helper to navigate steps (used by ReviewStep)
  const navigateToStep = (stepIndex: number) => {
    setActiveStep(stepIndex);
  };

  const handleSubmit = async (values: MatchFormData) => {
    setIsSubmitting(true);
    setConnectionAlert({ show: false, message: '', severity: 'info' });

    const getHeroId = (heroValue: Hero | Partial<Hero> | string | null | undefined): number | undefined => {
        if (typeof heroValue === 'object' && heroValue !== null && heroValue.id) {
            return heroValue.id;
        }
        const id = parseInt(String(heroValue), 10); 
        return !isNaN(id) ? id : undefined;
    };

    const durationString = formatDuration(values.match_duration_hours, values.match_duration_minutes, values.match_duration_seconds);

    // --- UPDATED: Construct payload with ONLY expected backend fields --- 
    let blueTeamIdSubmit: number | null = null;
    let redTeamIdSubmit: number | null = null;
    let ourTeamIdSubmit: number | null = null;
    let winningTeamIdSubmit: number | null = null;

    if (values.is_external_match) {
        blueTeamIdSubmit = getId(values.team_1) ?? null;
        redTeamIdSubmit = getId(values.team_2) ?? null;
        winningTeamIdSubmit = getId(values._temp_winning_team_id) ?? null;
        // Our team ID is null in external matches unless explicitly managed
        // Backend should handle this, but we can set it to null explicitly if needed
        const blueIsManaged = managedTeams.some(t => String(t.team_id) === values.team_1);
        const redIsManaged = managedTeams.some(t => String(t.team_id) === values.team_2);
        if (blueIsManaged && !redIsManaged) ourTeamIdSubmit = blueTeamIdSubmit;
        else if (redIsManaged && !blueIsManaged) ourTeamIdSubmit = redTeamIdSubmit;
        // else if both managed, 'our_team' might be ambiguous, default to null or let backend decide
        else ourTeamIdSubmit = null; 

    } else {
        const ourTeamIdSelected = getId(values.our_team);
        const opponentTeamIdSelected = getId(values.opponent_team);
        ourTeamIdSubmit = ourTeamIdSelected ?? null; // This IS our team

        if (values.team_side === 'BLUE') {
            blueTeamIdSubmit = ourTeamIdSelected ?? null;
            redTeamIdSubmit = opponentTeamIdSelected ?? null;
        } else { // Assumes RED side
            blueTeamIdSubmit = opponentTeamIdSelected ?? null;
            redTeamIdSubmit = ourTeamIdSelected ?? null;
        }
        
        // Determine winning team based on match result relative to 'our_team'
        const winnerId = values.match_result === 'VICTORY' ? ourTeamIdSelected : 
                         values.match_result === 'DEFEAT' ? opponentTeamIdSelected : 
                         null; // Handle cases like DRAW or null result
        winningTeamIdSubmit = winnerId === undefined ? null : winnerId;
    }
    
    // Construct the final payload with only the necessary fields
    const finalPayload: MatchPayload = {
      match_date: values.match_datetime ? new Date(values.match_datetime).toISOString() : null,
      scrim_type: values.scrim_type,
      game_number: values.game_number,
      match_duration: durationString !== '00:00:00' ? durationString : null,
      general_notes: values.general_notes || null,
      mvp: values.blue_side_mvp_id && values.red_side_mvp_id ? 
        // Determine which side is the winner
        winningTeamIdSubmit === blueTeamIdSubmit ? 
          getId(values.blue_side_mvp_id) : 
          getId(values.red_side_mvp_id) : 
        getId(values.mvp_player_id) ?? null,
      mvp_loss: values.blue_side_mvp_id && values.red_side_mvp_id ? 
        // Determine which side is the loser
        winningTeamIdSubmit === blueTeamIdSubmit ? 
          getId(values.red_side_mvp_id) : 
          getId(values.blue_side_mvp_id) : 
        getId(values.mvp_loss_player_id) ?? null,
      blue_side_team: blueTeamIdSubmit,
      red_side_team: redTeamIdSubmit,
      our_team: ourTeamIdSubmit, // Explicitly set our_team based on logic above
      winning_team: winningTeamIdSubmit,
      // score_details: null, // Explicitly null if not used, or construct if needed
      // scrim_group: null, // Explicitly null if not used
      // match_outcome: is derived on backend based on winning_team and our_team
    };
    // --- END UPDATE ---

    console.log("DEBUG: Calculated blueTeamIdSubmit:", blueTeamIdSubmit);
    console.log("DEBUG: Calculated redTeamIdSubmit:", redTeamIdSubmit);
    console.log("DEBUG: values.team_players:", JSON.stringify(values.team_players));
    console.log("DEBUG: values.enemy_players:", JSON.stringify(values.enemy_players));

    console.log("Prepared match data for API:", finalPayload);

    try {
      // --- UPDATED: Use finalPayload --- 
      const matchResponse = await api.post<{match_id: number, message: string}>('/api/matches/', finalPayload); 
      // --- END UPDATE ---
      const createdMatch = matchResponse.data;
      const matchId = createdMatch.match_id;
      console.log("Match created:", createdMatch); // Contains only match_id and message
      setConnectionAlert({ show: true, message: `Match (ID: ${matchId}) created successfully.`, severity: 'success' });

      // --- UPDATED: Use blueTeamIdSubmit and redTeamIdSubmit for team_id --- 
      const blueSideStats = values.team_players.map((p) => ({ ...p, is_blue_side: true, team_id: blueTeamIdSubmit }));
      const redSideStats = values.enemy_players.map((p) => ({ ...p, is_blue_side: false, team_id: redTeamIdSubmit }));
      const allPlayerStatsInput = [...blueSideStats, ...redSideStats];

      console.log("DEBUG: allPlayerStatsInput before filter:", JSON.stringify(allPlayerStatsInput)); // Log before filter

      const playerStatPromises = allPlayerStatsInput
          // Filter should now work correctly as team_id is populated
          // Use id consistently
          .filter(stat => 
              getId(stat.player_id) && 
              (typeof stat.hero_played === 'object' && stat.hero_played !== null && typeof stat.hero_played.id === 'number') && 
              stat.team_id
          ) 
          .map(async (stat) => {
            const playerId = getId(stat.player_id)!;
            // Get heroId consistently using id
            const heroId = (typeof stat.hero_played === 'object' && stat.hero_played !== null) ? stat.hero_played.id : undefined;
            const teamId = stat.team_id!; // Now correctly populated

            // Ensure heroId was found before proceeding
            if (heroId === undefined) {
              console.error("Could not determine hero ID for stat:", stat);
              return Promise.reject("Invalid hero data"); // Skip this stat
            }

            // Ensure payload keys match PlayerMatchStatSerializer writeable fields/model fields
            const playerStatPayload: PlayerStatPayload = {
              match: matchId,
              player: playerId,
              team: teamId,
              role_played: stat.role_played || null,
              hero_played: heroId,
              kills: stat.kills ?? 0,
              deaths: stat.deaths ?? 0,
              assists: stat.assists ?? 0,
              kda: stat.kda ?? null,
              medal: stat.medal || null,
              damage_dealt: stat.damage_dealt ?? null,
              damage_taken: stat.damage_taken ?? null,
              turret_damage: stat.turret_damage ?? null,
              gold_earned: stat.gold_earned ?? null,
              player_notes: stat.player_notes || null,
              teamfight_participation: stat.teamfight_participation ?? null
            };
            console.log("Submitting player stat:", playerStatPayload);
            // Endpoint should now exist
            return api.post<PlayerMatchStat>('/api/player-stats/', playerStatPayload);
    });

    if (playerStatPromises.length > 0) {
        const statResults = await Promise.allSettled(playerStatPromises);
    console.log("Player stat submission results:", statResults);
        const failedStats = statResults.filter(r => r.status === 'rejected');
        if (failedStats.length > 0) {
            setConnectionAlert({ show: true, message: `Failed to submit ${failedStats.length} player stats.`, severity: 'warning' });
        } else {
             setConnectionAlert({ show: true, message: 'All player stats submitted successfully.', severity: 'success' });
        }
    } else {
         setConnectionAlert({ show: true, message: 'No player stats to submit.', severity: 'success' });
    }
    
    setTimeout(() => {
    navigate('/matches'); 
    }, 1500);

    console.log("Match submitted successfully, clearing saved state.");
    sessionStorage.removeItem(FORM_STATE_KEY); // Clear saved state
    setActiveStep(0); // Reset to first step for potential new entry

  } catch (err: any) {
    console.error("Error submitting match:", err);
    let apiError = 'Failed to submit match data.';
    if (err.response && err.response.data) {
      const errors = err.response.data;
      if (typeof errors === 'object') {
        apiError = Object.entries(errors).map(([key, value]) => {
            if (Array.isArray(value)) return `${key}: ${value.join(', ')}`;
            if (typeof value === 'object') return `${key}: ${JSON.stringify(value)}`;
            return `${key}: ${value}`;
        }).join('; ');
      } else if (typeof errors === 'string') { 
          apiError = errors; 
      }
    }
    setConnectionAlert({ show: true, message: `Submission failed: ${apiError}`, severity: 'error' });
  } finally {
    setIsSubmitting(false);
  }
};

  const renderStepContent = (step: number, formikProps: FormikProps<MatchFormData>) => {
    const { values, setFieldValue } = formikProps;
    
    switch (step) {
      case 0:
        return (
            <MatchDetailsStep 
                formik={formikProps} 
                teams={teams} 
                managedTeams={managedTeams}
                getTeamName={getTeamName}
                handleAddNewTeam={(teamData, teamType) => handleAddNewTeam(teamData, formikProps, teamType)}
                newOpponentDialogOpen={newOpponentDialogOpen}
                setNewOpponentDialogOpen={setNewOpponentDialogOpen}
                newTeam1DialogOpen={newTeam1DialogOpen}
                setNewTeam1DialogOpen={setNewTeam1DialogOpen}
                newTeam2DialogOpen={newTeam2DialogOpen}
                setNewTeam2DialogOpen={setNewTeam2DialogOpen}
                includeDraftInfo={includeDraftInfo}
                setIncludeDraftInfo={setIncludeDraftInfo}
            />
        );
      case 1:
        // Determine team labels based on match type
        let blueTeamLabel = "Blue Side";
        let redTeamLabel = "Red Side";

        if (values.is_external_match) {
            const blueName = getTeamName(values.team_1); const redName = getTeamName(values.team_2);
            if (blueName !== 'N/A' && blueName !== 'Unknown Team') blueTeamLabel = blueName;
            if (redName !== 'N/A' && redName !== 'Unknown Team') redTeamLabel = redName;
        } else {
            const ourName = getTeamName(values.our_team); const oppName = getTeamName(values.opponent_team);
            if (values.team_side === 'BLUE') {
                if (ourName !== 'N/A' && ourName !== 'Unknown Team') blueTeamLabel = `${ourName} (Our Team)`; else blueTeamLabel = "Our Team (Blue)";
                if (oppName !== 'N/A' && oppName !== 'Unknown Team') redTeamLabel = `${oppName} (Opponent)`; else redTeamLabel = "Opponent (Red)";
            } else if (values.team_side === 'RED') {
                if (oppName !== 'N/A' && oppName !== 'Unknown Team') blueTeamLabel = `${oppName} (Opponent)`; else blueTeamLabel = "Opponent (Blue)";
                if (ourName !== 'N/A' && ourName !== 'Unknown Team') redTeamLabel = `${ourName} (Our Team)`; else redTeamLabel = "Our Team (Red)";
            }
        }

        return (
          <BoxScoreInput
            formik={formikProps}
            availableHeroes={availableHeroes}
            team1Label={blueTeamLabel}
            team2Label={redTeamLabel}
            includeDraftInfo={includeDraftInfo ?? false}
          />
        );
      case 2:
        return (
            <ReviewStep 
                values={values} 
                getTeamName={getTeamName} 
                getHeroName={getHeroName} 
                includeDraftInfo={includeDraftInfo}
                navigateToStep={navigateToStep} 
                onBack={handleBack} 
                onSubmit={formikProps.submitForm}
            />
        );
      default: return <Typography>Unknown Step</Typography>;
    }
  };

  // --- Helper function to save form state including active step and draft flag ---
  const saveFormState = (values: MatchFormData, step: number, draftFlag: boolean | null) => {
    try {
      // Make a simpler copy to avoid circular references
      const simplifiedValues = JSON.parse(JSON.stringify({
        ...values,
        // Clear out complex objects that might cause issues
        players: [] // Don't need to store the full players list
      }));
      
      const stateToSave: SavedFormState = { 
        values: simplifiedValues, 
        activeStep: step, 
        includeDraftInfo: draftFlag 
      };
      
      sessionStorage.setItem(FORM_STATE_KEY, JSON.stringify(stateToSave));
    } catch (error) {
      console.error("Error saving form state to sessionStorage:", error);
      
      // Only show alerts outside of development
      const isDevelopment = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      if (!isDevelopment) {
        alert('There was an issue saving your form progress. Please complete the form in one session.');
      }
    }
  };

  // --- UPDATED: FormikPersistence component now also depends on active step and includeDraftInfo ---
  const FormikPersistence = (props: { 
      formik: FormikProps<MatchFormData>; 
      currentStep: number; 
      draftFlag: boolean | null;
  }) => {
    const { values } = props.formik;
    const { currentStep, draftFlag } = props; // Get step and draft flag

    useEffect(() => {
        saveFormState(values, currentStep, draftFlag);
    }, [values, currentStep, draftFlag]);

    return null; // This component doesn't render anything itself
  };
  // --- END UPDATE ---

  if (!isAuthenticated) {
       return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
                 <Paper elevation={3} sx={{ p: 4 }}>
                    <Typography variant="h6" gutterBottom>Authentication Required</Typography>
                    <Typography>Please log in to access the match upload form.</Typography>
                    <Button variant="contained" sx={{ mt: 2 }} onClick={() => navigate('/login')}>Go to Login</Button>
                 </Paper>
                  <Snackbar open={connectionAlert.show} autoHideDuration={6000} onClose={() => setConnectionAlert({...connectionAlert, show: false})}>
                    <Alert onClose={() => setConnectionAlert({...connectionAlert, show: false})} severity={connectionAlert.severity} sx={{ width: '100%' }}>
                        {connectionAlert.message}
                    </Alert>
                 </Snackbar>
                 <Box sx={{ position: 'absolute', top: 16, right: 16 }}><AuthStatus /></Box>
            </Box>
       );
  }
  
  if (isSubmitting && teams.length === 0) {
        return (
             <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
                <CircularProgress />
                <Typography sx={{ ml: 2 }}>Loading essential data...</Typography>
             </Box>
        );
   }

  // --- UPDATED: Render Formik only after loading initial values ---
  if (isLoadingInitialValues) {
      return <CircularProgress />; // Or some other loading indicator
  }
  // --- END UPDATE ---

  return (
    <Box sx={{ width: '100%' }}>
      {!isAuthenticated ? <AuthStatus /> : (
        <Formik
          initialValues={loadedInitialValues || initialMatchValues}
          validationSchema={matchValidationSchema}
          onSubmit={handleSubmit}
          innerRef={formikRef}
        >
          {(formikProps) => {
            return (
              <Box component="form" onSubmit={formikProps.handleSubmit}>
                {/* Stepper component with enhanced styling */}
                <Paper 
                  elevation={2} 
                  sx={{ 
                    p: 3, 
                    mb: 4, 
                    backgroundColor: alpha(theme.palette.primary.dark, 0.6),
                    borderRadius: '8px',
                    position: 'relative',
                    overflow: 'hidden',
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '3px',
                      background: `linear-gradient(90deg, ${theme.palette.secondary.main}, ${theme.palette.primary.light})`,
                      opacity: 0.7,
                      zIndex: 1,
                    }
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    {steps.map((label, index) => (
                      <React.Fragment key={label}>
                        {/* Step with custom icon */}
                        <Box 
                          sx={{ 
                            display: 'flex', 
                            flexDirection: 'column', 
                            alignItems: 'center',
                            cursor: index < activeStep ? 'pointer' : 'default',
                          }}
                          onClick={() => index < activeStep && navigateToStep(index)}
                        >
                          <StepIcon 
                            active={index === activeStep} 
                            completed={index < activeStep}
                            icon={index + 1}
                          />
                          <Typography 
                            variant="caption" 
                            sx={{ 
                              mt: 1, 
                              color: index === activeStep 
                                ? theme.palette.secondary.main 
                                : index < activeStep 
                                  ? theme.palette.text.primary 
                                  : alpha(theme.palette.text.primary, 0.5),
                              fontWeight: index === activeStep ? 600 : 400,
                            }}
                          >
                            {label}
                          </Typography>
                        </Box>
                        
                        {/* Connector between steps */}
                        {index < steps.length - 1 && (
                          <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', mx: 1 }}>
                            <StepConnector 
                              active={index === activeStep} 
                              completed={index < activeStep} 
                            />
                          </Box>
                        )}
                      </React.Fragment>
                    ))}
                  </Box>
                  
                  {/* Auto-save indicator */}
                  <Box sx={{ 
                    display: 'flex', 
                    justifyContent: 'flex-end', 
                    alignItems: 'center',
                    mt: 1,
                  }}>
                    <Typography 
                      variant="caption" 
                      sx={{ 
                        color: alpha(theme.palette.text.primary, 0.7),
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      <Box 
                        component="span" 
                        sx={{ 
                          width: 8, 
                          height: 8, 
                          borderRadius: '50%', 
                          backgroundColor: theme.palette.success.main,
                          boxShadow: `0 0 5px ${theme.palette.success.main}`,
                          display: 'inline-block',
                          mr: 1,
                        }} 
                      />
                      Auto-saving enabled
                    </Typography>
                  </Box>
                </Paper>

                {/* Form content */}
                {renderStepContent(activeStep, formikProps)}
                <FormikPersistence formik={formikProps} currentStep={activeStep} draftFlag={includeDraftInfo} />
                
                {/* Navigation buttons */}
                <Box sx={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  mt: 3,
                  pt: 2,
                  borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`
                }}>
                  <Button
                    color="secondary"
                    variant="outlined"
                    disabled={activeStep === 0 || isSubmitting}
                    onClick={handleBack}
                    sx={{ 
                      minWidth: 100,
                      borderWidth: 2,
                      '&:hover': {
                        borderWidth: 2,
                        backgroundColor: alpha(theme.palette.secondary.main, 0.1)
                      }
                    }}
                  >
                    Back
                  </Button>
                  
                  {activeStep === steps.length - 1 ? (
                    <Button 
                      variant="contained" 
                      color="secondary"
                      onClick={() => formikProps.handleSubmit()}
                      disabled={isSubmitting || formikProps.isSubmitting}
                      sx={{ 
                        minWidth: 150,
                        fontWeight: 'bold',
                        boxShadow: `0 4px 14px ${alpha(theme.palette.secondary.main, 0.4)}`
                      }}
                    >
                      {isSubmitting ? (
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <CircularProgress size={20} color="inherit" sx={{ mr: 1 }} />
                          <span>Submitting...</span>
                        </Box>
                      ) : 'Submit Match'}
                    </Button>
                  ) : (
                    <Button
                      variant="contained"
                      color="secondary"
                      onClick={handleNext}
                      disabled={isSubmitting || formikProps.isSubmitting}
                      sx={{ 
                        minWidth: 100,
                        fontWeight: 'bold',
                        boxShadow: `0 4px 14px ${alpha(theme.palette.secondary.main, 0.4)}`
                      }}
                    >
                      Next
                    </Button>
                  )}
                </Box>
                
                {/* Alert overlay */}
                <Snackbar 
                  open={connectionAlert.show}
                  onClose={() => setConnectionAlert({...connectionAlert, show: false})}
                  anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                  autoHideDuration={6000}
                >
                  <Alert severity={connectionAlert.severity} sx={{ width: '100%' }}>{connectionAlert.message}</Alert>
                </Snackbar>
              </Box>
            );
          }}
        </Formik>
      )}
    </Box>
  );
};

export default MatchUploadForm;