const mongoose = require('mongoose');

const soilReadingSchema = new mongoose.Schema({
  // Farm and Location Information
  farmId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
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

  // Soil Moisture Data
  moisture: {
    surface: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      validate: {
        validator: function(v) {
          return v >= 0 && v <= 100;
        },
        message: 'Surface moisture must be between 0 and 100'
      }
    },
    deep: {
      type: Number,
      min: 0,
      max: 100
    },
    average: {
      type: Number,
      min: 0,
      max: 100
    },
    trend: {
      type: String,
      enum: ['increasing', 'decreasing', 'stable'],
      default: 'stable'
    },
    status: {
      type: String,
      enum: ['dry', 'moist', 'wet', 'saturated'],
      required: true
    }
  },

  // Soil Health Parameters
  health: {
    ph: {
      type: Number,
      min: 0,
      max: 14,
      required: true
    },
    organicMatter: {
      type: Number,
      min: 0,
      max: 100
    },
    nitrogen: {
      type: Number,
      min: 0,
      max: 1000
    },
    phosphorus: {
      type: Number,
      min: 0,
      max: 1000
    },
    potassium: {
      type: Number,
      min: 0,
      max: 1000
    },
    carbon: {
      type: Number,
      min: 0,
      max: 100
    },
    calcium: {
      type: Number,
      min: 0,
      max: 1000
    },
    magnesium: {
      type: Number,
      min: 0,
      max: 1000
    },
    sulfur: {
      type: Number,
      min: 0,
      max: 1000
    },
    micronutrients: {
      iron: Number,
      zinc: Number,
      copper: Number,
      manganese: Number,
      boron: Number
    }
  },

  // Physical Properties
  physical: {
    texture: {
      type: String,
      enum: ['clay', 'sandy', 'loamy', 'silty', 'clay_loam', 'sandy_loam'],
      required: true
    },
    structure: {
      type: String,
      enum: ['granular', 'blocky', 'platy', 'prismatic', 'columnar', 'single_grain']
    },
    porosity: {
      type: Number,
      min: 0,
      max: 100
    },
    bulkDensity: {
      type: Number,
      min: 0.5,
      max: 2.0
    },
    waterHoldingCapacity: {
      type: Number,
      min: 0,
      max: 100
    },
    infiltrationRate: {
      type: Number,
      min: 0,
      max: 100
    }
  },

  // Biological Properties
  biological: {
    microbialActivity: {
      type: String,
      enum: ['low', 'moderate', 'high', 'very_high']
    },
    earthwormPopulation: {
      type: String,
      enum: ['none', 'low', 'moderate', 'high']
    },
    rootHealth: {
      type: String,
      enum: ['poor', 'fair', 'good', 'excellent']
    },
    diseasePresence: {
      type: Boolean,
      default: false
    },
    pestPresence: {
      type: Boolean,
      default: false
    }
  },

  // Environmental Conditions
  environmental: {
    temperature: {
      type: Number,
      min: -10,
      max: 50
    },
    humidity: {
      type: Number,
      min: 0,
      max: 100
    },
    rainfall: {
      last24Hours: Number,
      last7Days: Number
    },
    irrigation: {
      lastIrrigation: Date,
      method: {
        type: String,
        enum: ['rainfed', 'well', 'canal', 'drip', 'sprinkler', 'flood']
      },
      amount: Number
    }
  },

  // Data Source and Quality
  dataSource: {
    type: {
      type: String,
      enum: ['sensor', 'manual', 'lab_test', 'farmer_report', 'satellite'],
      required: true
    },
    deviceId: String,
    accuracy: {
      type: Number,
      min: 0,
      max: 100,
      default: 95
    },
    calibrationDate: Date,
    lastCalibration: Date
  },

  // Analysis and Recommendations
  analysis: {
    overallHealth: {
      type: String,
      enum: ['poor', 'fair', 'good', 'excellent'],
      required: true
    },
    healthScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true
    },
    recommendations: [{
      type: {
        type: String,
        enum: ['fertilizer', 'irrigation', 'drainage', 'tillage', 'organic_matter', 'ph_adjustment']
      },
      priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical']
      },
      message: String,
      messageMalayalam: String,
      action: String,
      timeline: String,
      cost: Number
    }],
    cropSuitability: [{
      crop: String,
      suitability: {
        type: String,
        enum: ['not_suitable', 'poor', 'fair', 'good', 'excellent']
      },
      reasons: [String],
      modifications: [String]
    }]
  },

  // Historical Comparison
  comparison: {
    previousReading: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SoilReading'
    },
    changes: {
      moisture: Number,
      ph: Number,
      organicMatter: Number,
      healthScore: Number
    },
    trendAnalysis: {
      moistureTrend: {
        type: String,
        enum: ['improving', 'declining', 'stable']
      },
      healthTrend: {
        type: String,
        enum: ['improving', 'declining', 'stable']
      }
    }
  },

  // Crop Information (if applicable)
  crop: {
    name: String,
    variety: String,
    growthStage: {
      type: String,
      enum: ['seedling', 'vegetative', 'flowering', 'fruiting', 'maturity', 'harvest']
    },
    plantingDate: Date,
    expectedHarvest: Date
  },

  // Notes and Observations
  notes: {
    farmer: String,
    expert: String,
    observations: [String],
    images: [String],
    weatherConditions: String
  }

}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for soil health summary
soilReadingSchema.virtual('summary').get(function() {
  const health = this.analysis.overallHealth;
  const moisture = this.moisture.status;
  const ph = this.health.ph;
  
  let summary = `Soil health: ${health}. Moisture: ${moisture}. pH: ${ph}`;
  
  if (this.analysis.recommendations.length > 0) {
    const highPriority = this.analysis.recommendations.filter(r => r.priority === 'high' || r.priority === 'critical');
    if (highPriority.length > 0) {
      summary += ` ${highPriority.length} urgent recommendations.`;
    }
  }
  
  return summary;
});

