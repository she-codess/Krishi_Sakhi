const express = require('express');
const router = express.Router();
const weatherService = require('../services/weatherService');
const { authMiddleware, optionalAuthMiddleware } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

// @route   GET /api/weather/current/:district
// @desc    Get current weather for a district
// @access  Public
router.get('/current/:district', optionalAuthMiddleware, asyncHandler(async (req, res) => {
  const { district } = req.params;
  
  if (!district) {
    return res.status(400).json({
      success: false,
      message: 'District parameter is required'
    });
  }

  const weatherData = await weatherService.getCurrentWeather(district);
  
  res.json({
    success: true,
    data: weatherData,
    message: 'Weather data retrieved successfully'
  });
}));

// @route   GET /api/weather/forecast/:district
// @desc    Get weather forecast for a district
// @access  Public
router.get('/forecast/:district', optionalAuthMiddleware, asyncHandler(async (req, res) => {
  const { district } = req.params;
  const { days = 7 } = req.query;
  
  if (!district) {
    return res.status(400).json({
      success: false,
      message: 'District parameter is required'
    });
  }

  const forecast = await weatherService.getWeatherForecast(district, parseInt(days));
  
  res.json({
    success: true,
    data: forecast,
    message: 'Weather forecast retrieved successfully'
  });
}));

// @route   GET /api/weather/alerts/:district
// @desc    Get active weather alerts for a district
// @access  Public
router.get('/alerts/:district', optionalAuthMiddleware, asyncHandler(async (req, res) => {
  const { district } = req.params;
  
  if (!district) {
    return res.status(400).json({
      success: false,
      message: 'District parameter is required'
    });
  }

  const WeatherData = require('../models/WeatherData');
  const weatherData = await WeatherData.findOne({ 'location.district': district })
    .sort({ 'dataSource.lastUpdated': -1 });
  
  if (!weatherData) {
    return res.json({
      success: true,
      data: [],
      message: 'No weather data found for this district'
    });
  }

  const activeAlerts = weatherData.alerts.filter(alert => 
    alert.isActive && 
    new Date() >= alert.validFrom && 
    new Date() <= alert.validUntil
  );
  
  res.json({
    success: true,
    data: activeAlerts,
    message: 'Active alerts retrieved successfully'
  });
}));

// @route   GET /api/weather/flood-risk/:district
// @desc    Get flood risk assessment for a district
// @access  Public
router.get('/flood-risk/:district', optionalAuthMiddleware, asyncHandler(async (req, res) => {
  const { district } = req.params;
  
  if (!district) {
    return res.status(400).json({
      success: false,
      message: 'District parameter is required'
    });
  }

  const WeatherData = require('../models/WeatherData');
  const weatherData = await WeatherData.findOne({ 'location.district': district })
    .sort({ 'dataSource.lastUpdated': -1 });
  
  if (!weatherData) {
    return res.status(404).json({
      success: false,
      message: 'No weather data found for this district'
    });
  }

  const floodRisk = {
    level: weatherData.floodRisk.level,
    factors: weatherData.floodRisk.factors,
    riverLevels: weatherData.floodRisk.riverLevels,
    soilSaturation: weatherData.floodRisk.soilSaturation,
    lastUpdated: weatherData.dataSource.lastUpdated
  };
  
  res.json({
    success: true,
    data: floodRisk,
    message: 'Flood risk assessment retrieved successfully'
  });
}));

// @route   GET /api/weather/history/:district
// @desc    Get historical weather data for a district
// @access  Public
router.get('/history/:district', optionalAuthMiddleware, asyncHandler(async (req, res) => {
  const { district } = req.params;
  const { days = 7 } = req.query;
  
  if (!district) {
    return res.status(400).json({
      success: false,
      message: 'District parameter is required'
    });
  }

  const WeatherData = require('../models/WeatherData');
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - parseInt(days));
  
  const historicalData = await WeatherData.find({
    'location.district': district,
    createdAt: { $gte: startDate }
  }).sort({ createdAt: -1 }).limit(parseInt(days) * 24); // Assuming hourly data
  
  res.json({
    success: true,
    data: historicalData,
    message: 'Historical weather data retrieved successfully'
  });
}));

