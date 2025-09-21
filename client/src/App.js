import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, Box } from '@mui/material';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import { HelmetProvider } from 'react-helmet-async';

// Context Providers
import { AuthProvider } from './contexts/AuthContext';
import { WeatherProvider } from './contexts/WeatherContext';
import { SoilProvider } from './contexts/SoilContext';
import { LanguageProvider } from './contexts/LanguageContext';

// Components
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import LoadingSpinner from './components/Common/LoadingSpinner';

// Pages
import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import DashboardPage from './pages/Dashboard/DashboardPage';
import WeatherPage from './pages/Weather/WeatherPage';
import SoilPage from './pages/Soil/SoilPage';
import MarketplacePage from './pages/Marketplace/MarketplacePage';
import CommunityPage from './pages/Community/CommunityPage';
import ProfilePage from './pages/Profile/ProfilePage';
import SettingsPage from './pages/Settings/SettingsPage';

// Admin Pages
import AdminDashboardPage from './pages/Admin/AdminDashboardPage';
import AdminUsersPage from './pages/Admin/AdminUsersPage';
import AdminWeatherPage from './pages/Admin/AdminWeatherPage';
import AdminAlertsPage from './pages/Admin/AdminAlertsPage';
import AdminReportsPage from './pages/Admin/AdminReportsPage';

// Services
import { AuthService } from './services/AuthService';
import { NotificationService } from './services/NotificationService';

// Theme
import { theme } from './styles/theme';

// Create React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

const App = () => {
  useEffect(() => {
    // Initialize services
    AuthService.initialize();
    NotificationService.initialize();
    
    // Set up error handling
    window.addEventListener('unhandledrejection', (event) => {
      console.error('Unhandled promise rejection:', event.reason);
    });

    // Set up offline detection
    window.addEventListener('online', () => {
      console.log('App is online');
    });

    window.addEventListener('offline', () => {
      console.log('App is offline');
    });
  }, []);

  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <LanguageProvider>
            <AuthProvider>
              <WeatherProvider>
                <SoilProvider>
                  <Router>
                    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
                      <Routes>
                        {/* Public Routes */}
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />
                        
                        {/* Protected Routes */}
                        <Route path="/" element={
                          <ProtectedRoute>
                            <Layout>
                              <DashboardPage />
                            </Layout>
                          </ProtectedRoute>
                        } />
                        
                        <Route path="/weather" element={
                          <ProtectedRoute>
                            <Layout>
                              <WeatherPage />
                            </Layout>
                          </ProtectedRoute>
                        } />
                        
                        <Route path="/soil" element={
                          <ProtectedRoute>
                            <Layout>
                              <SoilPage />
                            </Layout>
                          </ProtectedRoute>
                        } />
                        
                        <Route path="/marketplace" element={
                          <ProtectedRoute>
                            <Layout>
                              <MarketplacePage />
                            </Layout>
                          </ProtectedRoute>
                        } />
                        
                        <Route path="/community" element={
                          <ProtectedRoute>
                            <Layout>
                              <CommunityPage />
                            </Layout>
                          </ProtectedRoute>
                        } />
                        
                        <Route path="/profile" element={
                          <ProtectedRoute>
                            <Layout>
                              <ProfilePage />
                            </Layout>
                          </ProtectedRoute>
                        } />
                        
                        <Route path="/settings" element={
                          <ProtectedRoute>
                            <Layout>
                              <SettingsPage />
                            </Layout>
                          </ProtectedRoute>
                        } />
                        
                        {/* Admin Routes */}
                        <Route path="/admin" element={
                          <ProtectedRoute adminOnly>
                            <Layout admin>
                              <AdminDashboardPage />
                            </Layout>
                          </ProtectedRoute>
                        } />
                        
                        <Route path="/admin/users" element={
                          <ProtectedRoute adminOnly>
                            <Layout admin>
                              <AdminUsersPage />
                            </Layout>
                          </ProtectedRoute>
                        } />
                        
                        <Route path="/admin/weather" element={
                          <ProtectedRoute adminOnly>
                            <Layout admin>
                              <AdminWeatherPage />
                            </Layout>
                          </ProtectedRoute>
                        } />
                        
                        <Route path="/admin/alerts" element={
                          <ProtectedRoute adminOnly>
                            <Layout admin>
                              <AdminAlertsPage />
                            </Layout>
                          </ProtectedRoute>
                        } />
                        
                        <Route path="/admin/reports" element={
                          <ProtectedRoute adminOnly>
                            <Layout admin>
                              <AdminReportsPage />
                            </Layout>
                          </ProtectedRoute>
                        } />
                        
                        {/* Catch all route */}
                        <Route path="*" element={<Navigate to="/" replace />} />
                      </Routes>
                      
                      {/* Toast Notifications */}
                      <Toaster
                        position="top-right"
                        toastOptions={{
                          duration: 4000,
                          style: {
                            background: '#363636',
                            color: '#fff',
                          },
                          success: {
                            duration: 3000,
                            iconTheme: {
                              primary: '#4CAF50',
                              secondary: '#fff',
                            },
                          },
                          error: {
                            duration: 5000,
                            iconTheme: {
                              primary: '#F44336',
                              secondary: '#fff',
                            },
                          },
                        }}
                      />
                    </Box>
                  </Router>
                </SoilProvider>
              </WeatherProvider>
            </AuthProvider>
          </LanguageProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
};

export default App;
