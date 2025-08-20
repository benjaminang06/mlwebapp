import React, { useState, useEffect } from 'react';
import { Box, Grid, TextField, Autocomplete, Typography, Paper, Select, MenuItem, FormControl, InputLabel, CircularProgress, Alert, IconButton, SelectChangeEvent, createFilterOptions } from '@mui/material';
import { FormikProps, useFormikContext, getIn } from 'formik';
import { MatchFormData, PlayerMatchStat } from '../../types/match.types';
import { Player } from '../../types/player.types';
import { Hero } from '../../types/hero.types';
import { Team } from '../../types/team.types';
import { api } from '../../services/api.service';
import { getEmptyPlayerStat } from '../../utils/playerUtils';
// Import Icons
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import AddNewPlayerDialog from './AddNewPlayerDialog';
import { addPlayerToTeam } from '../../services/player.service';

// Mirror ROLE_CHOICES from backend model - Filtered to player roles
const ROLE_CHOICES = [
  { value: 'JUNGLER', label: 'Jungler' }, { value: 'MID', label: 'Mid Laner' },
  { value: 'ROAMER', label: 'Roamer' }, { value: 'EXP', label: 'Exp Laner' },
  { value: 'GOLD', label: 'Gold Laner' },
];

// Define Medal Choices
const MEDAL_CHOICES = [
    { value: 'GOLD', label: 'Gold' },
    { value: 'SILVER', label: 'Silver' },
    { value: 'BRONZE', label: 'Bronze' },
];

interface BoxScoreInputProps {
  formik: FormikProps<MatchFormData>;
  availableHeroes?: Hero[];
  team1Label: string;
  team2Label: string;
  includeDraftInfo: boolean;
}

