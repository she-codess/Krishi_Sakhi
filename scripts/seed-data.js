const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('../server/models/User');
const WeatherData = require('../server/models/WeatherData');
const SoilReading = require('../server/models/SoilReading');

// Sample data
const sampleUsers = [
  {
    firstName: 'Rajesh',
    lastName: 'Kumar',
    email: 'rajesh@example.com',
    phone: '9876543210',
    password: 'password123',
    aadhaarNumber: '123456789012',
    farmerId: 'FARM001',
    address: {
      village: 'Kochi',
      panchayat: 'Kochi Municipal Corporation',
      district: 'Ernakulam',
      pincode: '682001',
      coordinates: {
        latitude: 9.9312,
        longitude: 76.2673
      }
    },
    farms: [
      {
        name: 'Main Farm',
        area: 2.5,
        areaUnit: 'acres',
        soilType: 'loamy',
        crops: [
          {
            name: 'Rice',
            variety: 'Basmati',
            plantingDate: new Date('2023-06-01'),
            expectedHarvestDate: new Date('2023-10-01'),
            area: 1.0,
            status: 'growing'
          },
          {
            name: 'Coconut',
            variety: 'Tall',
            plantingDate: new Date('2020-01-01'),
            expectedHarvestDate: new Date('2023-12-01'),
            area: 1.5,
            status: 'fruiting'
          }
        ],
        irrigationType: 'well'
      }
    ],
    language: 'malayalam',
    isVerified: true
  },
  {
    firstName: 'Priya',
    lastName: 'Menon',
    email: 'priya@example.com',
    phone: '9876543211',
    password: 'password123',
    aadhaarNumber: '123456789013',
    farmerId: 'FARM002',
    address: {
      village: 'Thrissur',
      panchayat: 'Thrissur Municipal Corporation',
      district: 'Thrissur',
      pincode: '680001',
      coordinates: {
        latitude: 10.5276,
        longitude: 76.2144
      }
    },
    farms: [
      {
        name: 'Green Valley Farm',
        area: 3.0,
        areaUnit: 'acres',
        soilType: 'clay',
        crops: [
          {
            name: 'Banana',
            variety: 'Nendran',
            plantingDate: new Date('2023-03-01'),
            expectedHarvestDate: new Date('2023-09-01'),
            area: 2.0,
            status: 'growing'
          },
          {
            name: 'Rubber',
            variety: 'RRII 105',
            plantingDate: new Date('2018-01-01'),
            expectedHarvestDate: new Date('2023-12-01'),
            area: 1.0,
            status: 'fruiting'
          }
        ],
        irrigationType: 'drip'
      }
    ],
    language: 'malayalam',
    isVerified: true
  },
  {
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@keralasmartfarmer.com',
    phone: '9876543212',
    password: 'admin123',
    address: {
      village: 'Thiruvananthapuram',
      panchayat: 'Thiruvananthapuram Municipal Corporation',
      district: 'Thiruvananthapuram',
      pincode: '695001',
      coordinates: {
        latitude: 8.5241,
        longitude: 76.9366
      }
    },
    role: 'admin',
    language: 'english',
    isVerified: true
  }
];

