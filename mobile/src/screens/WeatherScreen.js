import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { Card, Title, Paragraph, Button, Chip, ProgressBar } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { useNavigation } from '@react-navigation/native';

// Context
import { useAuth } from '../context/AuthContext';
import { useWeather } from '../context/WeatherContext';
import { useLanguage } from '../context/LanguageContext';

// Components
import WeatherCard from '../components/WeatherCard';
import AlertCard from '../components/AlertCard';
import ForecastCard from '../components/ForecastCard';

// Services
import { WeatherService } from '../services/WeatherService';

const { width } = Dimensions.get('window');

const WeatherScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { weatherData, forecastData, refreshWeather, refreshForecast } = useWeather();
  const { t } = useLanguage();
  
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTab, setSelectedTab] = useState('current');
  const [historicalData, setHistoricalData] = useState([]);

  useEffect(() => {
    loadWeatherData();
  }, []);

  const loadWeatherData = async () => {
    try {
      if (user?.address?.district) {
        await Promise.all([
          refreshWeather(user.address.district),
          refreshForecast(user.address.district),
          loadHistoricalData()
        ]);
      }
    } catch (error) {
      console.error('Error loading weather data:', error);
    }
  };

  const loadHistoricalData = async () => {
    try {
      const data = await WeatherService.getHistory(user.address.district, 7);
      setHistoricalData(data);
    } catch (error) {
      console.error('Error loading historical data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadWeatherData();
    setRefreshing(false);
  };

  const getWeatherIcon = (condition) => {
    switch (condition?.toLowerCase()) {
      case 'clear':
      case 'sunny':
        return 'wb-sunny';
      case 'cloudy':
      case 'overcast':
        return 'cloud';
      case 'rain':
      case 'rainy':
        return 'grain';
      case 'thunderstorm':
        return 'flash-on';
      case 'fog':
      case 'mist':
        return 'foggy';
      default:
        return 'wb-cloudy';
    }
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

  const renderCurrentWeather = () => (
    <View style={styles.tabContent}>
      {/* Current Weather Card */}
      <Card style={styles.weatherCard}>
        <Card.Content>
          <View style={styles.currentWeatherHeader}>
            <View style={styles.temperatureSection}>
              <Icon 
                name={getWeatherIcon(weatherData?.current?.description)} 
                size={60} 
                color="#FF9800" 
              />
              <View style={styles.temperatureInfo}>
                <Text style={styles.temperature}>
                  {weatherData?.current?.temperature?.current || '--'}°C
                </Text>
                <Text style={styles.feelsLike}>
                  {t('feels_like')} {weatherData?.current?.temperature?.feelsLike || '--'}°C
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.weatherDetails}>
            <View style={styles.detailItem}>
              <Icon name="opacity" size={20} color="#2196F3" />
              <Text style={styles.detailText}>
                {weatherData?.current?.humidity || '--'}% {t('humidity')}
              </Text>
            </View>
            <View style={styles.detailItem}>
              <Icon name="air" size={20} color="#4CAF50" />
              <Text style={styles.detailText}>
                {weatherData?.current?.wind?.speed || '--'} km/h {t('wind')}
              </Text>
            </View>
            <View style={styles.detailItem}>
              <Icon name="visibility" size={20} color="#9C27B0" />
              <Text style={styles.detailText}>
                {weatherData?.current?.visibility || '--'} km {t('visibility')}
              </Text>
            </View>
            <View style={styles.detailItem}>
              <Icon name="compress" size={20} color="#FF5722" />
              <Text style={styles.detailText}>
                {weatherData?.current?.pressure || '--'} hPa {t('pressure')}
              </Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* Rainfall Information */}
      <Card style={styles.rainfallCard}>
        <Card.Content>
          <Title style={styles.cardTitle}>{t('rainfall_information')}</Title>
          <View style={styles.rainfallStats}>
            <View style={styles.rainfallItem}>
              <Text style={styles.rainfallValue}>
                {weatherData?.rainfall?.current?.intensity || '0'} mm
              </Text>
              <Text style={styles.rainfallLabel}>{t('current')}</Text>
            </View>
            <View style={styles.rainfallItem}>
              <Text style={styles.rainfallValue}>
                {weatherData?.rainfall?.current?.lastHour || '0'} mm
              </Text>
              <Text style={styles.rainfallLabel}>{t('last_hour')}</Text>
            </View>
            <View style={styles.rainfallItem}>
              <Text style={styles.rainfallValue}>
                {weatherData?.rainfall?.current?.last24Hours || '0'} mm
              </Text>
              <Text style={styles.rainfallLabel}>{t('last_24h')}</Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* Flood Risk Assessment */}
      <Card style={styles.floodRiskCard}>
        <Card.Content>
          <Title style={styles.cardTitle}>{t('flood_risk_assessment')}</Title>
          <View style={styles.floodRiskContent}>
            <View style={styles.floodRiskLevel}>
              <Chip 
                style={[styles.riskChip, { backgroundColor: getFloodRiskColor(weatherData?.floodRisk?.level) }]}
                textStyle={styles.riskChipText}
              >
                {getFloodRiskText(weatherData?.floodRisk?.level)}
              </Chip>
            </View>
            
            <View style={styles.floodRiskFactors}>
              <Text style={styles.factorsTitle}>{t('risk_factors')}</Text>
              {weatherData?.floodRisk?.factors?.map((factor, index) => (
                <View key={index} style={styles.factorItem}>
                  <Text style={styles.factorName}>{t(factor.factor)}</Text>
                  <ProgressBar 
                    progress={factor.value / 100} 
                    color={factor.impact === 'negative' ? '#F57C00' : '#4CAF50'}
                    style={styles.factorProgress}
                  />
                  <Text style={styles.factorValue}>{factor.value}%</Text>
                </View>
              ))}
            </View>

            {weatherData?.floodRisk?.soilSaturation && (
              <View style={styles.soilSaturation}>
                <Text style={styles.soilSaturationLabel}>{t('soil_saturation')}</Text>
                <ProgressBar 
                  progress={weatherData.floodRisk.soilSaturation / 100} 
                  color={weatherData.floodRisk.soilSaturation > 70 ? '#F57C00' : '#4CAF50'}
                  style={styles.soilSaturationProgress}
                />
                <Text style={styles.soilSaturationValue}>
                  {weatherData.floodRisk.soilSaturation}%
                </Text>
              </View>
            )}
          </View>
        </Card.Content>
      </Card>
    </View>
  );

  const renderForecast = () => (
    <View style={styles.tabContent}>
      {forecastData?.map((day, index) => (
        <ForecastCard key={index} forecast={day} />
      ))}
    </View>
  );

  const renderCharts = () => {
    if (historicalData.length === 0) {
      return (
        <View style={styles.tabContent}>
          <Card style={styles.noDataCard}>
            <Card.Content>
              <Text style={styles.noDataText}>{t('no_historical_data')}</Text>
            </Card.Content>
          </Card>
        </View>
      );
    }

    // Prepare chart data
    const temperatureData = {
      labels: historicalData.slice(0, 7).map(item => 
        new Date(item.createdAt).toLocaleDateString()
      ),
      datasets: [{
        data: historicalData.slice(0, 7).map(item => 
          item.current?.temperature?.current || 0
        ),
        color: (opacity = 1) => `rgba(255, 152, 0, ${opacity})`,
        strokeWidth: 2
      }]
    };

    const rainfallData = {
      labels: historicalData.slice(0, 7).map(item => 
        new Date(item.createdAt).toLocaleDateString()
      ),
      datasets: [{
        data: historicalData.slice(0, 7).map(item => 
          item.rainfall?.current?.intensity || 0
        ),
        color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`,
        strokeWidth: 2
      }]
    };

    return (
      <View style={styles.tabContent}>
        <Card style={styles.chartCard}>
          <Card.Content>
            <Title style={styles.cardTitle}>{t('temperature_trend')}</Title>
            <LineChart
              data={temperatureData}
              width={width - 60}
              height={200}
              chartConfig={{
                backgroundColor: '#ffffff',
                backgroundGradientFrom: '#ffffff',
                backgroundGradientTo: '#ffffff',
                decimalPlaces: 1,
                color: (opacity = 1) => `rgba(255, 152, 0, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                style: {
                  borderRadius: 16
                },
                propsForDots: {
                  r: '4',
                  strokeWidth: '2',
                  stroke: '#FF9800'
                }
              }}
              bezier
              style={styles.chart}
            />
          </Card.Content>
        </Card>

        <Card style={styles.chartCard}>
          <Card.Content>
            <Title style={styles.cardTitle}>{t('rainfall_trend')}</Title>
            <BarChart
              data={rainfallData}
              width={width - 60}
              height={200}
              chartConfig={{
                backgroundColor: '#ffffff',
                backgroundGradientFrom: '#ffffff',
                backgroundGradientTo: '#ffffff',
                decimalPlaces: 1,
                color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                style: {
                  borderRadius: 16
                }
              }}
              style={styles.chart}
            />
          </Card.Content>
        </Card>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#2E7D32', '#388E3C']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Icon name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>{t('weather')}</Text>
            <Text style={styles.headerSubtitle}>
              {user?.address?.district}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={onRefresh}
          >
            <Icon name="refresh" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Tab Navigation */}
      <View style={styles.tabNavigation}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'current' && styles.activeTab]}
          onPress={() => setSelectedTab('current')}
        >
          <Text style={[styles.tabText, selectedTab === 'current' && styles.activeTabText]}>
            {t('current')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'forecast' && styles.activeTab]}
          onPress={() => setSelectedTab('forecast')}
        >
          <Text style={[styles.tabText, selectedTab === 'forecast' && styles.activeTabText]}>
            {t('forecast')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'charts' && styles.activeTab]}
          onPress={() => setSelectedTab('charts')}
        >
          <Text style={[styles.tabText, selectedTab === 'charts' && styles.activeTabText]}>
            {t('charts')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {selectedTab === 'current' && renderCurrentWeather()}
        {selectedTab === 'forecast' && renderForecast()}
        {selectedTab === 'charts' && renderCharts()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.8,
    marginTop: 2,
  },
  refreshButton: {
    padding: 8,
  },
  tabNavigation: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    elevation: 2,
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#2E7D32',
  },
  tabText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#2E7D32',
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  tabContent: {
    padding: 20,
  },
  weatherCard: {
    marginBottom: 16,
    elevation: 2,
  },
  currentWeatherHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  temperatureSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  temperatureInfo: {
    marginLeft: 16,
  },
  temperature: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#333',
  },
  feelsLike: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  weatherDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '48%',
    marginBottom: 12,
  },
  detailText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#333',
  },
  rainfallCard: {
    marginBottom: 16,
    elevation: 2,
  },
  rainfallStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  rainfallItem: {
    alignItems: 'center',
  },
  rainfallValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  rainfallLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  floodRiskCard: {
    marginBottom: 16,
    elevation: 2,
  },
  floodRiskContent: {
    marginTop: 8,
  },
  floodRiskLevel: {
    alignItems: 'center',
    marginBottom: 16,
  },
  riskChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  riskChipText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  floodRiskFactors: {
    marginBottom: 16,
  },
  factorsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  factorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  factorName: {
    width: 80,
    fontSize: 14,
    color: '#333',
  },
  factorProgress: {
    flex: 1,
    height: 8,
    marginHorizontal: 8,
  },
  factorValue: {
    width: 40,
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
  },
  soilSaturation: {
    marginTop: 8,
  },
  soilSaturationLabel: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
  },
  soilSaturationProgress: {
    height: 8,
    marginBottom: 4,
  },
  soilSaturationValue: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  chartCard: {
    marginBottom: 16,
    elevation: 2,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  noDataCard: {
    elevation: 2,
  },
  noDataText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    paddingVertical: 20,
  },
});

export default WeatherScreen;
