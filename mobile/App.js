import React, { useEffect, useState } from 'react';
import { StatusBar, Platform, PermissionsAndroid } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';
import Toast from 'react-native-toast-message';
import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import PushNotification from 'react-native-push-notification';

// Navigation
import AppNavigator from './src/navigation/AppNavigator';

// Context Providers
import { AuthProvider } from './src/context/AuthContext';
import { WeatherProvider } from './src/context/WeatherContext';
import { SoilProvider } from './src/context/SoilContext';
import { LanguageProvider } from './src/context/LanguageContext';
import { OfflineProvider } from './src/context/OfflineContext';

// Services
import { NotificationService } from './src/services/NotificationService';
import { OfflineService } from './src/services/OfflineService';
import { LocationService } from './src/services/LocationService';

// Theme
import { theme } from './src/styles/theme';

// Language translations
import { translations } from './src/utils/translations';

const App = () => {
  const [isReady, setIsReady] = useState(false);
  const [initialRoute, setInitialRoute] = useState('Splash');

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Request permissions
      await requestPermissions();

      // Initialize services
      await initializeServices();

      // Check authentication status
      await checkAuthStatus();

      // Initialize offline data
      await OfflineService.initialize();

      setIsReady(true);
    } catch (error) {
      console.error('App initialization error:', error);
      setIsReady(true); // Continue anyway
    }
  };

  const requestPermissions = async () => {
    if (Platform.OS === 'android') {
      try {
        const permissions = [
          PermissionsAndroid.PERMISSIONS.CAMERA,
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        ];

        const granted = await PermissionsAndroid.requestMultiple(permissions);
        
        // Check if all permissions are granted
        const allGranted = Object.values(granted).every(
          permission => permission === PermissionsAndroid.RESULTS.GRANTED
        );

        if (!allGranted) {
          console.warn('Some permissions were not granted');
        }
      } catch (error) {
        console.error('Permission request error:', error);
      }
    }
  };

  const initializeServices = async () => {
    // Initialize push notifications
    NotificationService.configure();
    
    // Initialize location service
    await LocationService.initialize();

    // Set up network monitoring
    NetInfo.addEventListener(state => {
      console.log('Network state:', state);
      // Handle offline/online state changes
    });
  };

  const checkAuthStatus = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const userData = await AsyncStorage.getItem('userData');
      
      if (token && userData) {
        setInitialRoute('Main');
      } else {
        setInitialRoute('Auth');
      }
    } catch (error) {
      console.error('Auth check error:', error);
      setInitialRoute('Auth');
    }
  };

  if (!isReady) {
    return null; // Or a loading screen
  }

  return (
    <PaperProvider theme={theme}>
      <LanguageProvider>
        <AuthProvider>
          <WeatherProvider>
            <SoilProvider>
              <OfflineProvider>
                <NavigationContainer>
                  <StatusBar
                    barStyle="light-content"
                    backgroundColor={theme.colors.primary}
                  />
                  <AppNavigator initialRoute={initialRoute} />
                  <Toast />
                </NavigationContainer>
              </OfflineProvider>
            </SoilProvider>
          </WeatherProvider>
        </AuthProvider>
      </LanguageProvider>
    </PaperProvider>
  );
};

export default App;