// @route   GET /api/weather/agricultural/:district
// @desc    Get agricultural weather conditions for a district
// @access  Public
router.get('/agricultural/:district', optionalAuthMiddleware, asyncHandler(async (req, res) => {
  const { district } = req.params;
  
  if (!district) {
    return res.status(400).json({
      success: false,
      message: 'District parameter is required'
    });
  }

  const WeatherData = require('../models/WeatherData');
  const weatherData = await WeatherData.findOne({ 'location.district': district })
    .sort({ 'dataSource.lastUpdated': -1 });
  
  if (!weatherData) {
    return res.status(404).json({
      success: false,
      message: 'No weather data found for this district'
    });
  }

  const agriculturalData = {
    soilMoisture: weatherData.agricultural.soilMoisture,
    evapotranspiration: weatherData.agricultural.evapotranspiration,
    growingDegreeDays: weatherData.agricultural.growingDegreeDays,
    heatStress: weatherData.agricultural.heatStress,
    pestRisk: weatherData.agricultural.pestRisk,
    advice: weatherData.getAgriculturalAdvice(),
    lastUpdated: weatherData.dataSource.lastUpdated
  };
  
  res.json({
    success: true,
    data: agriculturalData,
    message: 'Agricultural weather data retrieved successfully'
  });
}));

// @route   GET /api/weather/districts
// @desc    Get list of all Kerala districts with current weather summary
// @access  Public
router.get('/districts', optionalAuthMiddleware, asyncHandler(async (req, res) => {
  const WeatherData = require('../models/WeatherData');
  
  const districts = [
    'Thiruvananthapuram', 'Kollam', 'Pathanamthitta', 'Alappuzha',
    'Kottayam', 'Idukki', 'Ernakulam', 'Thrissur',
    'Palakkad', 'Malappuram', 'Kozhikode', 'Wayanad',
    'Kannur', 'Kasaragod'
  ];

  const districtWeather = await Promise.all(
    districts.map(async (district) => {
      const weatherData = await WeatherData.findOne({ 'location.district': district })
        .sort({ 'dataSource.lastUpdated': -1 });
      
      if (!weatherData) {
        return {
          district,
          temperature: null,
          rainfall: null,
          floodRisk: 'unknown',
          alerts: 0,
          lastUpdated: null
        };
      }

      return {
        district,
        temperature: weatherData.current.temperature.current,
        rainfall: weatherData.rainfall.current.intensity,
        floodRisk: weatherData.floodRisk.level,
        alerts: weatherData.alerts.filter(alert => alert.isActive).length,
        lastUpdated: weatherData.dataSource.lastUpdated
      };
    })
  );
  
  res.json({
    success: true,
    data: districtWeather,
    message: 'District weather summary retrieved successfully'
  });
}));

// @route   POST /api/weather/update/:district
// @desc    Manually trigger weather update for a district
// @access  Private (Admin only)
router.post('/update/:district', authMiddleware, asyncHandler(async (req, res) => {
  const { district } = req.params;
  
  // Check if user is admin
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required'
    });
  }
  
  if (!district) {
    return res.status(400).json({
      success: false,
      message: 'District parameter is required'
    });
  }

  try {
    const weatherData = await weatherService.updateDistrictWeather(district);
    
    res.json({
      success: true,
      data: weatherData,
      message: 'Weather data updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update weather data',
      error: error.message
    });
  }
}));

// @route   GET /api/weather/summary
// @desc    Get overall weather summary for Kerala
// @access  Public
router.get('/summary', optionalAuthMiddleware, asyncHandler(async (req, res) => {
  const WeatherData = require('../models/WeatherData');
  
  // Get latest data for all districts
  const allWeatherData = await WeatherData.find({})
    .sort({ 'dataSource.lastUpdated': -1 })
    .limit(14); // One per district

  const summary = {
    totalDistricts: 14,
    activeAlerts: 0,
    highFloodRisk: 0,
    averageTemperature: 0,
    totalRainfall: 0,
    criticalAlerts: []
  };

  let totalTemp = 0;
  let totalRainfall = 0;
  let validDistricts = 0;

  allWeatherData.forEach(data => {
    if (data.current?.temperature?.current) {
      totalTemp += data.current.temperature.current;
      validDistricts++;
    }
    
    if (data.rainfall?.current?.intensity) {
      totalRainfall += data.rainfall.current.intensity;
    }
    
    if (data.floodRisk?.level === 'high' || data.floodRisk?.level === 'critical') {
      summary.highFloodRisk++;
    }
    
    const activeAlerts = data.alerts.filter(alert => alert.isActive);
    summary.activeAlerts += activeAlerts.length;
    
    activeAlerts.forEach(alert => {
      if (alert.severity === 'critical') {
        summary.criticalAlerts.push({
          district: data.location.district,
          type: alert.type,
          message: alert.message,
          messageMalayalam: alert.messageMalayalam
        });
      }
    });
  });

  summary.averageTemperature = validDistricts > 0 ? (totalTemp / validDistricts).toFixed(1) : 0;
  summary.totalRainfall = totalRainfall.toFixed(1);
  
  res.json({
    success: true,
    data: summary,
    message: 'Weather summary retrieved successfully'
  });
}));

module.exports = router;
