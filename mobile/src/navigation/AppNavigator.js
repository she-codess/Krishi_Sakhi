import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import Icon from 'react-native-vector-icons/MaterialIcons';

// Screens
import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';

// Main App Screens
import HomeScreen from '../screens/HomeScreen';
import WeatherScreen from '../screens/WeatherScreen';
import SoilScreen from '../screens/SoilScreen';
import MarketplaceScreen from '../screens/MarketplaceScreen';
import CommunityScreen from '../screens/CommunityScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';

// Feature Screens
import FloodAlertsScreen from '../screens/FloodAlertsScreen';
import CropHealthScreen from '../screens/CropHealthScreen';
import SoilAnalysisScreen from '../screens/SoilAnalysisScreen';
import MarketPricesScreen from '../screens/MarketPricesScreen';
import GovernmentSchemesScreen from '../screens/GovernmentSchemesScreen';
import ExpertHelpScreen from '../screens/ExpertHelpScreen';

// Components
import CustomDrawerContent from '../components/navigation/CustomDrawerContent';
import { useLanguage } from '../context/LanguageContext';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

// Auth Stack Navigator
const AuthStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: '#fff' }
    }}
  >
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
    <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
  </Stack.Navigator>
);

// Main Tab Navigator
const MainTabs = () => {
  const { t } = useLanguage();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          switch (route.name) {
            case 'Home':
              iconName = 'home';
              break;
            case 'Weather':
              iconName = 'cloud';
              break;
            case 'Soil':
              iconName = 'eco';
              break;
            case 'Marketplace':
              iconName = 'store';
              break;
            case 'Community':
              iconName = 'people';
              break;
            default:
              iconName = 'help';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#2E7D32',
        tabBarInactiveTintColor: '#757575',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#E0E0E0',
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{ tabBarLabel: t('home') }}
      />
      <Tab.Screen 
        name="Weather" 
        component={WeatherScreen}
        options={{ tabBarLabel: t('weather') }}
      />
      <Tab.Screen 
        name="Soil" 
        component={SoilScreen}
        options={{ tabBarLabel: t('soil') }}
      />
      <Tab.Screen 
        name="Marketplace" 
        component={MarketplaceScreen}
        options={{ tabBarLabel: t('marketplace') }}
      />
      <Tab.Screen 
        name="Community" 
        component={CommunityScreen}
        options={{ tabBarLabel: t('community') }}
      />
    </Tab.Navigator>
  );
};

// Drawer Navigator
const MainDrawer = () => {
  const { t } = useLanguage();

  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerStyle: {
          backgroundColor: '#fff',
          width: 280,
        },
        drawerActiveTintColor: '#2E7D32',
        drawerInactiveTintColor: '#757575',
      }}
    >
      <Drawer.Screen 
        name="MainTabs" 
        component={MainTabs}
        options={{ 
          drawerLabel: t('dashboard'),
          drawerIcon: ({ color, size }) => (
            <Icon name="dashboard" size={size} color={color} />
          )
        }}
      />
      <Drawer.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{ 
          drawerLabel: t('profile'),
          drawerIcon: ({ color, size }) => (
            <Icon name="person" size={size} color={color} />
          )
        }}
      />
      <Drawer.Screen 
        name="Settings" 
        component={SettingsScreen}
        options={{ 
          drawerLabel: t('settings'),
          drawerIcon: ({ color, size }) => (
            <Icon name="settings" size={size} color={color} />
          )
        }}
      />
    </Drawer.Navigator>
  );
};

// Feature Stack Navigator
const FeatureStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: {
        backgroundColor: '#2E7D32',
      },
      headerTintColor: '#fff',
      headerTitleStyle: {
        fontWeight: 'bold',
      },
    }}
  >
    <Stack.Screen 
      name="FloodAlerts" 
      component={FloodAlertsScreen}
      options={{ title: 'Flood Alerts' }}
    />
    <Stack.Screen 
      name="CropHealth" 
      component={CropHealthScreen}
      options={{ title: 'Crop Health Scanner' }}
    />
    <Stack.Screen 
      name="SoilAnalysis" 
      component={SoilAnalysisScreen}
      options={{ title: 'Soil Analysis' }}
    />
    <Stack.Screen 
      name="MarketPrices" 
      component={MarketPricesScreen}
      options={{ title: 'Market Prices' }}
    />
    <Stack.Screen 
      name="GovernmentSchemes" 
      component={GovernmentSchemesScreen}
      options={{ title: 'Government Schemes' }}
    />
    <Stack.Screen 
      name="ExpertHelp" 
      component={ExpertHelpScreen}
      options={{ title: 'Expert Help' }}
    />
  </Stack.Navigator>
);

// Main App Navigator
const AppNavigator = ({ initialRoute }) => {
  return (
    <Stack.Navigator
      initialRouteName={initialRoute}
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: '#fff' }
      }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Auth" component={AuthStack} />
      <Stack.Screen name="Main" component={MainDrawer} />
      <Stack.Screen name="Features" component={FeatureStack} />
    </Stack.Navigator>
  );
};

export default AppNavigator;