const BoxScoreInput: React.FC<BoxScoreInputProps> = ({ 
  formik,
  availableHeroes,
  team1Label,
  team2Label,
  includeDraftInfo,
}) => {

  const { values, handleChange, handleBlur, setFieldValue } = useFormikContext<MatchFormData>();

  // --- Roster Fetching Logic (Moved from RosterManager) ---
  const [blueSideRoster, setBlueSideRoster] = useState<Player[]>([]);
  const [redSideRoster, setRedSideRoster] = useState<Player[]>([]);
  const [rosterLoading, setRosterLoading] = useState<Record<string, boolean>>({});
  const [rosterError, setRosterError] = useState<string | null>(null);
  // State for Add Player Dialog
  const [isAddPlayerDialogOpen, setIsAddPlayerDialogOpen] = useState(false);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [isDialogSubmitting, setIsDialogSubmitting] = useState(false);
  const [newPlayerData, setNewPlayerData] = useState<{
    ign: string;
    teamId: string;
    teamName: string;
    rosterIndex: number;
    fieldPrefix: 'team_players' | 'enemy_players';
  } | null>(null);

  const fetchTeamRoster = async (teamId: string | undefined): Promise<Player[]> => {
    console.log(`[BoxScoreInput] Attempting to fetch roster for team ID: ${teamId}`);
    if (!teamId) {
        console.log(`[BoxScoreInput] No team ID provided, skipping fetch.`);
        return [];
    }
    setRosterLoading(prev => ({ ...prev, [teamId]: true }));
    try {
        const response = await api.get<Player[] | { results: Player[] }>(`/api/teams/${teamId}/players/`);
        console.log(`[BoxScoreInput] Raw API response for team ${teamId}:`, response.data);
        const roster = Array.isArray(response.data) ? response.data : response.data.results || [];
        console.log(`[BoxScoreInput] Extracted roster for team ${teamId}:`, roster);
        setRosterLoading(prev => ({ ...prev, [teamId]: false }));
        return roster;
    } catch (error) {
        console.error(`[BoxScoreInput] Error fetching roster for team ${teamId}:`, error);
        setRosterError(`Failed to load roster for team ${teamId}.`);
        setRosterLoading(prev => ({ ...prev, [teamId]: false }));
        return [];
    }
  };

  // Effect to fetch rosters when relevant team IDs change
  useEffect(() => {
      console.log('[BoxScoreInput] Team selection changed, determining IDs...');
      let blueTeamId: string | undefined;
      let redTeamId: string | undefined;

      if (values.is_external_match) {
          blueTeamId = values.team_1;
          redTeamId = values.team_2;
      } else {
          if (values.team_side === 'BLUE') {
              blueTeamId = values.our_team;
              redTeamId = values.opponent_team;
          } else if (values.team_side === 'RED') {
              blueTeamId = values.opponent_team;
              redTeamId = values.our_team;
          }
      }

      setRosterError(null); // Clear previous errors

      const fetchBlue = async () => {
          const blueRoster = await fetchTeamRoster(blueTeamId);
          setBlueSideRoster(blueRoster);
      };
      const fetchRed = async () => {
           const redRoster = await fetchTeamRoster(redTeamId);
           setRedSideRoster(redRoster);
      };

      fetchBlue();
      fetchRed();

  }, [values.is_external_match, values.team_1, values.team_2, values.our_team, values.opponent_team, values.team_side]);

  // Effect for clearing/pre-populating player slots
  useEffect(() => {
      console.log('[BoxScoreInput] Rosters changed, attempting to populate slots...');
      console.log('[BoxScoreInput] Available heroes prop:', availableHeroes);

      let blueTeamId: string | undefined;
      let redTeamId: string | undefined;

      // Re-determine IDs for context
      if (values.is_external_match) { blueTeamId = values.team_1; redTeamId = values.team_2; }
      else { blueTeamId = (values.team_side === 'BLUE' ? values.our_team : values.opponent_team); redTeamId = (values.team_side === 'RED' ? values.our_team : values.opponent_team); }

      const processPlayerSlot = (index: number, teamId: string | undefined, roster: Player[], fieldPrefix: 'team_players' | 'enemy_players') => {
          const side = fieldPrefix === 'team_players' ? 'Blue' : 'Red';
          const player = teamId ? roster[index] : undefined;
          const isOurTeamFlag = (values.is_external_match ? false : (fieldPrefix === 'team_players' && values.team_side === 'BLUE') || (fieldPrefix === 'enemy_players' && values.team_side === 'RED'));
          const baseEmptyStat = getEmptyPlayerStat(isOurTeamFlag);

          if (player) {
              setFieldValue(`${fieldPrefix}[${index}].ign`, player.current_ign || '');
              setFieldValue(`${fieldPrefix}[${index}].player_id`, player.player_id);
              setFieldValue(`${fieldPrefix}[${index}].role_played`, player.primary_role || '');
              // Keep other fields as default ONLY IF they are currently empty/default
              if(!values[fieldPrefix]?.[index]?.kills) setFieldValue(`${fieldPrefix}[${index}].kills`, baseEmptyStat.kills);
              if(!values[fieldPrefix]?.[index]?.deaths) setFieldValue(`${fieldPrefix}[${index}].deaths`, baseEmptyStat.deaths);
              if(!values[fieldPrefix]?.[index]?.assists) setFieldValue(`${fieldPrefix}[${index}].assists`, baseEmptyStat.assists);
              if(!values[fieldPrefix]?.[index]?.kda) setFieldValue(`${fieldPrefix}[${index}].kda`, baseEmptyStat.kda);
              if(!values[fieldPrefix]?.[index]?.medal) setFieldValue(`${fieldPrefix}[${index}].medal`, baseEmptyStat.medal);
              if(!values[fieldPrefix]?.[index]?.damage_dealt) setFieldValue(`${fieldPrefix}[${index}].damage_dealt`, baseEmptyStat.damage_dealt);
              if(!values[fieldPrefix]?.[index]?.damage_taken) setFieldValue(`${fieldPrefix}[${index}].damage_taken`, baseEmptyStat.damage_taken);
              if(!values[fieldPrefix]?.[index]?.turret_damage) setFieldValue(`${fieldPrefix}[${index}].turret_damage`, baseEmptyStat.turret_damage);
              if(!values[fieldPrefix]?.[index]?.gold_earned) setFieldValue(`${fieldPrefix}[${index}].gold_earned`, baseEmptyStat.gold_earned);
              if(!values[fieldPrefix]?.[index]?.player_notes) setFieldValue(`${fieldPrefix}[${index}].player_notes`, baseEmptyStat.player_notes);
              setFieldValue(`${fieldPrefix}[${index}].is_our_team`, isOurTeamFlag);
              setFieldValue(`${fieldPrefix}[${index}].is_blue_side`, fieldPrefix === 'team_players');
          } else {
              if (getIn(values, `${fieldPrefix}[${index}].player_id`)) {
                  setFieldValue(`${fieldPrefix}[${index}].player_id`, null);
                  setFieldValue(`${fieldPrefix}[${index}].ign`, '');
                  setFieldValue(`${fieldPrefix}[${index}].role_played`, '');
              }
              setFieldValue(`${fieldPrefix}[${index}].is_our_team`, isOurTeamFlag);
              setFieldValue(`${fieldPrefix}[${index}].is_blue_side`, fieldPrefix === 'team_players');
          }
      };

      // Only run population if rosters have loaded to avoid clearing fields unnecessarily
      if (!Object.values(rosterLoading).some(Boolean)) { 
          for (let i = 0; i < 5; i++) {
              processPlayerSlot(i, blueTeamId, blueSideRoster, 'team_players');
              processPlayerSlot(i, redTeamId, redSideRoster, 'enemy_players');
          }
      }

  }, [blueSideRoster, redSideRoster, values.is_external_match, values.team_side, values.our_team, values.opponent_team, values.team_1, values.team_2, setFieldValue, rosterLoading]); 

  // Hero Filtering Functions (Conditionally include bans)
  const getAvailableHeroesForSlot = (currentHeroForThisSlot: Hero | null): Hero[] => {
    if (!availableHeroes) {
      console.log('[BoxScoreInput] No heroes available');
      return [];
    }
    
    console.log('[BoxScoreInput] Total heroes available before filtering:', availableHeroes.length);
    
    // Get current hero ID for comparison
    const currentHeroId = currentHeroForThisSlot?.id;
    
    const usedHeroIds = new Set<number>();
    
    // Add used heroes from team players
    if (values.team_players) {
      values.team_players.forEach(player => {
        if (player?.hero_played) {
          // Handle both object and primitive ID formats
          const heroId = typeof player.hero_played === 'object' 
            ? player.hero_played.id 
            : (typeof player.hero_played === 'number' ? player.hero_played : null);
            
          if (heroId && heroId !== currentHeroId) {
            usedHeroIds.add(heroId);
          }
        }
      });
    }
    
    // Add used heroes from enemy players
    if (values.enemy_players) {
      values.enemy_players.forEach(player => {
        if (player?.hero_played) {
          // Handle both object and primitive ID formats
          const heroId = typeof player.hero_played === 'object' 
            ? player.hero_played.id 
            : (typeof player.hero_played === 'number' ? player.hero_played : null);
            
          if (heroId && heroId !== currentHeroId) {
            usedHeroIds.add(heroId);
          }
        }
      });
    }
    
    // Add banned heroes if draft info is included
    if (includeDraftInfo) {
      // Add banned heroes from blue side
      if (values.blueBans) {
        values.blueBans.forEach(ban => {
          if (ban) {
            // Handle both object and primitive ID formats
            const heroId = typeof ban === 'object' 
              ? ban.id 
              : (typeof ban === 'number' ? ban : null);
              
            if (heroId && heroId !== currentHeroId) {
              usedHeroIds.add(heroId);
            }
          }
        });
      }
      
      // Add banned heroes from red side
      if (values.redBans) {
        values.redBans.forEach(ban => {
          if (ban) {
            // Handle both object and primitive ID formats
            const heroId = typeof ban === 'object' 
              ? ban.id 
              : (typeof ban === 'number' ? ban : null);
              
            if (heroId && heroId !== currentHeroId) {
              usedHeroIds.add(heroId);
            }
          }
        });
      }
    }
    
    console.log('[BoxScoreInput] Used hero IDs:', Array.from(usedHeroIds));
    
    // Filter out used heroes
    const filteredHeroes = availableHeroes.filter(hero => !usedHeroIds.has(hero.id));
    console.log('[BoxScoreInput] Total heroes available after filtering:', filteredHeroes.length);
    console.log('[BoxScoreInput] Sample of available heroes:', filteredHeroes.slice(0, 3));
    
    return filteredHeroes;
  };

  const getMaxBans = (format: 'THREE_BANS' | 'FIVE_BANS'): number => {
    return format === 'THREE_BANS' ? 3 : 5;
  };

  // Define Filter Options for Player Autocomplete
  type PlayerOptionType = Player | { isAddNew?: boolean; ign: string; player_id?: number };
  const filter = createFilterOptions<PlayerOptionType>();

  const renderTeamBoxScore = (teamLabel: string, fieldNamePrefix: 'team_players' | 'enemy_players', roster: Player[]) => {
    const teamPlayers = values[fieldNamePrefix] || [];
    
    // Calculate used pick orders for this team
    const getUsedPickOrders = (currentIndex: number): Set<number> => {
        const usedOrders = new Set<number>();
        teamPlayers.forEach((player, index) => {
            if (index !== currentIndex && player?.pick_order && player.pick_order >= 1 && player.pick_order <= 5) {
                usedOrders.add(player.pick_order);
            }
        });
        return usedOrders;
    };

    // Determine team ID for context in Autocomplete
    let currentTeamId: string | undefined;
    if (fieldNamePrefix === 'team_players') { // Blue Side
        if (values.is_external_match) { currentTeamId = values.team_1; }
        else { currentTeamId = (values.team_side === 'BLUE' ? values.our_team : values.opponent_team); }
    } else { // Red Side
        if (values.is_external_match) { currentTeamId = values.team_2; }
        else { currentTeamId = (values.team_side === 'RED' ? values.our_team : values.opponent_team); }
    }

    // Adjusted Widths
    const pickColWidth = includeDraftInfo ? 0.5 : 0;
    const mvpColWidth = 0.4; 
    const remainingWidth = 12 - pickColWidth - mvpColWidth;
    
    // Distribution
    const colWidths = {
      pick: pickColWidth,
      ign: remainingWidth * 0.17, // Player
      role: remainingWidth * 0.09, // Role
      hero: remainingWidth * 0.17, // Hero
      k: remainingWidth * 0.045, // K (slightly reduced)
      d: remainingWidth * 0.045, // D (slightly reduced)
      a: remainingWidth * 0.045, // A (slightly reduced)
      gold: remainingWidth * 0.05, // Gold Earned
      dmg: remainingWidth * 0.08, // DMG Dealt
      dmgTaken: remainingWidth * 0.075, // DMG Taken (slightly reduced)
      turretDmg: remainingWidth * 0.075, // Turret DMG (slightly reduced)
      kda: remainingWidth * 0.065, // KDA (slightly reduced)
      medal: remainingWidth * 0.06, // Medal
      mvpCol: mvpColWidth,
    };

    return (
      <Grid item xs={12} sx={{ mb: 3 }}>
        <Typography variant="subtitle1" gutterBottom align="center">{teamLabel}</Typography>
        <Paper elevation={2} sx={{ px: 1, pt: 0.5, pb: 1 }}>
          {/* Header Row */}
          <Grid container spacing={1} sx={{ pb: 0.5, borderBottom: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
             {includeDraftInfo && (
                <Grid item xs={colWidths.pick}><Typography variant="caption">Pick</Typography></Grid>
             )}
             <Grid item xs={colWidths.ign}><Typography variant="caption">Player</Typography></Grid>
             <Grid item xs={colWidths.role}><Typography variant="caption">Role</Typography></Grid>
             <Grid item xs={colWidths.hero}><Typography variant="caption">Hero</Typography></Grid>
             <Grid item xs={colWidths.k}><Typography variant="caption">K</Typography></Grid>
             <Grid item xs={colWidths.d}><Typography variant="caption">D</Typography></Grid>
             <Grid item xs={colWidths.a}><Typography variant="caption">A</Typography></Grid>
             <Grid item xs={colWidths.gold}><Typography variant="caption">Gold Earned</Typography></Grid>
             <Grid item xs={colWidths.dmg}><Typography variant="caption">DMG Dealt</Typography></Grid>
             <Grid item xs={colWidths.dmgTaken}><Typography variant="caption">DMG Tkn</Typography></Grid>
             <Grid item xs={colWidths.turretDmg}><Typography variant="caption">Turret Dmg</Typography></Grid>
             <Grid item xs={colWidths.kda}><Typography variant="caption">KDA</Typography></Grid>
             <Grid item xs={colWidths.medal}><Typography variant="caption">Medal</Typography></Grid>
             <Grid item xs={colWidths.mvpCol}><Typography variant="caption">MVP</Typography></Grid>
          </Grid>

          {/* Player Data Rows */}
          {Array.from({ length: 5 }).map((_, index) => {
            const playerFieldName = `${fieldNamePrefix}[${index}]`;
            const playerValues = getIn(values, playerFieldName) || {};
            
            const selectedPlayerObject = roster.find(p => p.player_id === getIn(playerValues, 'player_id')) || null;
            const selectedHero = getIn(playerValues, 'hero_played') || null;
            const roleFieldName = `${playerFieldName}.role_played`;
            const medalFieldName = `${playerFieldName}.medal`;
            const kdaFieldName = `${playerFieldName}.kda`;
            const pickOrderFieldName = `${playerFieldName}.pick_order`;

            return (
              <Grid container spacing={1} key={`${fieldNamePrefix}-${index}`} sx={{ mt: 0.5 }} alignItems="center">
                {/* Pick Order Input (Conditional) */} 
                {includeDraftInfo && (
                   <Grid item xs={colWidths.pick}>
                     <FormControl fullWidth size="small">
                         <Select
                             id={`${fieldNamePrefix}-${index}-pick-order`}
                             name={pickOrderFieldName}
                             value={getIn(playerValues, 'pick_order') || ''}
                             displayEmpty
                             onChange={(event: SelectChangeEvent<string | number>) => {
                                 const value = event.target.value;
                                 const pickOrderValue = value === '' ? null : Number(value);
                                 setFieldValue(pickOrderFieldName, pickOrderValue);
                             }}
                             sx={{ textAlign: 'center' }}
                         >
                             <MenuItem value="">
                                 <em>-</em>
                             </MenuItem>
                             {[1, 2, 3, 4, 5].map((order) => {
                                 const usedOrders = getUsedPickOrders(index);
                                 const isDisabled = usedOrders.has(order);
                                 const currentPickOrder = getIn(playerValues, 'pick_order');
                                 const shouldDisable = isDisabled && currentPickOrder !== order;
                                 return (
                                     <MenuItem key={order} value={order} disabled={shouldDisable}>
                                         {order}
                                     </MenuItem>
                                 );
                             })}
                         </Select>
                     </FormControl>
                   </Grid>
                )}
                {/* Player (IGN) Autocomplete */}
                <Grid item xs={colWidths.ign}>
                   <Autocomplete
                        freeSolo
                        options={roster}
                        value={selectedPlayerObject}
                        filterOptions={(options, params) => {
                          const filtered = filter(options, params);
                          const { inputValue } = params;
                          const isExisting = options.some(option => inputValue === option.current_ign);
                          if (inputValue !== '' && !isExisting) {
                            filtered.push({ isAddNew: true, ign: inputValue });
                          }
                          return filtered;
                        }}
                        getOptionLabel={(option) => {
                           if (typeof option === 'string') { return option; }
                           if ((option as any).isAddNew) {
                              return `Add "${(option as any).ign}"`;
                           }
                           return option.current_ign || '';
                         }}
                        isOptionEqualToValue={(option, value) => {
                          if (!value || !option) return false;
                          return option.player_id === value.player_id;
                        }}
                        onChange={(event, newValue) => {
                            console.log(`[BoxScoreInput Player onChange ${fieldNamePrefix}[${index}]]`, { newValue });
                            
                            if (typeof newValue === 'string') {
                              if (currentTeamId && newValue.trim()) {
                                  setNewPlayerData({ 
                                    ign: newValue.trim(), 
                                    teamId: currentTeamId, 
                                    teamName: teamLabel, 
                                    rosterIndex: index, 
                                    fieldPrefix: fieldNamePrefix 
                                  });
                                  setIsAddPlayerDialogOpen(true);
                              }
                            } else if (newValue && (newValue as any).isAddNew) {
                              if (currentTeamId) {
                                setNewPlayerData({ 
                                  ign: (newValue as any).ign, 
                                  teamId: currentTeamId, 
                                  teamName: teamLabel, 
                                  rosterIndex: index, 
                                  fieldPrefix: fieldNamePrefix 
                                });
                                setIsAddPlayerDialogOpen(true);
                              }
                            } else {
                              const player = newValue as Player | null;
                              setFieldValue(`${playerFieldName}.player_id`, player?.player_id || null);
                              setFieldValue(`${playerFieldName}.ign`, player?.current_ign || '');
                              setFieldValue(`${playerFieldName}.role_played`, player?.primary_role || '');
                            }
                        }}
                        onBlur={handleBlur}
                        size="small"
                        fullWidth
                        renderInput={(params) => 
                           <TextField 
                              {...params} 
                              name={`${playerFieldName}.ign`}
                              variant="outlined" 
                           />
                        }
                    />
                </Grid>
                {/* Role Select */}
                <Grid item xs={colWidths.role}>
                  <FormControl fullWidth size="small" variant="outlined">
                    <Select 
                      name={roleFieldName} 
                      value={getIn(playerValues, 'role_played') || ''} 
                      onChange={handleChange} 
                      onBlur={handleBlur} 
                      displayEmpty
                    >
                      <MenuItem value=""><em>-</em></MenuItem>
                      {ROLE_CHOICES.map(role => ( 
                        <MenuItem key={role.value} value={role.value}>{role.label}</MenuItem> 
                      ))}
                     </Select>
                  </FormControl>
                </Grid>
                {/* Hero Autocomplete */}
                <Grid item xs={colWidths.hero}>
                   <Autocomplete
                        options={getAvailableHeroesForSlot(selectedHero)}
                        getOptionLabel={(option) => option.name || ''}
                        isOptionEqualToValue={(option, value) => {
                          if (!option || !value) return false;
                          return option.id === value.id;
                        }}
                        value={selectedHero}
                        onChange={(e, newValue) => {
                            console.log('[BoxScoreInput] Selected hero:', newValue);
                            setFieldValue(`${playerFieldName}.hero_played`, newValue);
                        }}
                        size="small"
                        renderInput={(params) => <TextField {...params} variant="outlined" />}
                    />
                </Grid>
                {/* Kills Input */}
                <Grid item xs={colWidths.k}>
                   <TextField 
                     name={`${playerFieldName}.kills`} 
                     value={getIn(playerValues, 'kills') || ''} 
                     onChange={handleChange} 
                     onBlur={handleBlur} 
                     type="number" 
                     size="small" 
                     variant="outlined" 
                     InputProps={{ inputProps: { min: 0, style: { textAlign: 'center' } } }} 
                   />
                </Grid>
                {/* Deaths Input */}
                <Grid item xs={colWidths.d}>
                   <TextField 
                     name={`${playerFieldName}.deaths`} 
                     value={getIn(playerValues, 'deaths') || ''} 
                     onChange={handleChange} 
                     onBlur={handleBlur} 
                     type="number" 
                     size="small" 
                     variant="outlined" 
                     InputProps={{ inputProps: { min: 0, style: { textAlign: 'center' } } }} 
                   />
                </Grid>
                {/* Assists Input */}
                <Grid item xs={colWidths.a}>
                   <TextField 
                     name={`${playerFieldName}.assists`} 
                     value={getIn(playerValues, 'assists') || ''} 
                     onChange={handleChange} 
                     onBlur={handleBlur} 
                     type="number" 
                     size="small" 
                     variant="outlined" 
                     InputProps={{ inputProps: { min: 0, style: { textAlign: 'center' } } }} 
                   />
                </Grid>
                {/* Gold Earned */}
                <Grid item xs={colWidths.gold}>
                  <TextField
                    name={`${playerFieldName}.gold_earned`}
                    value={getIn(playerValues, 'gold_earned') || ''}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    inputProps={{ min: 0 }}
                    type="number"
                    size="small"
                    sx={{ width: '100%' }}
                  />
                </Grid>
                {/* Damage Dealt */}
                <Grid item xs={colWidths.dmg}>
                   <TextField 
                     name={`${playerFieldName}.damage_dealt`} 
                     value={getIn(playerValues, 'damage_dealt') || ''} 
                     onChange={handleChange} 
                     onBlur={handleBlur} 
                     type="number" 
                     size="small" 
                     variant="outlined" 
                     InputProps={{ inputProps: { min: 0 } }} 
                   />
                </Grid>
                {/* Damage Taken */}
                <Grid item xs={colWidths.dmgTaken}>
                   <TextField 
                     name={`${playerFieldName}.damage_taken`} 
                     value={getIn(playerValues, 'damage_taken') || ''} 
                     onChange={handleChange} 
                     onBlur={handleBlur} 
                     type="number" 
                     size="small" 
                     variant="outlined" 
                     InputProps={{ inputProps: { min: 0 } }} 
                   />
                </Grid>
                {/* Turret Damage */}
                <Grid item xs={colWidths.turretDmg}>
                   <TextField 
                     name={`${playerFieldName}.turret_damage`} 
                     value={getIn(playerValues, 'turret_damage') || ''} 
                     onChange={handleChange} 
                     onBlur={handleBlur} 
                     type="number" 
                     size="small" 
                     variant="outlined" 
                     InputProps={{ inputProps: { min: 0 } }} 
                   />
                </Grid>
                 {/* KDA Input */}
                <Grid item xs={colWidths.kda}>
                   <TextField 
                     name={kdaFieldName} 
                     value={getIn(playerValues, 'kda') || ''} 
                     onChange={handleChange} 
                     onBlur={handleBlur} 
                     type="number" 
                     size="small" 
                     variant="outlined" 
                     InputProps={{ inputProps: { step: "0.01", min: 0, style: { textAlign: 'right' } } }} 
                   />
                </Grid>
                 {/* Medal Select */}
                <Grid item xs={colWidths.medal}>
                    <FormControl fullWidth size="small" variant="outlined">
                      <Select
                          name={medalFieldName}
                          value={getIn(playerValues, 'medal') || ''}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          displayEmpty
                      >
                          <MenuItem value=""><em>-</em></MenuItem>
                          {MEDAL_CHOICES.map(medal => (
                            <MenuItem key={medal.value} value={medal.value}>{medal.label}</MenuItem>
                          ))}
                      </Select>
                    </FormControl>
                </Grid>
                {/* MVP Selection */}
                <Grid item xs={colWidths.mvpCol}>
                  <IconButton 
                    size="small"
                    onClick={() => {
                      // Toggle MVP for this player
                      const playerId = getIn(playerValues, 'player_id');
                      if (!playerId) return;
                      
                      const isBlueSide = getIn(playerValues, 'is_blue_side');
                      
                      if (isBlueSide) {
                        // This player is on blue side, toggle blue side MVP
                        const currentBlueMvp = values.blue_side_mvp_id;
                        if (currentBlueMvp === playerId) {
                          setFieldValue('blue_side_mvp_id', undefined);
                        } else {
                          setFieldValue('blue_side_mvp_id', playerId);
                        }
                      } else {
                        // This player is on red side, toggle red side MVP
                        const currentRedMvp = values.red_side_mvp_id;
                        if (currentRedMvp === playerId) {
                          setFieldValue('red_side_mvp_id', undefined);
                        } else {
                          setFieldValue('red_side_mvp_id', playerId);
                        }
                      }
                      
                      // Also update the original MVP fields for backward compatibility
                      const isOurTeam = getIn(playerValues, 'is_our_team');
                      const isWinningTeam = values.is_external_match 
                        ? (isBlueSide ? values._temp_winning_team_id === values.team_1 : values._temp_winning_team_id === values.team_2)
                        : values.match_result === 'VICTORY' ? isOurTeam : !isOurTeam;
                      
                      if (isWinningTeam) {
                        // Set mvp_player_id to match the appropriate side's MVP
                        if (isBlueSide) {
                          setFieldValue('mvp_player_id', values.blue_side_mvp_id);
                        } else {
                          setFieldValue('mvp_player_id', values.red_side_mvp_id);
                        }
                      } else {
                        // Set mvp_loss_player_id to match the appropriate side's MVP
                        if (isBlueSide) {
                          setFieldValue('mvp_loss_player_id', values.blue_side_mvp_id);
                        } else {
                          setFieldValue('mvp_loss_player_id', values.red_side_mvp_id);
                        }
                      }
                    }}
                    color={
                      getIn(playerValues, 'is_blue_side') 
                        ? (getIn(playerValues, 'player_id') === values.blue_side_mvp_id ? "warning" : "default")
                        : (getIn(playerValues, 'player_id') === values.red_side_mvp_id ? "warning" : "default")
                    }
                    aria-label="Select as MVP"
                  >
                    {getIn(playerValues, 'is_blue_side')
                      ? (getIn(playerValues, 'player_id') === values.blue_side_mvp_id ? <StarIcon fontSize="small" color="warning" /> : <StarBorderIcon fontSize="small" />)
                      : (getIn(playerValues, 'player_id') === values.red_side_mvp_id ? <StarIcon fontSize="small" color="warning" /> : <StarBorderIcon fontSize="small" />)
                    }
                  </IconButton>
                </Grid>
              </Grid>
            );
          })}
        </Paper>
      </Grid>
    );
  };

  // Handle Add Player Dialog Submission
  const handleAddNewPlayerSubmit = async (playerData: { ign: string; primary_role: string | null }) => {
    if (!newPlayerData) {
      console.error("Cannot submit new player: Context data missing.");
      setDialogError("An internal error occurred. Please close and try again.");
      return;
    }
    setDialogError(null);
    setIsDialogSubmitting(true);
    try {
      const newPlayer = await addPlayerToTeam(newPlayerData.teamId, playerData); 
      if (newPlayer) {
        console.log("New player added:", newPlayer);
        // Update the correct roster state
        if (newPlayerData.fieldPrefix === 'team_players') {
          setBlueSideRoster(prevRoster => [...prevRoster, newPlayer]);
        } else {
          setRedSideRoster(prevRoster => [...prevRoster, newPlayer]);
        }
        // Update the formik state for the specific slot
        const playerFieldName = `${newPlayerData.fieldPrefix}[${newPlayerData.rosterIndex}]`;
        setFieldValue(`${playerFieldName}.player_id`, newPlayer.player_id);
        setFieldValue(`${playerFieldName}.ign`, newPlayer.current_ign || '');
        setFieldValue(`${playerFieldName}.role_played`, newPlayer.primary_role || '');
        setIsAddPlayerDialogOpen(false);
        setNewPlayerData(null);
      } else {
         throw new Error("API returned success but no player data.");
      }
    } catch (error: any) {
      console.error("Error adding new player:", error);
      setDialogError(error.response?.data?.error || error.message || "Failed to add player. Please try again.");
    } finally {
      setIsDialogSubmitting(false);
    }
  };

  return (
    <Box sx={{ width: '100%' }}>
      {includeDraftInfo && (
        <>
          <FormControl sx={{ mb: 3, minWidth: 200 }} size="small">
            <InputLabel id="draft-format-select-label">Draft Format</InputLabel>
            <Select
              labelId="draft-format-select-label"
              id="draft-format-select"
              name="draft_format"
              value={values.draft_format}
              label="Draft Format"
              onChange={(e) => {
                const newFormat = e.target.value as 'THREE_BANS' | 'FIVE_BANS';
                
                // If changing from 5 bans to 3 bans, clear the 4th and 5th ban entries
                if (values.draft_format === 'FIVE_BANS' && newFormat === 'THREE_BANS') {
                  // Clear 4th and 5th blue side bans
                  setFieldValue('blueBans[3]', null);
                  setFieldValue('blueBans[4]', null);
                  
                  // Clear 4th and 5th red side bans
                  setFieldValue('redBans[3]', null);
                  setFieldValue('redBans[4]', null);
                }
                
                // Set the new format
                setFieldValue('draft_format', newFormat);
              }}
              onBlur={handleBlur}
            >
              <MenuItem value={'THREE_BANS'}>3 Bans per team</MenuItem>
              <MenuItem value={'FIVE_BANS'}>5 Bans per team</MenuItem>
            </Select>
          </FormControl>
          
          <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>Ban Phase</Typography>
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {/* Blue Side Bans */} 
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2, bgcolor: 'primary.light', color: 'primary.contrastText' }}>
                <Typography variant="subtitle1" gutterBottom>Blue Side Bans</Typography>
                {Array.from({ length: getMaxBans(values.draft_format) }).map((_, index) => (
                  <Box sx={{ mb: 2 }} key={`blue-ban-${index}`}>
                    <Autocomplete
                      value={values.blueBans?.[index] || null}
                      onChange={(_, newValue) => setFieldValue(`blueBans[${index}]`, newValue)}
                      options={getAvailableHeroesForSlot(values.blueBans?.[index] || null)}
                      getOptionLabel={(option) => option?.name || ''}
                      isOptionEqualToValue={(option, value) => {
                        if (!option || !value) return false;
                        return option.id === value.id;
                      }}
                      renderInput={(params) => (
                        <TextField {...params} label={`Ban ${index + 1}`} variant="outlined" fullWidth size="small" />
                      )}
                    />
                  </Box>
                ))}
              </Paper>
            </Grid>
            {/* Red Side Bans */} 
            <Grid item xs={12} md={6}>
               <Paper sx={{ p: 2, bgcolor: 'error.light', color: 'error.contrastText' }}>
                <Typography variant="subtitle1" gutterBottom>Red Side Bans</Typography>
                {Array.from({ length: getMaxBans(values.draft_format) }).map((_, index) => (
                  <Box sx={{ mb: 2 }} key={`red-ban-${index}`}>
                    <Autocomplete
                      value={values.redBans?.[index] || null}
                      onChange={(_, newValue) => setFieldValue(`redBans[${index}]`, newValue)}
                      options={getAvailableHeroesForSlot(values.redBans?.[index] || null)}
                      getOptionLabel={(option) => option?.name || ''}
                      isOptionEqualToValue={(option, value) => {
                        if (!option || !value) return false;
                        return option.id === value.id;
                      }}
                      renderInput={(params) => (
                        <TextField {...params} label={`Ban ${index + 1}`} variant="outlined" fullWidth size="small" />
                      )}
                    />
                  </Box>
                ))}
              </Paper>
            </Grid>
          </Grid>
        </>
      )}

      <Typography variant="h6" sx={{ mt: 4, mb: 1 }}>
        {includeDraftInfo ? 'Player Stats & Picks' : 'Player Stats'}
      </Typography>
      <Grid container spacing={0}>
        {renderTeamBoxScore(team1Label, 'team_players', blueSideRoster)}
        {renderTeamBoxScore(team2Label, 'enemy_players', redSideRoster)}
      </Grid>
      {rosterError && <Alert severity="error" sx={{ mt: 2 }}>{rosterError}</Alert>}

      {newPlayerData && (
        <AddNewPlayerDialog
             open={isAddPlayerDialogOpen}
             onClose={() => {
                 setIsAddPlayerDialogOpen(false);
                 setNewPlayerData(null);
                 setDialogError(null);
                 setIsDialogSubmitting(false);
             }}
             onSubmit={handleAddNewPlayerSubmit}
             initialIgn={newPlayerData.ign}
             teamName={newPlayerData.teamName}
             availableRoles={ROLE_CHOICES}
             error={dialogError}
             isSubmitting={isDialogSubmitting}
        />
      )}
    </Box>
  );
};

export default BoxScoreInput;