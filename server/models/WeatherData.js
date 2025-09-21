const mongoose = require('mongoose');

const weatherDataSchema = new mongoose.Schema({
  // Location Information
  location: {
    district: {
      type: String,
      required: true,
      enum: [
        'Thiruvananthapuram', 'Kollam', 'Pathanamthitta', 'Alappuzha',
        'Kottayam', 'Idukki', 'Ernakulam', 'Thrissur',
        'Palakkad', 'Malappuram', 'Kozhikode', 'Wayanad',
        'Kannur', 'Kasaragod'
      ]
    },
    village: String,
    panchayat: String,
    coordinates: {
      latitude: {
        type: Number,
        required: true,
        min: 8.0,
        max: 12.5
      },
      longitude: {
        type: Number,
        required: true,
        min: 74.0,
        max: 77.5
      }
    }
  },

  // Weather Data
  current: {
    temperature: {
      current: {
        type: Number,
        required: true,
        min: -10,
        max: 50
      },
      feelsLike: Number,
      min: Number,
      max: Number
    },
    humidity: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    pressure: {
      type: Number,
      min: 800,
      max: 1100
    },
    wind: {
      speed: {
        type: Number,
        min: 0,
        max: 200
      },
      direction: {
        type: Number,
        min: 0,
        max: 360
      },
      gust: Number
    },
    visibility: Number,
    uvIndex: {
      type: Number,
      min: 0,
      max: 11
    },
    cloudCover: {
      type: Number,
      min: 0,
      max: 100
    }
  },

  // Rainfall Data
  rainfall: {
    current: {
      intensity: {
        type: Number,
        min: 0,
        max: 100
      },
      lastHour: Number,
      last24Hours: Number,
      last7Days: Number
    },
    forecast: [{
      date: Date,
      expected: Number,
      probability: {
        type: Number,
        min: 0,
        max: 100
      }
    }]
  },

  // Flood Risk Assessment
  floodRisk: {
    level: {
      type: String,
      enum: ['low', 'moderate', 'high', 'critical'],
      default: 'low'
    },
    factors: [{
      factor: {
        type: String,
        enum: ['rainfall', 'river_level', 'soil_saturation', 'drainage', 'topography']
      },
      value: Number,
      weight: Number,
      impact: {
        type: String,
        enum: ['positive', 'negative', 'neutral']
      }
    }],
    riverLevels: [{
      riverName: String,
      currentLevel: Number,
      dangerLevel: Number,
      floodLevel: Number,
      status: {
        type: String,
        enum: ['normal', 'alert', 'warning', 'danger']
      }
    }],
    soilSaturation: {
      type: Number,
      min: 0,
      max: 100
    }
  },

  // Agricultural Weather Conditions
  agricultural: {
    soilMoisture: {
      surface: {
        type: Number,
        min: 0,
        max: 100
      },
      deep: {
        type: Number,
        min: 0,
        max: 100
      },
      trend: {
        type: String,
        enum: ['increasing', 'decreasing', 'stable']
      }
    },
    evapotranspiration: Number,
    growingDegreeDays: Number,
    chillHours: Number,
    heatStress: {
      level: {
        type: String,
        enum: ['none', 'mild', 'moderate', 'severe']
      },
      duration: Number
    },
    pestRisk: {
      level: {
        type: String,
        enum: ['low', 'moderate', 'high']
      },
      pests: [String]
    }
  },

  // Data Source and Quality
  dataSource: {
    type: {
      type: String,
      enum: ['api', 'sensor', 'manual', 'satellite'],
      required: true
    },
    provider: {
      type: String,
      enum: ['openweather', 'imd', 'local_sensor', 'farmer_report'],
      required: true
    },
    accuracy: {
      type: Number,
      min: 0,
      max: 100
    },
    lastUpdated: {
      type: Date,
      required: true,
      default: Date.now
    }
  },

  // Alerts and Warnings
  alerts: [{
    type: {
      type: String,
      enum: ['flood', 'heavy_rain', 'drought', 'heat_wave', 'cold_wave', 'storm', 'pest_outbreak']
    },
    severity: {
      type: String,
      enum: ['info', 'warning', 'alert', 'critical']
    },
    message: String,
    messageMalayalam: String,
    validFrom: Date,
    validUntil: Date,
    isActive: {
      type: Boolean,
      default: true
    }
  }],

  // Historical Data
  historical: {
    averageTemperature: Number,
    averageRainfall: Number,
    extremeEvents: [{
      type: String,
      date: Date,
      intensity: Number,
      impact: String
    }]
  }

}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for weather summary
weatherDataSchema.virtual('summary').get(function() {
  const temp = this.current.temperature.current;
  const rain = this.rainfall.current.intensity;
  const flood = this.floodRisk.level;
  
  let summary = '';
  
  if (temp > 35) summary += 'Hot weather. ';
  else if (temp < 20) summary += 'Cool weather. ';
  else summary += 'Pleasant weather. ';
  
  if (rain > 10) summary += 'Heavy rainfall expected. ';
  else if (rain > 5) summary += 'Moderate rainfall. ';
  else if (rain > 0) summary += 'Light rainfall. ';
  else summary += 'No rainfall. ';
  
  if (flood === 'critical') summary += 'CRITICAL FLOOD RISK! ';
  else if (flood === 'high') summary += 'High flood risk. ';
  else if (flood === 'moderate') summary += 'Moderate flood risk. ';
  else summary += 'Low flood risk. ';
  
  return summary.trim();
});

// Indexes for better performance
weatherDataSchema.index({ 'location.district': 1, createdAt: -1 });
weatherDataSchema.index({ 'location.coordinates': '2dsphere' });
weatherDataSchema.index({ 'dataSource.lastUpdated': -1 });
weatherDataSchema.index({ 'floodRisk.level': 1 });
weatherDataSchema.index({ createdAt: -1 });

// Static method to get latest weather for district
weatherDataSchema.statics.getLatestByDistrict = function(district) {
  return this.findOne({ 'location.district': district })
    .sort({ 'dataSource.lastUpdated': -1 });
};

// Static method to get weather history
weatherDataSchema.statics.getHistory = function(district, days = 7) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return this.find({
    'location.district': district,
    createdAt: { $gte: startDate }
  }).sort({ createdAt: -1 });
};

