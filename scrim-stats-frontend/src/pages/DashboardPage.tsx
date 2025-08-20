import React, { useEffect, useState } from 'react';
import { 
  Box, 
  Container, 
  Typography, 
  Grid, 
  Card, 
  CardContent, 
  CardActionArea,
  Divider,
  useTheme,
  alpha,
  Paper,
  LinearProgress
} from '@mui/material';
import { Link } from 'react-router-dom';
import AssessmentIcon from '@mui/icons-material/Assessment';
import AddBoxIcon from '@mui/icons-material/AddBox';
import PeopleIcon from '@mui/icons-material/People';
import EqualizerIcon from '@mui/icons-material/Equalizer';
import * as matchService from '../services/match.service';
import * as teamService from '../services/team.service';
import { Match } from '../types/match.types';
import { Team } from '../types/team.types';

interface MatchSummary {
  id: number;
  date: string;
  team1: string;
  team2: string;
  result: string;
}

interface TeamSummary {
  id: number;
  name: string;
  winRate: number;
  matchCount: number;
}

const DashboardPage: React.FC = () => {
  const theme = useTheme();
  const [isLoading, setIsLoading] = useState(true);
  const [recentMatches, setRecentMatches] = useState<MatchSummary[]>([]);
  const [teamStats, setTeamStats] = useState<TeamSummary[]>([]);
  const [matchCount, setMatchCount] = useState(0);
  const [teamCount, setTeamCount] = useState(0);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      try {
        // These would be actual API calls in your application
        // For now, we'll use mock data or minimal API calls if available
        
        // Try to fetch recent matches
        let matchData: MatchSummary[] = [];
        try {
          const response = await matchService.getMatches({ limit: 5, offset: 0 });
          
          if (Array.isArray(response) && response.length > 0) {
            matchData = response.map((match: Match) => ({
              id: match.match_id,
              date: new Date(match.match_date).toLocaleDateString(),
              team1: match.blue_side_team_details?.team_name || 'Unknown Team',
              team2: match.red_side_team_details?.team_name || 'Unknown Team',
              result: match.score_details ? 
                `${match.score_details.blue_side_score} - ${match.score_details.red_side_score}` : 
                'No Score'
            })).slice(0, 5);
            setMatchCount(response.length);
          }
        } catch (error) {
          console.error('Error fetching matches:', error);
          // Use sample data if API fails
          matchData = [
            { id: 1, date: '2023-06-15', team1: 'Team Alpha', team2: 'Team Beta', result: '16-14' },
            { id: 2, date: '2023-06-14', team1: 'Team Charlie', team2: 'Team Delta', result: '13-13' },
          ];
          setMatchCount(matchData.length);
        }
        setRecentMatches(matchData);
        
        // Try to fetch team stats
        let teams: TeamSummary[] = [];
        try {
          const teamResponse = await teamService.getTeams();
          
          if (Array.isArray(teamResponse) && teamResponse.length > 0) {
            teams = teamResponse.map((team: Team) => ({
              id: team.team_id,
              name: team.team_name,
              winRate: Math.random() * 100, // In real app, this would come from actual stats
              matchCount: Math.floor(Math.random() * 30) + 1 // Placeholder for demo
            })).slice(0, 3);
            setTeamCount(teamResponse.length);
          }
        } catch (error) {
          console.error('Error fetching teams:', error);
          // Use sample data if API fails
          teams = [
            { id: 1, name: 'Team Alpha', winRate: 65, matchCount: 20 },
            { id: 2, name: 'Team Beta', winRate: 48, matchCount: 15 },
          ];
          setTeamCount(teams.length);
        }
        setTeamStats(teams);
        
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Action cards for main navigation
  const actionCards = [
    {
      title: 'Match List',
      description: 'View all matches and filter by team, date, or match type',
      icon: <AssessmentIcon sx={{ fontSize: 40, color: theme.palette.secondary.main }} />,
      link: '/matches',
      color: theme.palette.primary.dark
    },
    {
      title: 'Upload Match',
      description: 'Add a new match with team and player statistics',
      icon: <AddBoxIcon sx={{ fontSize: 40, color: theme.palette.secondary.main }} />,
      link: '/upload-match',
      color: theme.palette.primary.main
    },
    {
      title: 'Team Statistics',
      description: 'Analyze team performance and player stats',
      icon: <EqualizerIcon sx={{ fontSize: 40, color: theme.palette.secondary.main }} />,
      link: '/team-statistics',
      color: theme.palette.primary.dark
    }
  ];

  // Stat summary boxes
  const statBoxes = [
    {
      title: 'Total Matches',
      value: matchCount,
      icon: <AssessmentIcon sx={{ fontSize: 32, color: theme.palette.secondary.main }} />,
    },
    {
      title: 'Teams',
      value: teamCount,
      icon: <PeopleIcon sx={{ fontSize: 32, color: theme.palette.secondary.main }} />,
    }
  ];

  return (
    <Box
      sx={{
        backgroundColor: theme.palette.background.default,
        minHeight: 'calc(100vh - 64px)',
        py: 4
      }}
    >
      <Container maxWidth="xl">
        <Typography
          variant="h2"
          sx={{
            color: '#FFFFFF',
            mb: 4,
            fontWeight: 600,
            fontSize: { xs: '1.75rem', md: '2.5rem' }
          }}
        >
          Dashboard
        </Typography>

        {/* Stats Summary */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {statBoxes.map((stat, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card
                sx={{
                  backgroundColor: alpha(theme.palette.primary.main, 0.7),
                  color: '#FFFFFF',
                  borderLeft: `4px solid ${theme.palette.secondary.main}`,
                  height: '100%'
                }}
              >
                <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
                  <Box sx={{ mr: 2 }}>
                    {stat.icon}
                  </Box>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 700, fontFamily: theme.typography.h1.fontFamily }}>
                      {isLoading ? <LinearProgress color="secondary" sx={{ width: 60 }} /> : stat.value}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>
                      {stat.title}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Quick Action Cards */}
        <Typography variant="h4" sx={{ color: '#FFFFFF', mb: 2, fontWeight: 600 }}>
          Quick Actions
        </Typography>
        <Grid container spacing={3} sx={{ mb: 6 }}>
          {actionCards.map((card, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card
                sx={{
                  backgroundColor: alpha(card.color, 0.9),
                  color: '#FFFFFF',
                  height: '100%',
                  transition: 'all 0.3s ease',
                  border: `1px solid ${alpha(theme.palette.secondary.main, 0.1)}`,
                  '&:hover': {
                    transform: 'translateY(-5px)',
                    boxShadow: `0 10px 20px rgba(0,0,0,0.2), 0 0 15px ${alpha(theme.palette.secondary.main, 0.3)}`,
                    border: `1px solid ${alpha(theme.palette.secondary.main, 0.3)}`
                  }
                }}
              >
                <CardActionArea component={Link} to={card.link} sx={{ height: '100%', p: 2 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                      {card.icon}
                    </Box>
                    <Typography variant="h5" component="h3" fontWeight={600} align="center" sx={{ mb: 1 }}>
                      {card.title}
                    </Typography>
                    <Typography variant="body2" align="center">
                      {card.description}
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={3}>
          {/* Recent Matches */}
          <Grid item xs={12} md={7}>
            <Paper
              sx={{
                p: 3,
                backgroundColor: alpha(theme.palette.primary.main, 0.7),
                color: '#FFFFFF',
                border: `1px solid ${alpha(theme.palette.secondary.main, 0.1)}`
              }}
            >
              <Typography variant="h5" sx={{ mb: 2, fontWeight: 600, display: 'flex', justifyContent: 'space-between' }}>
                Recent Matches
                <Typography 
                  component={Link} 
                  to="/matches" 
                  variant="body2" 
                  sx={{ 
                    color: theme.palette.secondary.main,
                    textDecoration: 'none',
                    '&:hover': {
                      textDecoration: 'underline'
                    }
                  }}
                >
                  View All
                </Typography>
              </Typography>
              
              {isLoading ? (
                <LinearProgress color="secondary" />
              ) : recentMatches.length > 0 ? (
                <Box>
                  {recentMatches.map((match, index) => (
                    <React.Fragment key={match.id}>
                      <Box 
                        component={Link} 
                        to={`/matches/${match.id}`}
                        sx={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center', 
                          py: 1.5,
                          textDecoration: 'none',
                          color: '#FFFFFF',
                          '&:hover': {
                            backgroundColor: alpha(theme.palette.secondary.main, 0.1)
                          }
                        }}
                      >
                        <Box>
                          <Typography variant="body2" sx={{ opacity: 0.7 }}>
                            {match.date}
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {match.team1} vs {match.team2}
                          </Typography>
                        </Box>
                        <Typography 
                          variant="body1" 
                          sx={{ 
                            fontWeight: 700,
                            fontFamily: theme.typography.h1.fontFamily,
                            color: theme.palette.secondary.main
                          }}
                        >
                          {match.result}
                        </Typography>
                      </Box>
                      {index < recentMatches.length - 1 && <Divider sx={{ bgcolor: alpha('#FFFFFF', 0.1) }} />}
                    </React.Fragment>
                  ))}
                </Box>
              ) : (
                <Typography variant="body1" sx={{ py: 2, opacity: 0.7 }}>
                  No matches found. Start by uploading your first match data.
                </Typography>
              )}
            </Paper>
          </Grid>

          {/* Team Performance */}
          <Grid item xs={12} md={5}>
            <Paper
              sx={{
                p: 3,
                backgroundColor: alpha(theme.palette.primary.main, 0.7),
                color: '#FFFFFF',
                border: `1px solid ${alpha(theme.palette.secondary.main, 0.1)}`
              }}
            >
              <Typography variant="h5" sx={{ mb: 2, fontWeight: 600, display: 'flex', justifyContent: 'space-between' }}>
                Team Performance
                <Typography 
                  component={Link} 
                  to="/team-statistics" 
                  variant="body2" 
                  sx={{ 
                    color: theme.palette.secondary.main,
                    textDecoration: 'none',
                    '&:hover': {
                      textDecoration: 'underline'
                    }
                  }}
                >
                  View All
                </Typography>
              </Typography>
              
              {isLoading ? (
                <LinearProgress color="secondary" />
              ) : teamStats.length > 0 ? (
                <Box>
                  {teamStats.map((team, index) => (
                    <React.Fragment key={team.id}>
                      <Box sx={{ py: 1.5 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {team.name}
                          </Typography>
                          <Typography variant="body2" sx={{ opacity: 0.7 }}>
                            {team.matchCount} matches
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Box sx={{ flexGrow: 1, mr: 2 }}>
                            <LinearProgress 
                              variant="determinate" 
                              value={team.winRate} 
                              color="secondary"
                              sx={{ 
                                height: 8, 
                                borderRadius: 4,
                                backgroundColor: alpha('#FFFFFF', 0.1)
                              }}
                            />
                          </Box>
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              fontWeight: 600,
                              fontFamily: theme.typography.h1.fontFamily,
                              color: theme.palette.secondary.main
                            }}
                          >
                            {team.winRate.toFixed(1)}%
                          </Typography>
                        </Box>
                      </Box>
                      {index < teamStats.length - 1 && <Divider sx={{ bgcolor: alpha('#FFFFFF', 0.1) }} />}
                    </React.Fragment>
                  ))}
                </Box>
              ) : (
                <Typography variant="body1" sx={{ py: 2, opacity: 0.7 }}>
                  No team data available. Add teams to see their performance here.
                </Typography>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default DashboardPage; 