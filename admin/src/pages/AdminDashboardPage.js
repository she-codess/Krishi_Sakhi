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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
} from '@mui/material';
import {
  People,
  Cloud,
  Warning,
  TrendingUp,
  TrendingDown,
  Refresh,
  Notifications,
  LocationOn,
  CalendarToday,
  Assessment,
  Agriculture,
  Water,
  Eco,
} from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-hot-toast';

// Services
import { AdminService } from '../../services/AdminService';
import { WeatherService } from '../../services/WeatherService';
import { AlertService } from '../../services/AlertService';

const AdminDashboardPage = () => {
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  // Fetch admin statistics
  const { data: stats, isLoading: statsLoading } = useQuery(
    ['admin-stats'],
    () => AdminService.getDashboardStats(),
    {
      refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
    }
  );

  // Fetch weather summary
  const { data: weatherSummary, isLoading: weatherLoading } = useQuery(
    ['weather-summary'],
    () => WeatherService.getSummary(),
    {
      refetchInterval: 2 * 60 * 1000, // Refetch every 2 minutes
    }
  );

  // Fetch recent alerts
  const { data: recentAlerts, isLoading: alertsLoading } = useQuery(
    ['recent-alerts'],
    () => AlertService.getRecentAlerts(10),
    {
      refetchInterval: 1 * 60 * 1000, // Refetch every minute
    }
  );

  // Fetch farmer registrations
  const { data: farmerRegistrations, isLoading: farmersLoading } = useQuery(
    ['farmer-registrations'],
    () => AdminService.getFarmerRegistrations(7), // Last 7 days
  );

  // Refresh mutation
  const refreshMutation = useMutation(
    async () => {
      await Promise.all([
        queryClient.invalidateQueries(['admin-stats']),
        queryClient.invalidateQueries(['weather-summary']),
        queryClient.invalidateQueries(['recent-alerts']),
        queryClient.invalidateQueries(['farmer-registrations']),
      ]);
    },
    {
      onSuccess: () => {
        toast.success('Data refreshed successfully');
      },
      onError: () => {
        toast.error('Failed to refresh data');
      },
    }
  );

  const handleRefresh = () => {
    setRefreshing(true);
    refreshMutation.mutate();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const getFloodRiskColor = (level) => {
    switch (level) {
      case 'critical': return '#D32F2F';
      case 'high': return '#F57C00';
      case 'moderate': return '#FBC02D';
      default: return '#4CAF50';
    }
  };

  // Mock data for charts
  const farmerRegistrationData = [
    { day: 'Mon', registrations: 12 },
    { day: 'Tue', registrations: 18 },
    { day: 'Wed', registrations: 15 },
    { day: 'Thu', registrations: 22 },
    { day: 'Fri', registrations: 19 },
    { day: 'Sat', registrations: 8 },
    { day: 'Sun', registrations: 5 },
  ];

  const districtDistribution = [
    { name: 'Ernakulam', value: 25, color: '#2E7D32' },
    { name: 'Thrissur', value: 20, color: '#388E3C' },
    { name: 'Kozhikode', value: 18, color: '#4CAF50' },
    { name: 'Kannur', value: 15, color: '#66BB6A' },
    { name: 'Kottayam', value: 12, color: '#81C784' },
    { name: 'Others', value: 10, color: '#A5D6A7' },
  ];

  const alertTypesData = [
    { name: 'Flood', value: 45, color: '#F44336' },
    { name: 'Heavy Rain', value: 30, color: '#FF9800' },
    { name: 'Heat Wave', value: 15, color: '#FF5722' },
    { name: 'Pest Outbreak', value: 10, color: '#9C27B0' },
  ];

  if (statsLoading || weatherLoading || alertsLoading || farmersLoading) {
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
              Admin Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Kerala Smart Farmer Management System
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="Refresh Data">
              <IconButton onClick={handleRefresh} disabled={refreshing}>
                <Refresh sx={{ transform: refreshing ? 'rotate(360deg)' : 'rotate(0deg)', transition: 'transform 0.5s' }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Notifications">
              <IconButton>
                <Notifications />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        {/* Key Statistics */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                  <People />
                </Avatar>
                <Box>
                  <Typography variant="h6">{stats?.totalFarmers || 0}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Farmers
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                  <Agriculture />
                </Avatar>
                <Box>
                  <Typography variant="h6">{stats?.totalFarms || 0}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Farms
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'warning.main', mr: 2 }}>
                  <Warning />
                </Avatar>
                <Box>
                  <Typography variant="h6">{stats?.activeAlerts || 0}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Active Alerts
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'info.main', mr: 2 }}>
                  <Cloud />
                </Avatar>
                <Box>
                  <Typography variant="h6">{weatherSummary?.totalDistricts || 0}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Districts Monitored
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>

      {/* Weather Summary Alert */}
      {weatherSummary?.criticalAlerts?.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Alert severity="error">
            <AlertTitle>Critical Weather Alerts</AlertTitle>
            {weatherSummary.criticalAlerts.map((alert, index) => (
              <Typography key={index} variant="body2">
                • {alert.district}: {alert.message}
              </Typography>
            ))}
          </Alert>
        </Box>
      )}

      {/* Main Content */}
      <Grid container spacing={3}>
        {/* Left Column */}
        <Grid item xs={12} md={8}>
          {/* Farmer Registrations Chart */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Farmer Registrations (Last 7 Days)
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={farmerRegistrationData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <RechartsTooltip />
                  <Bar dataKey="registrations" fill="#2E7D32" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* District Distribution */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Farmer Distribution by District
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={districtDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {districtDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Recent Alerts Table */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Alerts
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Type</TableCell>
                      <TableCell>District</TableCell>
                      <TableCell>Severity</TableCell>
                      <TableCell>Time</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {recentAlerts?.slice(0, 5).map((alert, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Chip
                            label={alert.type}
                            size="small"
                            color={alert.severity === 'critical' ? 'error' : 'warning'}
                          />
                        </TableCell>
                        <TableCell>{alert.district}</TableCell>
                        <TableCell>
                          <Chip
                            label={alert.severity}
                            size="small"
                            color={
                              alert.severity === 'critical' ? 'error' :
                              alert.severity === 'high' ? 'warning' : 'info'
                            }
                          />
                        </TableCell>
                        <TableCell>
                          {new Date(alert.createdAt).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={alert.isActive ? 'Active' : 'Inactive'}
                            size="small"
                            color={alert.isActive ? 'success' : 'default'}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Right Column */}
        <Grid item xs={12} md={4}>
          {/* Weather Overview */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Weather Overview
              </Typography>
              <Box sx={{ textAlign: 'center', mb: 2 }}>
                <Typography variant="h4" color="primary">
                  {weatherSummary?.averageTemperature || '--'}°C
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Average Temperature
                </Typography>
              </Box>
              <Box sx={{ textAlign: 'center', mb: 2 }}>
                <Typography variant="h4" color="info.main">
                  {weatherSummary?.totalRainfall || '--'} mm
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Rainfall
                </Typography>
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="warning.main">
                  {weatherSummary?.highFloodRisk || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  High Flood Risk Areas
                </Typography>
              </Box>
            </CardContent>
          </Card>

          {/* Alert Types Distribution */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Alert Types Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={alertTypesData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {alertTypesData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Button variant="outlined" startIcon={<Warning />} fullWidth>
                  Send Alert
                </Button>
                <Button variant="outlined" startIcon={<People />} fullWidth>
                  Manage Farmers
                </Button>
                <Button variant="outlined" startIcon={<Assessment />} fullWidth>
                  Generate Report
                </Button>
                <Button variant="outlined" startIcon={<Cloud />} fullWidth>
                  Weather Update
                </Button>
              </Box>
            </CardContent>
          </Card>

          {/* System Status */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                System Status
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: 'success.main', width: 24, height: 24 }}>
                      <Eco sx={{ fontSize: 16 }} />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary="Weather API"
                    secondary="Connected"
                    primaryTypographyProps={{ fontSize: 14 }}
                    secondaryTypographyProps={{ fontSize: 12 }}
                  />
                </ListItem>
                <Divider />
                <ListItem>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: 'success.main', width: 24, height: 24 }}>
                      <Water sx={{ fontSize: 16 }} />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary="Soil Sensors"
                    secondary="Online"
                    primaryTypographyProps={{ fontSize: 14 }}
                    secondaryTypographyProps={{ fontSize: 12 }}
                  />
                </ListItem>
                <Divider />
                <ListItem>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: 'success.main', width: 24, height: 24 }}>
                      <Notifications sx={{ fontSize: 16 }} />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary="Push Notifications"
                    secondary="Active"
                    primaryTypographyProps={{ fontSize: 14 }}
                    secondaryTypographyProps={{ fontSize: 12 }}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AdminDashboardPage;
