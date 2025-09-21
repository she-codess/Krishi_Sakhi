const express = require('express');
const router = express.Router();
const SoilReading = require('../models/SoilReading');
const { authMiddleware } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

// @route   POST /api/soil/reading
// @desc    Add new soil reading
// @access  Private
router.post('/reading', authMiddleware, asyncHandler(async (req, res) => {
  const {
    farmId,
    location,
    moisture,
    health,
    physical,
    biological,
    environmental,
    dataSource,
    crop,
    notes
  } = req.body;

  // Validation
  if (!farmId || !location || !moisture || !health) {
    return res.status(400).json({
      success: false,
      message: 'Farm ID, location, moisture, and health data are required'
    });
  }

  // Verify farm belongs to user
  const user = await require('../models/User').findById(req.user._id);
  const farm = user.farms.id(farmId);
  
  if (!farm) {
    return res.status(404).json({
      success: false,
      message: 'Farm not found'
    });
  }

  // Create soil reading
  const soilReading = new SoilReading({
    farmId: req.user._id,
    location: {
      district: location.district || user.address.district,
      village: location.village || user.address.village,
      coordinates: location.coordinates || user.address.coordinates
    },
    moisture,
    health,
    physical,
    biological,
    environmental,
    dataSource: {
      type: dataSource?.type || 'manual',
      deviceId: dataSource?.deviceId,
      accuracy: dataSource?.accuracy || 95,
      ...dataSource
    },
    crop,
    notes
  });

  // Generate recommendations
  soilReading.generateRecommendations();

  await soilReading.save();

  res.status(201).json({
    success: true,
    data: soilReading,
    message: 'Soil reading added successfully'
  });
}));

// @route   GET /api/soil/readings/:farmId
// @desc    Get soil readings for a farm
// @access  Private
router.get('/readings/:farmId', authMiddleware, asyncHandler(async (req, res) => {
  const { farmId } = req.params;
  const { limit = 10, page = 1 } = req.query;

  // Verify farm belongs to user
  const user = await require('../models/User').findById(req.user._id);
  const farm = user.farms.id(farmId);
  
  if (!farm) {
    return res.status(404).json({
      success: false,
      message: 'Farm not found'
    });
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  
  const readings = await SoilReading.find({ farmId })
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .skip(skip);

  const total = await SoilReading.countDocuments({ farmId });

  res.json({
    success: true,
    data: {
      readings,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
        limit: parseInt(limit)
      }
    },
    message: 'Soil readings retrieved successfully'
  });
}));

// @route   GET /api/soil/latest/:farmId
// @desc    Get latest soil reading for a farm
// @access  Private
router.get('/latest/:farmId', authMiddleware, asyncHandler(async (req, res) => {
  const { farmId } = req.params;

  // Verify farm belongs to user
  const user = await require('../models/User').findById(req.user._id);
  const farm = user.farms.id(farmId);
  
  if (!farm) {
    return res.status(404).json({
      success: false,
      message: 'Farm not found'
    });
  }

  const latestReading = await SoilReading.getLatestForFarm(farmId);

  if (!latestReading) {
    return res.status(404).json({
      success: false,
      message: 'No soil readings found for this farm'
    });
  }

  res.json({
    success: true,
    data: latestReading,
    message: 'Latest soil reading retrieved successfully'
  });
}));

// @route   GET /api/soil/trends/:farmId
// @desc    Get soil health trends for a farm
// @access  Private
router.get('/trends/:farmId', authMiddleware, asyncHandler(async (req, res) => {
  const { farmId } = req.params;
  const { days = 30 } = req.query;

  // Verify farm belongs to user
  const user = await require('../models/User').findById(req.user._id);
  const farm = user.farms.id(farmId);
  
  if (!farm) {
    return res.status(404).json({
      success: false,
      message: 'Farm not found'
    });
  }

  const trends = await SoilReading.getHealthTrends(farmId, parseInt(days));

  res.json({
    success: true,
    data: trends,
    message: 'Soil health trends retrieved successfully'
  });
}));

// @route   GET /api/soil/recommendations/:farmId
// @desc    Get soil recommendations for a farm
// @access  Private
router.get('/recommendations/:farmId', authMiddleware, asyncHandler(async (req, res) => {
  const { farmId } = req.params;

  // Verify farm belongs to user
  const user = await require('../models/User').findById(req.user._id);
  const farm = user.farms.id(farmId);
  
  if (!farm) {
    return res.status(404).json({
      success: false,
      message: 'Farm not found'
    });
  }

  const latestReading = await SoilReading.getLatestForFarm(farmId);

  if (!latestReading) {
    return res.status(404).json({
      success: false,
      message: 'No soil readings found for this farm'
    });
  }

  const recommendations = latestReading.analysis.recommendations;

  res.json({
    success: true,
    data: {
      recommendations,
      healthScore: latestReading.analysis.healthScore,
      overallHealth: latestReading.analysis.overallHealth,
      lastUpdated: latestReading.createdAt
    },
    message: 'Soil recommendations retrieved successfully'
  });
}));