// Virtual for Malayalam summary
soilReadingSchema.virtual('summaryMalayalam').get(function() {
  const healthMap = {
    'poor': 'മോശം',
    'fair': 'ശരാശരി',
    'good': 'നല്ലത്',
    'excellent': 'മികച്ചത്'
  };
  
  const moistureMap = {
    'dry': 'വരണ്ട',
    'moist': 'ഈർപ്പമുള്ള',
    'wet': 'നനഞ്ഞ',
    'saturated': 'തുങ്ങിനിൽക്കുന്ന'
  };
  
  const health = healthMap[this.analysis.overallHealth] || this.analysis.overallHealth;
  const moisture = moistureMap[this.moisture.status] || this.moisture.status;
  
  return `മണ്ണിന്റെ ആരോഗ്യം: ${health}. ഈർപ്പം: ${moisture}. pH: ${this.health.ph}`;
});

// Indexes for better performance
soilReadingSchema.index({ farmId: 1, createdAt: -1 });
soilReadingSchema.index({ 'location.district': 1, createdAt: -1 });
soilReadingSchema.index({ 'location.coordinates': '2dsphere' });
soilReadingSchema.index({ 'analysis.overallHealth': 1 });
soilReadingSchema.index({ 'moisture.status': 1 });
soilReadingSchema.index({ createdAt: -1 });

// Pre-save middleware to calculate health score
soilReadingSchema.pre('save', function(next) {
  if (this.isNew || this.isModified('health') || this.isModified('physical') || this.isModified('biological')) {
    this.analysis.healthScore = this.calculateHealthScore();
    this.analysis.overallHealth = this.determineOverallHealth(this.analysis.healthScore);
  }
  
  if (this.isNew || this.isModified('moisture')) {
    this.moisture.average = (this.moisture.surface + (this.moisture.deep || this.moisture.surface)) / 2;
  }
  
  next();
});

// Method to calculate soil health score
soilReadingSchema.methods.calculateHealthScore = function() {
  let score = 0;
  let factors = 0;
  
  // pH factor (20% weight)
  const optimalPh = 6.5;
  const phScore = Math.max(0, 20 - Math.abs(this.health.ph - optimalPh) * 2);
  score += phScore;
  factors++;
  
  // Organic matter factor (25% weight)
  if (this.health.organicMatter) {
    const omScore = Math.min(this.health.organicMatter / 4, 25); // Optimal: 4%
    score += omScore;
    factors++;
  }
  
  // Moisture factor (20% weight)
  const moistureScore = this.moisture.average > 30 && this.moisture.average < 80 ? 20 : 
                       this.moisture.average > 20 && this.moisture.average < 90 ? 15 : 10;
  score += moistureScore;
  factors++;
  
  // Nutrient balance factor (20% weight)
  if (this.health.nitrogen && this.health.phosphorus && this.health.potassium) {
    const npkRatio = (this.health.nitrogen + this.health.phosphorus + this.health.potassium) / 3;
    const nutrientScore = Math.min(npkRatio / 10, 20); // Assuming optimal around 10
    score += nutrientScore;
    factors++;
  }
  
  // Physical properties factor (15% weight)
  if (this.physical.waterHoldingCapacity) {
    const physicalScore = Math.min(this.physical.waterHoldingCapacity / 2, 15);
    score += physicalScore;
    factors++;
  }
  
  return Math.round(score);
};

