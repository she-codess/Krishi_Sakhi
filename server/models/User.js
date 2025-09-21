const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Basic Information
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [50, 'First name cannot exceed 50 characters']
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    unique: true,
    trim: true,
    match: [/^[6-9]\d{9}$/, 'Please enter a valid Indian phone number']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },

  // Authentication
  aadhaarNumber: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    match: [/^\d{12}$/, 'Aadhaar number must be 12 digits']
  },
  farmerId: {
    type: String,
    unique: true,
    sparse: true,
    trim: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: String,
  passwordResetToken: String,
  passwordResetExpires: Date,

  // Location Information
  address: {
    houseNumber: String,
    street: String,
    village: {
      type: String,
      required: [true, 'Village is required']
    },
    panchayat: {
      type: String,
      required: [true, 'Panchayat is required']
    },
    district: {
      type: String,
      required: [true, 'District is required'],
      enum: [
        'Thiruvananthapuram', 'Kollam', 'Pathanamthitta', 'Alappuzha',
        'Kottayam', 'Idukki', 'Ernakulam', 'Thrissur',
        'Palakkad', 'Malappuram', 'Kozhikode', 'Wayanad',
        'Kannur', 'Kasaragod'
      ]
    },
    pincode: {
      type: String,
      required: [true, 'Pincode is required'],
      match: [/^\d{6}$/, 'Pincode must be 6 digits']
    },
    coordinates: {
      latitude: {
        type: Number,
        min: 8.0,
        max: 12.5
      },
      longitude: {
        type: Number,
        min: 74.0,
        max: 77.5
      }
    }
  },

  // Farm Information
  farms: [{
    name: {
      type: String,
      required: true
    },
    area: {
      type: Number,
      required: true,
      min: 0.01
    },
    areaUnit: {
      type: String,
      enum: ['acres', 'hectares', 'cents'],
      default: 'acres'
    },
    soilType: {
      type: String,
      enum: ['clay', 'sandy', 'loamy', 'red', 'black', 'laterite'],
      required: true
    },
    crops: [{
      name: String,
      variety: String,
      plantingDate: Date,
      expectedHarvestDate: Date,
      area: Number,
      status: {
        type: String,
        enum: ['planted', 'growing', 'flowering', 'fruiting', 'harvested'],
        default: 'planted'
      }
    }],
    irrigationType: {
      type: String,
      enum: ['rainfed', 'well', 'canal', 'drip', 'sprinkler'],
      default: 'rainfed'
    }
  }],

  // Preferences
  language: {
    type: String,
    enum: ['malayalam', 'english'],
    default: 'malayalam'
  },
  notifications: {
    email: {
      type: Boolean,
      default: true
    },
    sms: {
      type: Boolean,
      default: true
    },
    push: {
      type: Boolean,
      default: true
    },
    floodAlerts: {
      type: Boolean,
      default: true
    },
    weatherUpdates: {
      type: Boolean,
      default: true
    },
    marketPrices: {
      type: Boolean,
      default: true
    },
    governmentSchemes: {
      type: Boolean,
      default: true
    }
  },

  // Device Information
  devices: [{
    deviceId: String,
    deviceType: {
      type: String,
      enum: ['mobile', 'web', 'tablet']
    },
    fcmToken: String,
    lastActive: Date,
    isActive: {
      type: Boolean,
      default: true
    }
  }],

  // Subscription and Premium Features
  subscription: {
    type: {
      type: String,
      enum: ['free', 'premium', 'enterprise'],
      default: 'free'
    },
    startDate: Date,
    endDate: Date,
    features: [String]
  },

  // Activity Tracking
  lastLogin: Date,
  loginCount: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },

  // Emergency Contacts
  emergencyContacts: [{
    name: String,
    phone: String,
    relationship: String,
    isPrimary: {
      type: Boolean,
      default: false
    }
  }]

}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for total farm area
userSchema.virtual('totalFarmArea').get(function() {
  return this.farms.reduce((total, farm) => total + farm.area, 0);
});

// Indexes for better performance
userSchema.index({ email: 1 });
userSchema.index({ phone: 1 });
userSchema.index({ 'address.district': 1 });
userSchema.index({ 'address.village': 1 });
userSchema.index({ 'address.coordinates': '2dsphere' });
userSchema.index({ createdAt: -1 });

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to get public profile
userSchema.methods.getPublicProfile = function() {
  const userObject = this.toObject();
  delete userObject.password;
  delete userObject.verificationToken;
  delete userObject.passwordResetToken;
  delete userObject.passwordResetExpires;
  return userObject;
};

// Method to update last login
userSchema.methods.updateLastLogin = function() {
  this.lastLogin = new Date();
  this.loginCount += 1;
  return this.save();
};

// Static method to find farmers by location
userSchema.statics.findByLocation = function(district, village = null) {
  const query = { 'address.district': district };
  if (village) {
    query['address.village'] = village;
  }
  return this.find(query).select('firstName lastName phone address farms');
};

// Static method to find farmers within radius
userSchema.statics.findWithinRadius = function(coordinates, radiusInKm) {
  return this.find({
    'address.coordinates': {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [coordinates.longitude, coordinates.latitude]
        },
        $maxDistance: radiusInKm * 1000 // Convert km to meters
      }
    }
  });
};

module.exports = mongoose.model('User', userSchema);
