const axios = require('axios');
const WeatherData = require('../models/WeatherData');
const { AppError } = require('../middleware/errorHandler');

class WeatherService {
  constructor() {
    this.openWeatherApiKey = process.env.OPENWEATHER_API_KEY;
    this.imdApiKey = process.env.IMD_API_KEY;
    this.updateInterval = 15 * 60 * 1000; // 15 minutes
    this.isRunning = false;
  }

  // Start automatic weather updates
  startWeatherUpdates() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    console.log('🌤️ Starting weather update service...');
    
    // Initial update
    this.updateAllDistricts();
    
    // Set up interval for regular updates
    setInterval(() => {
      this.updateAllDistricts();
    }, this.updateInterval);
  }

  // Stop weather updates
  stopWeatherUpdates() {
    this.isRunning = false;
    console.log('🌤️ Weather update service stopped');
  }

  // Update weather data for all Kerala districts
  async updateAllDistricts() {
    const districts = [
      'Thiruvananthapuram', 'Kollam', 'Pathanamthitta', 'Alappuzha',
      'Kottayam', 'Idukki', 'Ernakulam', 'Thrissur',
      'Palakkad', 'Malappuram', 'Kozhikode', 'Wayanad',
      'Kannur', 'Kasaragod'
    ];

    try {
      const updatePromises = districts.map(district => this.updateDistrictWeather(district));
      await Promise.allSettled(updatePromises);
      console.log(`🌤️ Weather update completed for ${districts.length} districts`);
    } catch (error) {
      console.error('❌ Error updating weather data:', error.message);
    }
  }

  // Update weather data for a specific district
  async updateDistrictWeather(district) {
    try {
      const coordinates = this.getDistrictCoordinates(district);
      const weatherData = await this.fetchWeatherData(coordinates);
      const floodRisk = await this.calculateFloodRisk(district, weatherData);
      
      const weatherRecord = new WeatherData({
        location: {
          district,
          coordinates: {
            latitude: coordinates.lat,
            longitude: coordinates.lon
          }
        },
        current: weatherData.current,
        rainfall: weatherData.rainfall,
        floodRisk,
        agricultural: weatherData.agricultural,
        dataSource: {
          type: 'api',
          provider: 'openweather',
          accuracy: 95,
          lastUpdated: new Date()
        },
        alerts: await this.generateAlerts(district, weatherData, floodRisk)
      });

      await weatherRecord.save();
      console.log(`✅ Weather updated for ${district}`);
      
      return weatherRecord;
    } catch (error) {
      console.error(`❌ Error updating weather for ${district}:`, error.message);
      throw error;
    }
  }

  // Fetch weather data from OpenWeatherMap API
  async fetchWeatherData(coordinates) {
    try {
      const response = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
        params: {
          lat: coordinates.lat,
          lon: coordinates.lon,
          appid: this.openWeatherApiKey,
          units: 'metric'
        },
        timeout: 10000
      });

      const data = response.data;
      
      return {
        current: {
          temperature: {
            current: data.main.temp,
            feelsLike: data.main.feels_like,
            min: data.main.temp_min,
            max: data.main.temp_max
          },
          humidity: data.main.humidity,
          pressure: data.main.pressure,
          wind: {
            speed: data.wind.speed,
            direction: data.wind.deg,
            gust: data.wind.gust
          },
          visibility: data.visibility / 1000, // Convert to km
          uvIndex: 0, // Would need UV index API
          cloudCover: data.clouds.all
        },
        rainfall: {
          current: {
            intensity: data.rain?.['1h'] || 0,
            lastHour: data.rain?.['1h'] || 0,
            last24Hours: 0, // Would need historical data
            last7Days: 0 // Would need historical data
          }
        },
        agricultural: {
          soilMoisture: {
            surface: this.estimateSoilMoisture(data.main.humidity, data.rain?.['1h'] || 0),
            deep: this.estimateSoilMoisture(data.main.humidity, data.rain?.['1h'] || 0, true),
            trend: 'stable'
          },
          evapotranspiration: this.calculateEvapotranspiration(data.main.temp, data.main.humidity, data.wind.speed),
          growingDegreeDays: this.calculateGrowingDegreeDays(data.main.temp),
          heatStress: {
            level: this.assessHeatStress(data.main.temp, data.main.humidity),
            duration: 0
          },
          pestRisk: {
            level: this.assessPestRisk(data.main.temp, data.main.humidity),
            pests: []
          }
        }
      };
    } catch (error) {
      console.error('Error fetching weather data:', error.message);
      throw new AppError('Failed to fetch weather data', 503);
    }
  }

  // Calculate flood risk for a district
  async calculateFloodRisk(district, weatherData) {
    try {
      // Get historical rainfall data
      const historicalData = await WeatherData.find({
        'location.district': district,
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
      }).sort({ createdAt: -1 }).limit(7);

      const totalRainfall7Days = historicalData.reduce((sum, record) => 
        sum + (record.rainfall?.current?.last24Hours || 0), 0
      );

      const currentRainfall = weatherData.rainfall.current.lastHour;
      const soilSaturation = this.calculateSoilSaturation(totalRainfall7Days, currentRainfall);

      // Calculate flood risk score
      let riskScore = 0;
      
      // Rainfall factor (40% weight)
      if (currentRainfall > 20) riskScore += 40;
      else if (currentRainfall > 10) riskScore += 25;
      else if (currentRainfall > 5) riskScore += 15;
      
      // 7-day rainfall factor (30% weight)
      if (totalRainfall7Days > 200) riskScore += 30;
      else if (totalRainfall7Days > 100) riskScore += 20;
      else if (totalRainfall7Days > 50) riskScore += 10;
      
      // Soil saturation factor (20% weight)
      if (soilSaturation > 90) riskScore += 20;
      else if (soilSaturation > 70) riskScore += 15;
      else if (soilSaturation > 50) riskScore += 10;
      
      // District-specific factor (10% weight)
      const districtRisk = this.getDistrictFloodRisk(district);
      riskScore += districtRisk;

      // Determine risk level
      let riskLevel = 'low';
      if (riskScore >= 80) riskLevel = 'critical';
      else if (riskScore >= 60) riskLevel = 'high';
      else if (riskScore >= 40) riskLevel = 'moderate';

      return {
        level: riskLevel,
        factors: [
          {
            factor: 'rainfall',
            value: currentRainfall,
            weight: 40,
            impact: currentRainfall > 10 ? 'negative' : 'neutral'
          },
          {
            factor: 'soil_saturation',
            value: soilSaturation,
            weight: 20,
            impact: soilSaturation > 70 ? 'negative' : 'neutral'
          }
        ],
        riverLevels: await this.getRiverLevels(district),
        soilSaturation
      };
    } catch (error) {
      console.error('Error calculating flood risk:', error.message);
      return {
        level: 'low',
        factors: [],
        riverLevels: [],
        soilSaturation: 0
      };
    }
  }

  // Generate weather alerts
  async generateAlerts(district, weatherData, floodRisk) {
    const alerts = [];

    // Flood alerts
    if (floodRisk.level === 'critical') {
      alerts.push({
        type: 'flood',
        severity: 'critical',
        message: 'CRITICAL FLOOD RISK! Evacuation may be required.',
        messageMalayalam: 'വിനാശകരമായ വെള്ളപ്പൊക്ക അപകടം! താമസിക്കുന്നവർ ഒഴിപ്പിക്കേണ്ടി വരാം.',
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 24 * 60 * 60 * 1000),
        isActive: true
      });
    } else if (floodRisk.level === 'high') {
      alerts.push({
        type: 'flood',
        severity: 'alert',
        message: 'High flood risk. Stay alert and prepare for evacuation.',
        messageMalayalam: 'ഉയർന്ന വെള്ളപ്പൊക്ക അപകടം. ശ്രദ്ധാലുവായിരിക്കുകയും ഒഴിപ്പിക്കലിനായി തയ്യാറാകുകയും ചെയ്യുക.',
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 12 * 60 * 60 * 1000),
        isActive: true
      });
    }

    // Heavy rain alerts
    if (weatherData.rainfall.current.intensity > 20) {
      alerts.push({
        type: 'heavy_rain',
        severity: 'warning',
        message: 'Heavy rainfall expected. Avoid outdoor activities.',
        messageMalayalam: 'കനത്ത മഴ പ്രതീക്ഷിക്കുന്നു. പുറത്തുള്ള പ്രവർത്തനങ്ങൾ ഒഴിവാക്കുക.',
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 6 * 60 * 60 * 1000),
        isActive: true
      });
    }

    // Heat wave alerts
    if (weatherData.current.temperature.current > 40) {
      alerts.push({
        type: 'heat_wave',
        severity: 'warning',
        message: 'Extreme heat warning. Stay hydrated and avoid sun exposure.',
        messageMalayalam: 'അതിരുകടന്ന ചൂട് മുന്നറിയിപ്പ്. ഹൈഡ്രേറ്റഡ് ആയിരിക്കുകയും സൂര്യപ്രകാശം ഒഴിവാക്കുകയും ചെയ്യുക.',
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 8 * 60 * 60 * 1000),
        isActive: true
      });
    }

    return alerts;
  }

  // Helper methods
  getDistrictCoordinates(district) {
    const coordinates = {
      'Thiruvananthapuram': { lat: 8.5241, lon: 76.9366 },
      'Kollam': { lat: 8.8932, lon: 76.6141 },
      'Pathanamthitta': { lat: 9.2648, lon: 76.7870 },
      'Alappuzha': { lat: 9.4981, lon: 76.3388 },
      'Kottayam': { lat: 9.5900, lon: 76.5222 },
      'Idukki': { lat: 9.8497, lon: 76.8999 },
      'Ernakulam': { lat: 9.9816, lon: 76.2999 },
      'Thrissur': { lat: 10.5276, lon: 76.2144 },
      'Palakkad': { lat: 10.7867, lon: 76.6548 },
      'Malappuram': { lat: 11.0404, lon: 76.0810 },
      'Kozhikode': { lat: 11.2588, lon: 75.7804 },
      'Wayanad': { lat: 11.6850, lon: 76.1319 },
      'Kannur': { lat: 11.8745, lon: 75.3704 },
      'Kasaragod': { lat: 12.5000, lon: 74.9833 }
    };
    
    return coordinates[district] || { lat: 10.8505, lon: 76.2711 }; // Default to Kerala center
  }

  estimateSoilMoisture(humidity, rainfall, isDeep = false) {
    let baseMoisture = humidity * 0.6; // Base moisture from humidity
    baseMoisture += rainfall * 2; // Rainfall contribution
    
    if (isDeep) {
      baseMoisture *= 0.8; // Deep soil is typically drier
    }
    
    return Math.min(Math.max(baseMoisture, 0), 100);
  }

  calculateEvapotranspiration(temp, humidity, windSpeed) {
    // Simplified ET calculation
    const saturationVaporPressure = 0.6108 * Math.exp((17.27 * temp) / (temp + 237.3));
    const actualVaporPressure = saturationVaporPressure * (humidity / 100);
    const vaporPressureDeficit = saturationVaporPressure - actualVaporPressure;
    
    return vaporPressureDeficit * (1 + windSpeed * 0.1) * 0.1;
  }

  calculateGrowingDegreeDays(temp) {
    const baseTemp = 10; // Base temperature for most crops
    return Math.max(0, temp - baseTemp);
  }

  assessHeatStress(temp, humidity) {
    const heatIndex = temp + (humidity * 0.1);
    
    if (heatIndex > 45) return 'severe';
    if (heatIndex > 40) return 'moderate';
    if (heatIndex > 35) return 'mild';
    return 'none';
  }

  assessPestRisk(temp, humidity) {
    // High humidity and moderate temperature favor pest development
    if (humidity > 80 && temp > 25 && temp < 35) return 'high';
    if (humidity > 70 && temp > 20 && temp < 40) return 'moderate';
    return 'low';
  }

  calculateSoilSaturation(totalRainfall7Days, currentRainfall) {
    // Simplified soil saturation calculation
    const saturation = Math.min((totalRainfall7Days + currentRainfall) / 3, 100);
    return Math.round(saturation);
  }

  getDistrictFloodRisk(district) {
    // District-specific flood risk factors
    const floodProneDistricts = {
      'Alappuzha': 8,
      'Kottayam': 7,
      'Ernakulam': 6,
      'Thrissur': 5,
      'Malappuram': 6,
      'Kozhikode': 5,
      'Kannur': 4,
      'Kasaragod': 3
    };
    
    return floodProneDistricts[district] || 2;
  }

  async getRiverLevels(district) {
    // This would integrate with actual river level monitoring systems
    // For now, return mock data
    return [
      {
        riverName: 'Periyar',
        currentLevel: 2.5,
        dangerLevel: 3.0,
        floodLevel: 4.0,
        status: 'normal'
      }
    ];
  }

  // Get current weather for a district
  async getCurrentWeather(district) {
    try {
      const weatherData = await WeatherData.findOne({ 'location.district': district })
        .sort({ 'dataSource.lastUpdated': -1 });
      
      if (!weatherData) {
        // If no data exists, fetch fresh data
        return await this.updateDistrictWeather(district);
      }
      
      // Check if data is fresh (less than 30 minutes old)
      const dataAge = Date.now() - weatherData.dataSource.lastUpdated.getTime();
      if (dataAge > 30 * 60 * 1000) {
        // Data is stale, fetch fresh data
        return await this.updateDistrictWeather(district);
      }
      
      return weatherData;
    } catch (error) {
      console.error(`Error getting current weather for ${district}:`, error.message);
      throw new AppError('Failed to get weather data', 503);
    }
  }

  // Get weather forecast
  async getWeatherForecast(district, days = 7) {
    try {
      const coordinates = this.getDistrictCoordinates(district);
      
      const response = await axios.get('https://api.openweathermap.org/data/2.5/forecast', {
        params: {
          lat: coordinates.lat,
          lon: coordinates.lon,
          appid: this.openWeatherApiKey,
          units: 'metric',
          cnt: days * 8 // 8 forecasts per day (every 3 hours)
        },
        timeout: 10000
      });

      const forecasts = response.data.list.slice(0, days * 8);
      
      // Group forecasts by day
      const dailyForecasts = {};
      
      forecasts.forEach(forecast => {
        const date = new Date(forecast.dt * 1000).toDateString();
        
        if (!dailyForecasts[date]) {
          dailyForecasts[date] = {
            date: new Date(forecast.dt * 1000),
            temperature: {
              min: forecast.main.temp_min,
              max: forecast.main.temp_max,
              average: forecast.main.temp
            },
            humidity: forecast.main.humidity,
            rainfall: forecast.rain?.['3h'] || 0,
            windSpeed: forecast.wind.speed,
            description: forecast.weather[0].description,
            icon: forecast.weather[0].icon
          };
        } else {
          // Update min/max temperatures
          dailyForecasts[date].temperature.min = Math.min(
            dailyForecasts[date].temperature.min, 
            forecast.main.temp_min
          );
          dailyForecasts[date].temperature.max = Math.max(
            dailyForecasts[date].temperature.max, 
            forecast.main.temp_max
          );
          dailyForecasts[date].rainfall += forecast.rain?.['3h'] || 0;
        }
      });

      return Object.values(dailyForecasts).slice(0, days);
    } catch (error) {
      console.error('Error getting weather forecast:', error.message);
      throw new AppError('Failed to get weather forecast', 503);
    }
  }
}

module.exports = new WeatherService();