// Method to determine overall health category
soilReadingSchema.methods.determineOverallHealth = function(score) {
  if (score >= 80) return 'excellent';
  if (score >= 60) return 'good';
  if (score >= 40) return 'fair';
  return 'poor';
};

// Method to generate recommendations
soilReadingSchema.methods.generateRecommendations = function() {
  const recommendations = [];
  
  // pH recommendations
  if (this.health.ph < 6.0) {
    recommendations.push({
      type: 'ph_adjustment',
      priority: 'high',
      message: 'Soil pH is too acidic. Add lime to increase pH.',
      messageMalayalam: 'മണ്ണിന്റെ pH വളരെ അമ്ലീയമാണ്. pH വർദ്ധിപ്പിക്കാൻ ചുണ്ണാമ്പ് ചേർക്കുക.',
      action: 'Apply agricultural lime at 2-4 tons per hectare',
      timeline: 'Before next planting season',
      cost: 5000
    });
  } else if (this.health.ph > 8.0) {
    recommendations.push({
      type: 'ph_adjustment',
      priority: 'medium',
      message: 'Soil pH is too alkaline. Add sulfur or organic matter.',
      messageMalayalam: 'മണ്ണിന്റെ pH വളരെ ക്ഷാരമാണ്. സൾഫർ അല്ലെങ്കിൽ ജൈവവസ്തുക്കൾ ചേർക്കുക.',
      action: 'Apply elemental sulfur at 1-2 tons per hectare',
      timeline: 'Before next planting season',
      cost: 3000
    });
  }
  
  // Moisture recommendations
  if (this.moisture.average < 30) {
    recommendations.push({
      type: 'irrigation',
      priority: 'high',
      message: 'Soil moisture is critically low. Immediate irrigation needed.',
      messageMalayalam: 'മണ്ണിന്റെ ഈർപ്പം വളരെ കുറവാണ്. ഉടനടി നനയ്ക്കൽ ആവശ്യമാണ്.',
      action: 'Apply 25-30mm of water',
      timeline: 'Within 24 hours',
      cost: 2000
    });
  }
  
  // Organic matter recommendations
  if (this.health.organicMatter < 2) {
    recommendations.push({
      type: 'organic_matter',
      priority: 'medium',
      message: 'Low organic matter content. Add compost or manure.',
      messageMalayalam: 'ജൈവവസ്തുക്കളുടെ അളവ് കുറവാണ്. കമ്പോസ്റ്റ് അല്ലെങ്കിൽ കാലിവളം ചേർക്കുക.',
      action: 'Apply 10-15 tons of compost per hectare',
      timeline: 'Before next planting season',
      cost: 15000
    });
  }
  
  // Nutrient recommendations
  if (this.health.nitrogen < 50) {
    recommendations.push({
      type: 'fertilizer',
      priority: 'medium',
      message: 'Low nitrogen content. Apply nitrogen fertilizer.',
      messageMalayalam: 'നൈട്രജൻ അളവ് കുറവാണ്. നൈട്രജൻ വളം ചേർക്കുക.',
      action: 'Apply urea at 100-150 kg per hectare',
      timeline: 'During vegetative growth',
      cost: 4000
    });
  }
  
  this.analysis.recommendations = recommendations;
  return recommendations;
};

// Static method to get latest reading for farm
soilReadingSchema.statics.getLatestForFarm = function(farmId) {
  return this.findOne({ farmId })
    .sort({ createdAt: -1 })
    .populate('farmId', 'firstName lastName farms');
};

// Static method to get soil health trends
soilReadingSchema.statics.getHealthTrends = function(farmId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return this.find({
    farmId,
    createdAt: { $gte: startDate }
  }).sort({ createdAt: 1 }).select('moisture health analysis createdAt');
};

module.exports = mongoose.model('SoilReading', soilReadingSchema);
