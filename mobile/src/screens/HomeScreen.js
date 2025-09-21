import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
  Alert,
} from 'react-native';
import { Card, Title, Paragraph, Button, Chip, FAB } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { Gauge } from 'react-native-gauge';
import { useNavigation } from '@react-navigation/native';

// Context
import { useAuth } from '../context/AuthContext';
import { useWeather } from '../context/WeatherContext';
import { useLanguage } from '../context/LanguageContext';

// Components
import WeatherCard from '../components/WeatherCard';
import SoilMoistureCard from '../components/SoilMoistureCard';
import AlertCard from '../components/AlertCard';
import QuickActions from '../components/QuickActions';

// Services
import { WeatherService } from '../services/WeatherService';
import { SoilService } from '../services/SoilService';

const { width } = Dimensions.get('window');

const HomeScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { weatherData, refreshWeather } = useWeather();
  const { t, language } = useLanguage();
  
  const [refreshing, setRefreshing] = useState(false);
  const [soilData, setSoilData] = useState(null);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    loadHomeData();
  }, []);

  const loadHomeData = async () => {
    try {
      if (user?.address?.district) {
        // Load weather data
        await refreshWeather(user.address.district);
        
        // Load soil data for user's farms
        if (user.farms?.length > 0) {
          const soilResponse = await SoilService.getLatestReading(user.farms[0]._id);
          setSoilData(soilResponse);
        }
        
        // Load active alerts
        const alertsResponse = await WeatherService.getAlerts(user.address.district);
        setAlerts(alertsResponse.filter(alert => alert.isActive));
      }
    } catch (error) {
      console.error('Error loading home data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHomeData();
    setRefreshing(false);
  };

  const handleQuickAction = (action) => {
    switch (action) {
      case 'flood_alerts':
        navigation.navigate('Features', { screen: 'FloodAlerts' });
        break;
      case 'crop_scan':
        navigation.navigate('Features', { screen: 'CropHealth' });
        break;
      case 'soil_analysis':
        navigation.navigate('Features', { screen: 'SoilAnalysis' });
        break;
      case 'market_prices':
        navigation.navigate('Features', { screen: 'MarketPrices' });
        break;
      case 'expert_help':
        navigation.navigate('Features', { screen: 'ExpertHelp' });
        break;
      case 'government_schemes':
        navigation.navigate('Features', { screen: 'GovernmentSchemes' });
        break;
      default:
        Alert.alert('Coming Soon', 'This feature will be available soon!');
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('good_morning');
    if (hour < 17) return t('good_afternoon');
    return t('good_evening');
  };

  const getFloodRiskColor = (level) => {
    switch (level) {
      case 'critical': return '#D32F2F';
      case 'high': return '#F57C00';
      case 'moderate': return '#FBC02D';
      default: return '#4CAF50';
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

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <LinearGradient
          colors={['#2E7D32', '#388E3C']}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.greeting}>{getGreeting()}</Text>
              <Text style={styles.userName}>
                {user?.firstName} {user?.lastName}
              </Text>
              <Text style={styles.location}>
                {user?.address?.village}, {user?.address?.district}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.profileButton}
              onPress={() => navigation.navigate('Profile')}
            >
              <Icon name="person" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Icon name="eco" size={24} color="#4CAF50" />
              <View style={styles.statText}>
                <Text style={styles.statValue}>
                  {user?.farms?.length || 0}
                </Text>
                <Text style={styles.statLabel}>{t('farms')}</Text>
              </View>
            </Card.Content>
          </Card>

          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Icon name="local-florist" size={24} color="#FF9800" />
              <View style={styles.statText}>
                <Text style={styles.statValue}>
                  {user?.farms?.reduce((total, farm) => total + (farm.crops?.length || 0), 0)}
                </Text>
                <Text style={styles.statLabel}>{t('crops')}</Text>
              </View>
            </Card.Content>
          </Card>

          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Icon name="warning" size={24} color={getFloodRiskColor(weatherData?.floodRisk?.level)} />
              <View style={styles.statText}>
                <Text style={[styles.statValue, { color: getFloodRiskColor(weatherData?.floodRisk?.level) }]}>
                  {getFloodRiskText(weatherData?.floodRisk?.level)}
                </Text>
                <Text style={styles.statLabel}>{t('flood_risk')}</Text>
              </View>
            </Card.Content>
          </Card>
        </View>

        {/* Active Alerts */}
        {alerts.length > 0 && (
          <View style={styles.alertsContainer}>
            <Text style={styles.sectionTitle}>{t('active_alerts')}</Text>
            {alerts.slice(0, 3).map((alert, index) => (
              <AlertCard
                key={index}
                alert={alert}
                onPress={() => navigation.navigate('Features', { screen: 'FloodAlerts' })}
              />
            ))}
          </View>
        )}

        {/* Weather Overview */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>{t('weather_overview')}</Text>
          <WeatherCard
            weatherData={weatherData}
            onPress={() => navigation.navigate('Weather')}
          />
        </View>

        {/* Soil Moisture */}
        {soilData && (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>{t('soil_moisture')}</Text>
            <SoilMoistureCard
              soilData={soilData}
              onPress={() => navigation.navigate('Soil')}
            />
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>{t('quick_actions')}</Text>
          <QuickActions onActionPress={handleQuickAction} />
        </View>

        {/* Recent Activity */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>{t('recent_activity')}</Text>
          <Card style={styles.activityCard}>
            <Card.Content>
              <View style={styles.activityItem}>
                <Icon name="cloud-done" size={20} color="#4CAF50" />
                <Text style={styles.activityText}>
                  {t('weather_data_updated')}
                </Text>
                <Text style={styles.activityTime}>
                  {weatherData?.dataSource?.lastUpdated ? 
                    new Date(weatherData.dataSource.lastUpdated).toLocaleTimeString() : 
                    t('just_now')
                  }
                </Text>
              </View>
              
              {soilData && (
                <View style={styles.activityItem}>
                  <Icon name="eco" size={20} color="#4CAF50" />
                  <Text style={styles.activityText}>
                    {t('soil_reading_recorded')}
                  </Text>
                  <Text style={styles.activityTime}>
                    {new Date(soilData.createdAt).toLocaleTimeString()}
                  </Text>
                </View>
              )}
            </Card.Content>
          </Card>
        </View>

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Floating Action Button */}
      <FAB
        style={styles.fab}
        icon="camera-alt"
        onPress={() => navigation.navigate('Features', { screen: 'CropHealth' })}
        label={t('scan_crop')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 4,
  },
  location: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.8,
    marginTop: 2,
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: -20,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    marginHorizontal: 4,
    elevation: 2,
  },
  statContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  statText: {
    marginLeft: 8,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  alertsContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  activityCard: {
    elevation: 2,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  activityText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    color: '#333',
  },
  activityTime: {
    fontSize: 12,
    color: '#666',
  },
  bottomSpacing: {
    height: 100,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#2E7D32',
  },
});

export default HomeScreen;
