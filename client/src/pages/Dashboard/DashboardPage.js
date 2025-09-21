import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  LinearProgress,
  Avatar,
  IconButton,
  Tooltip,
  Alert,
  AlertTitle,
} from '@mui/material';
import {
  Cloud,
  Eco,
  Store,
  People,
  Warning,
  TrendingUp,
  TrendingDown,
  Refresh,
  Notifications,
  LocationOn,
  CalendarToday,
} from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-hot-toast';

// Context
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';

// Services
import { WeatherService } from '../../services/WeatherService';
import { SoilService } from '../../services/SoilService';
import { AlertService } from '../../services/AlertService';

// Components
import WeatherCard from '../../components/Dashboard/WeatherCard';
import SoilMoistureCard from '../../components/Dashboard/SoilMoistureCard';
import AlertCard from '../../components/Dashboard/AlertCard';
import QuickActions from '../../components/Dashboard/QuickActions';
import RecentActivity from '../../components/Dashboard/RecentActivity';

const DashboardPage = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  
  const [refreshing, setRefreshing] = useState(false);

  // Fetch weather data
  const { data: weatherData, isLoading: weatherLoading } = useQuery(
    ['weather', user?.address?.district],
    () => WeatherService.getCurrentWeather(user?.address?.district),
    {
      enabled: !!user?.address?.district,
      refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
    }
  );

  // Fetch soil data
  const { data: soilData, isLoading: soilLoading } = useQuery(
    ['soil', user?.farms?.[0]?._id],
    () => SoilService.getLatestReading(user?.farms?.[0]?._id),
    {
      enabled: !!user?.farms?.[0]?._id,
    }
  );

  // Fetch alerts
  const { data: alerts, isLoading: alertsLoading } = useQuery(
    ['alerts', user?.address?.district],
    () => AlertService.getActiveAlerts(user?.address?.district),
    {
      enabled: !!user?.address?.district,
      refetchInterval: 2 * 60 * 1000, // Refetch every 2 minutes
    }
  );

  // Fetch dashboard statistics
  const { data: stats, isLoading: statsLoading } = useQuery(
    ['dashboard-stats'],
    () => ({
      totalFarms: user?.farms?.length || 0,
      totalCrops: user?.farms?.reduce((total, farm) => total + (farm.crops?.length || 0), 0),
      activeAlerts: alerts?.length || 0,
      soilHealthScore: soilData?.analysis?.healthScore || 0,
    }),
    {
      enabled: !!user,
    }
  );

  // Refresh mutation
  const refreshMutation = useMutation(
    async () => {
      await Promise.all([
        queryClient.invalidateQueries(['weather']),
        queryClient.invalidateQueries(['soil']),
        queryClient.invalidateQueries(['alerts']),
      ]);
    },
    {
      onSuccess: () => {
        toast.success(t('data_refreshed_successfully'));
      },
      onError: () => {
        toast.error(t('failed_to_refresh_data'));
      },
    }
  );

  const handleRefresh = () => {
    setRefreshing(true);
    refreshMutation.mutate();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('good_morning');
    if (hour < 17) return t('good_afternoon');
    return t('good_evening');
  };

  const getFloodRiskColor = (level) => {
    switch (level) {
      case 'critical': return 'error';
      case 'high': return 'warning';
      case 'moderate': return 'info';
      default: return 'success';
    }
  };

  const getFloodRiskText = (level) => {
    switch (level) {
      case 'critical': return t('critical_risk');
      case 'high': return t('high_risk');
      case 'moderate': return t('moderate_risk');
      default: return t('low_risk');
    }
  };

  // Mock data for charts
  const temperatureData = [
    { time: '00:00', temp: 22 },
    { time: '04:00', temp: 20 },
    { time: '08:00', temp: 25 },
    { time: '12:00', temp: 30 },
    { time: '16:00', temp: 28 },
    { time: '20:00', temp: 24 },
  ];

  const rainfallData = [
    { day: 'Mon', rainfall: 5 },
    { day: 'Tue', rainfall: 12 },
    { day: 'Wed', rainfall: 8 },
    { day: 'Thu', rainfall: 15 },
    { day: 'Fri', rainfall: 3 },
    { day: 'Sat', rainfall: 20 },
    { day: 'Sun', rainfall: 7 },
  ];

  if (weatherLoading || soilLoading || alertsLoading || statsLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <LinearProgress sx={{ width: '100%' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              {getGreeting()}, {user?.firstName}!
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary' }}>
              <LocationOn sx={{ mr: 1, fontSize: 20 }} />
              <Typography variant="body2">
                {user?.address?.village}, {user?.address?.district}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title={t('refresh_data')}>
              <IconButton onClick={handleRefresh} disabled={refreshing}>
                <Refresh sx={{ transform: refreshing ? 'rotate(360deg)' : 'rotate(0deg)', transition: 'transform 0.5s' }} />
              </IconButton>
            </Tooltip>
            <Tooltip title={t('notifications')}>
              <IconButton>
                <Notifications />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        {/* Quick Stats */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                  <Eco />
                </Avatar>
                <Box>
                  <Typography variant="h6">{stats?.totalFarms}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('farms')}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'warning.main', mr: 2 }}>
                  <Eco />
                </Avatar>
                <Box>
                  <Typography variant="h6">{stats?.totalCrops}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('crops')}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'error.main', mr: 2 }}>
                  <Warning />
                </Avatar>
                <Box>
                  <Typography variant="h6">{stats?.activeAlerts}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('active_alerts')}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'info.main', mr: 2 }}>
                  <TrendingUp />
                </Avatar>
                <Box>
                  <Typography variant="h6">{stats?.soilHealthScore}%</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('soil_health')}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>

      {/* Active Alerts */}
      {alerts && alerts.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            {t('active_alerts')}
          </Typography>
          <Grid container spacing={2}>
            {alerts.slice(0, 3).map((alert, index) => (
              <Grid item xs={12} md={4} key={index}>
                <AlertCard alert={alert} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Main Content */}
      <Grid container spacing={3}>
        {/* Weather Overview */}
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {t('weather_overview')}
              </Typography>
              <WeatherCard weatherData={weatherData} />
            </CardContent>
          </Card>

          {/* Charts */}
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {t('temperature_trend')}
                  </Typography>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={temperatureData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis />
                      <RechartsTooltip />
                      <Line type="monotone" dataKey="temp" stroke="#2E7D32" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {t('rainfall_trend')}
                  </Typography>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={rainfallData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <RechartsTooltip />
                      <Bar dataKey="rainfall" fill="#2196F3" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>

        {/* Sidebar */}
        <Grid item xs={12} md={4}>
          {/* Soil Moisture */}
          {soilData && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {t('soil_moisture')}
                </Typography>
                <SoilMoistureCard soilData={soilData} />
              </CardContent>
            </Card>
          )}

          {/* Flood Risk */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {t('flood_risk_assessment')}
              </Typography>
              <Box sx={{ textAlign: 'center' }}>
                <Chip
                  label={getFloodRiskText(weatherData?.floodRisk?.level)}
                  color={getFloodRiskColor(weatherData?.floodRisk?.level)}
                  size="large"
                  sx={{ mb: 2 }}
                />
                {weatherData?.floodRisk?.soilSaturation && (
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {t('soil_saturation')}: {weatherData.floodRisk.soilSaturation}%
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={weatherData.floodRisk.soilSaturation}
                      sx={{ mb: 1 }}
                    />
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {t('quick_actions')}
              </Typography>
              <QuickActions />
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {t('recent_activity')}
              </Typography>
              <RecentActivity />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DashboardPage;