const sampleWeatherData = [
  {
    location: {
      district: 'Ernakulam',
      village: 'Kochi',
      coordinates: {
        latitude: 9.9312,
        longitude: 76.2673
      }
    },
    current: {
      temperature: {
        current: 28.5,
        feelsLike: 30.2,
        min: 24.0,
        max: 32.0
      },
      humidity: 75,
      pressure: 1013.25,
      wind: {
        speed: 12.5,
        direction: 180,
        gust: 15.2
      },
      visibility: 10.0,
      uvIndex: 6,
      cloudCover: 40
    },
    rainfall: {
      current: {
        intensity: 5.2,
        lastHour: 5.2,
        last24Hours: 15.8,
        last7Days: 45.2
      }
    },
    floodRisk: {
      level: 'moderate',
      factors: [
        {
          factor: 'rainfall',
          value: 15.8,
          weight: 40,
          impact: 'negative'
        },
        {
          factor: 'soil_saturation',
          value: 65,
          weight: 20,
          impact: 'negative'
        }
      ],
      soilSaturation: 65
    },
    agricultural: {
      soilMoisture: {
        surface: 45,
        deep: 55,
        trend: 'stable'
      },
      evapotranspiration: 4.2,
      growingDegreeDays: 1250,
      heatStress: {
        level: 'mild',
        duration: 2
      },
      pestRisk: {
        level: 'moderate',
        pests: ['aphids', 'whiteflies']
      }
    },
    alerts: [
      {
        type: 'heavy_rain',
        severity: 'warning',
        message: 'Heavy rainfall expected. Avoid outdoor activities.',
        messageMalayalam: 'കനത്ത മഴ പ്രതീക്ഷിക്കുന്നു. പുറത്തുള്ള പ്രവർത്തനങ്ങൾ ഒഴിവാക്കുക.',
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 6 * 60 * 60 * 1000),
        isActive: true
      }
    ],
    dataSource: {
      type: 'api',
      provider: 'openweather',
      accuracy: 95,
      lastUpdated: new Date()
    }
  },
  {
    location: {
      district: 'Thrissur',
      village: 'Thrissur',
      coordinates: {
        latitude: 10.5276,
        longitude: 76.2144
      }
    },
    current: {
      temperature: {
        current: 29.2,
        feelsLike: 31.5,
        min: 25.0,
        max: 33.0
      },
      humidity: 70,
      pressure: 1012.5,
      wind: {
        speed: 10.8,
        direction: 200,
        gust: 13.5
      },
      visibility: 12.0,
      uvIndex: 7,
      cloudCover: 30
    },
    rainfall: {
      current: {
        intensity: 2.1,
        lastHour: 2.1,
        last24Hours: 8.5,
        last7Days: 32.8
      }
    },
    floodRisk: {
      level: 'low',
      factors: [
        {
          factor: 'rainfall',
          value: 8.5,
          weight: 40,
          impact: 'neutral'
        },
        {
          factor: 'soil_saturation',
          value: 45,
          weight: 20,
          impact: 'neutral'
        }
      ],
      soilSaturation: 45
    },
    agricultural: {
      soilMoisture: {
        surface: 35,
        deep: 45,
        trend: 'stable'
      },
      evapotranspiration: 4.8,
      growingDegreeDays: 1300,
      heatStress: {
        level: 'moderate',
        duration: 4
      },
      pestRisk: {
        level: 'low',
        pests: []
      }
    },
    alerts: [],
    dataSource: {
      type: 'api',
      provider: 'openweather',
      accuracy: 95,
      lastUpdated: new Date()
    }
  }
];