// Static method to find high flood risk areas
weatherDataSchema.statics.findHighFloodRisk = function() {
  return this.find({
    'floodRisk.level': { $in: ['high', 'critical'] },
    'alerts.isActive': true
  }).sort({ 'floodRisk.level': -1 });
};

// Method to calculate flood risk score
weatherDataSchema.methods.calculateFloodRisk = function() {
  let score = 0;
  
  // Rainfall factor (40% weight)
  const rainfallScore = Math.min(this.rainfall.current.last24Hours / 50, 1) * 40;
  score += rainfallScore;
  
  // Soil saturation factor (30% weight)
  const soilScore = (this.floodRisk.soilSaturation / 100) * 30;
  score += soilScore;
  
  // River level factor (20% weight)
  const riverScore = this.floodRisk.riverLevels.reduce((acc, river) => {
    const ratio = river.currentLevel / river.dangerLevel;
    return acc + Math.min(ratio, 1) * (20 / this.floodRisk.riverLevels.length);
  }, 0);
  score += riverScore;
  
  // Topography factor (10% weight) - simplified
  const topoScore = 10; // This would be calculated based on elevation data
  score += topoScore;
  
  // Determine risk level
  if (score >= 80) return 'critical';
  if (score >= 60) return 'high';
  if (score >= 40) return 'moderate';
  return 'low';
};

// Method to generate agricultural advice
weatherDataSchema.methods.getAgriculturalAdvice = function() {
  const advice = [];
  
  // Soil moisture advice
  if (this.agricultural.soilMoisture.surface < 30) {
    advice.push({
      type: 'irrigation',
      message: 'Soil moisture is low. Consider irrigation.',
      messageMalayalam: 'മണ്ണിന്റെ ഈർപ്പം കുറവാണ്. നനയ്ക്കൽ പരിഗണിക്കുക.',
      priority: 'high'
    });
  }
  
  // Rainfall advice
  if (this.rainfall.current.intensity > 20) {
    advice.push({
      type: 'drainage',
      message: 'Heavy rainfall expected. Ensure proper drainage.',
      messageMalayalam: 'കനത്ത മഴ പ്രതീക്ഷിക്കുന്നു. ശരിയായ ജലനിർഗ്ഗമനം ഉറപ്പാക്കുക.',
      priority: 'high'
    });
  }
  
  // Temperature advice
  if (this.current.temperature.current > 35) {
    advice.push({
      type: 'heat_protection',
      message: 'High temperature. Protect crops from heat stress.',
      messageMalayalam: 'ഉയർന്ന താപനില. വിളകളെ താപ സമ്മർദ്ദത്തിൽ നിന്ന് സംരക്ഷിക്കുക.',
      priority: 'medium'
    });
  }
  
  return advice;
};

module.exports = mongoose.model('WeatherData', weatherDataSchema);