// @route   GET /api/soil/crop-suitability/:farmId
// @desc    Get crop suitability analysis for a farm
// @access  Private
router.get('/crop-suitability/:farmId', authMiddleware, asyncHandler(async (req, res) => {
  const { farmId } = req.params;

  // Verify farm belongs to user
  const user = await require('../models/User').findById(req.user._id);
  const farm = user.farms.id(farmId);
  
  if (!farm) {
    return res.status(404).json({
      success: false,
      message: 'Farm not found'
    });
  }

  const latestReading = await SoilReading.getLatestForFarm(farmId);

  if (!latestReading) {
    return res.status(404).json({
      success: false,
      message: 'No soil readings found for this farm'
    });
  }

  const cropSuitability = latestReading.analysis.cropSuitability;

  res.json({
    success: true,
    data: cropSuitability,
    message: 'Crop suitability analysis retrieved successfully'
  });
}));

// @route   POST /api/soil/scan-crop
// @desc    Scan crop for disease detection
// @access  Private
router.post('/scan-crop', authMiddleware, asyncHandler(async (req, res) => {
  const { imageData, farmId, cropInfo } = req.body;

  if (!imageData || !farmId) {
    return res.status(400).json({
      success: false,
      message: 'Image data and farm ID are required'
    });
  }

  // Verify farm belongs to user
  const user = await require('../models/User').findById(req.user._id);
  const farm = user.farms.id(farmId);
  
  if (!farm) {
    return res.status(404).json({
      success: false,
      message: 'Farm not found'
    });
  }

  try {
    // TODO: Implement ML model for crop disease detection
    // For now, return mock analysis
    const analysis = await require('../services/cropHealthService').analyzeCropImage(imageData, cropInfo);

    res.json({
      success: true,
      data: analysis,
      message: 'Crop analysis completed successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to analyze crop image',
      error: error.message
    });
  }
}));

// @route   GET /api/soil/district-summary/:district
// @desc    Get soil health summary for a district
// @access  Public
router.get('/district-summary/:district', asyncHandler(async (req, res) => {
  const { district } = req.params;

  if (!district) {
    return res.status(400).json({
      success: false,
      message: 'District parameter is required'
    });
  }

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 30); // Last 30 days

  const readings = await SoilReading.find({
    'location.district': district,
    createdAt: { $gte: startDate }
  }).sort({ createdAt: -1 });

  if (readings.length === 0) {
    return res.json({
      success: true,
      data: {
        district,
        totalReadings: 0,
        averageHealthScore: 0,
        healthDistribution: {},
        recommendations: []
      },
      message: 'No soil data found for this district'
    });
  }

  // Calculate summary statistics
  const totalReadings = readings.length;
  const averageHealthScore = readings.reduce((sum, reading) => 
    sum + reading.analysis.healthScore, 0) / totalReadings;

  const healthDistribution = readings.reduce((dist, reading) => {
    const health = reading.analysis.overallHealth;
    dist[health] = (dist[health] || 0) + 1;
    return dist;
  }, {});

  // Get common recommendations
  const allRecommendations = readings.flatMap(reading => reading.analysis.recommendations);
  const recommendationCounts = allRecommendations.reduce((counts, rec) => {
    counts[rec.type] = (counts[rec.type] || 0) + 1;
    return counts;
  }, {});

  const topRecommendations = Object.entries(recommendationCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([type, count]) => ({
      type,
      frequency: count,
      percentage: Math.round((count / totalReadings) * 100)
    }));

  res.json({
    success: true,
    data: {
      district,
      totalReadings,
      averageHealthScore: Math.round(averageHealthScore),
      healthDistribution,
      topRecommendations,
      lastUpdated: readings[0]?.createdAt
    },
    message: 'District soil summary retrieved successfully'
  });
}));

// @route   PUT /api/soil/reading/:readingId
// @desc    Update soil reading
// @access  Private
router.put('/reading/:readingId', authMiddleware, asyncHandler(async (req, res) => {
  const { readingId } = req.params;
  const updateData = req.body;

  const reading = await SoilReading.findById(readingId);

  if (!reading) {
    return res.status(404).json({
      success: false,
      message: 'Soil reading not found'
    });
  }

  // Verify reading belongs to user
  if (reading.farmId.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  // Update reading
  Object.assign(reading, updateData);
  
  // Regenerate recommendations if health data changed
  if (updateData.health || updateData.moisture || updateData.physical) {
    reading.generateRecommendations();
  }

  await reading.save();

  res.json({
    success: true,
    data: reading,
    message: 'Soil reading updated successfully'
  });
}));

// @route   DELETE /api/soil/reading/:readingId
// @desc    Delete soil reading
// @access  Private
router.delete('/reading/:readingId', authMiddleware, asyncHandler(async (req, res) => {
  const { readingId } = req.params;

  const reading = await SoilReading.findById(readingId);

  if (!reading) {
    return res.status(404).json({
      success: false,
      message: 'Soil reading not found'
    });
  }

  // Verify reading belongs to user
  if (reading.farmId.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  await SoilReading.findByIdAndDelete(readingId);

  res.json({
    success: true,
    message: 'Soil reading deleted successfully'
  });
}));

module.exports = router;