const sampleSoilReadings = [
  {
    farmId: null, // Will be set after user creation
    location: {
      district: 'Ernakulam',
      village: 'Kochi',
      coordinates: {
        latitude: 9.9312,
        longitude: 76.2673
      }
    },
    moisture: {
      surface: 45,
      deep: 55,
      average: 50,
      trend: 'stable',
      status: 'moist'
    },
    health: {
      ph: 6.5,
      organicMatter: 3.2,
      nitrogen: 120,
      phosphorus: 45,
      potassium: 180,
      carbon: 1.8,
      calcium: 250,
      magnesium: 80,
      sulfur: 15,
      micronutrients: {
        iron: 8.5,
        zinc: 2.1,
        copper: 1.2,
        manganese: 4.8,
        boron: 0.8
      }
    },
    physical: {
      texture: 'loamy',
      structure: 'granular',
      porosity: 45,
      bulkDensity: 1.2,
      waterHoldingCapacity: 35,
      infiltrationRate: 25
    },
    biological: {
      microbialActivity: 'high',
      earthwormPopulation: 'moderate',
      rootHealth: 'good',
      diseasePresence: false,
      pestPresence: false
    },
    environmental: {
      temperature: 28.5,
      humidity: 75,
      rainfall: {
        last24Hours: 5.2,
        last7Days: 25.8
      },
      irrigation: {
        lastIrrigation: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        method: 'well',
        amount: 30
      }
    },
    dataSource: {
      type: 'manual',
      accuracy: 95,
      lastCalibration: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    },
    crop: {
      name: 'Rice',
      variety: 'Basmati',
      growthStage: 'vegetative',
      plantingDate: new Date('2023-06-01'),
      expectedHarvest: new Date('2023-10-01')
    },
    notes: {
      farmer: 'Soil looks healthy with good moisture retention',
      observations: ['Good moisture retention', 'No visible pests', 'Healthy root development']
    }
  },
  {
    farmId: null, // Will be set after user creation
    location: {
      district: 'Thrissur',
      village: 'Thrissur',
      coordinates: {
        latitude: 10.5276,
        longitude: 76.2144
      }
    },
    moisture: {
      surface: 35,
      deep: 45,
      average: 40,
      trend: 'decreasing',
      status: 'dry'
    },
    health: {
      ph: 7.2,
      organicMatter: 2.1,
      nitrogen: 85,
      phosphorus: 35,
      potassium: 150,
      carbon: 1.2,
      calcium: 200,
      magnesium: 60,
      sulfur: 12,
      micronutrients: {
        iron: 6.8,
        zinc: 1.8,
        copper: 1.0,
        manganese: 3.5,
        boron: 0.6
      }
    },
    physical: {
      texture: 'clay',
      structure: 'blocky',
      porosity: 35,
      bulkDensity: 1.4,
      waterHoldingCapacity: 40,
      infiltrationRate: 15
    },
    biological: {
      microbialActivity: 'moderate',
      earthwormPopulation: 'low',
      rootHealth: 'fair',
      diseasePresence: false,
      pestPresence: true
    },
    environmental: {
      temperature: 29.2,
      humidity: 70,
      rainfall: {
        last24Hours: 2.1,
        last7Days: 15.2
      },
      irrigation: {
        lastIrrigation: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        method: 'drip',
        amount: 25
      }
    },
    dataSource: {
      type: 'sensor',
      deviceId: 'sensor_001',
      accuracy: 98,
      lastCalibration: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000)
    },
    crop: {
      name: 'Banana',
      variety: 'Nendran',
      growthStage: 'vegetative',
      plantingDate: new Date('2023-03-01'),
      expectedHarvest: new Date('2023-09-01')
    },
    notes: {
      farmer: 'Soil needs more organic matter and irrigation',
      observations: ['Low moisture content', 'Some pest activity observed', 'Needs fertilizer application']
    }
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/kerala-smart-farmer');
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await WeatherData.deleteMany({});
    await SoilReading.deleteMany({});
    console.log('🗑️ Cleared existing data');

    // Create users
    const createdUsers = [];
    for (const userData of sampleUsers) {
      const user = new User(userData);
      await user.save();
      createdUsers.push(user);
      console.log(`👤 Created user: ${user.firstName} ${user.lastName}`);
    }

    // Create weather data
    for (const weatherData of sampleWeatherData) {
      const weather = new WeatherData(weatherData);
      await weather.save();
      console.log(`🌤️ Created weather data for ${weather.location.district}`);
    }

    // Create soil readings
    for (let i = 0; i < sampleSoilReadings.length; i++) {
      const soilData = { ...sampleSoilReadings[i] };
      soilData.farmId = createdUsers[i]._id;
      
      const soilReading = new SoilReading(soilData);
      await soilReading.save();
      console.log(`🌱 Created soil reading for ${soilReading.location.district}`);
    }

    console.log('✅ Database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`- Users: ${createdUsers.length}`);
    console.log(`- Weather Data: ${sampleWeatherData.length}`);
    console.log(`- Soil Readings: ${sampleSoilReadings.length}`);
    
    console.log('\n🔑 Test Credentials:');
    console.log('Farmer Login:');
    console.log('  Email: rajesh@example.com');
    console.log('  Password: password123');
    console.log('\nAdmin Login:');
    console.log('  Email: admin@keralasmartfarmer.com');
    console.log('  Password: admin123');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await mongoose.connection.close();
    console.log('📦 Database connection closed');
  }
}

// Run seeding
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };
