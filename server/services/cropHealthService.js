const tf = require('@tensorflow/tfjs-node');
const sharp = require('sharp');
const path = require('path');

class CropHealthService {
  constructor() {
    this.model = null;
    this.diseaseLabels = [
      'healthy',
      'bacterial_spot',
      'early_blight',
      'late_blight',
      'leaf_mold',
      'septoria_leaf_spot',
      'spider_mites',
      'target_spot',
      'yellow_leaf_curl_virus',
      'mosaic_virus',
      'powdery_mildew',
      'rust',
      'anthracnose',
      'cercospora_leaf_spot',
      'downy_mildew',
      'fusarium_wilt',
      'verticillium_wilt',
      'black_rot',
      'brown_spot',
      'scab'
    ];
    
    this.cropTypes = [
      'tomato',
      'potato',
      'pepper',
      'corn',
      'rice',
      'wheat',
      'sugarcane',
      'banana',
      'coconut',
      'rubber',
      'cardamom',
      'pepper',
      'ginger',
      'turmeric',
      'cashew',
      'mango',
      'jackfruit',
      'pineapple',
      'papaya',
      'cucumber',
      'okra',
      'brinjal',
      'chili',
      'onion',
      'garlic'
    ];
    
    this.remedies = {
      'bacterial_spot': {
        english: 'Apply copper-based fungicide. Remove infected leaves. Improve air circulation.',
        malayalam: 'കോപ്പർ അടിസ്ഥാന ഫംഗിസൈഡ് പ്രയോഗിക്കുക. അണുബാധിത ഇലകൾ നീക്കം ചെയ്യുക. വായു പ്രചാരണം മെച്ചപ്പെടുത്തുക.',
        severity: 'moderate',
        treatment: 'chemical',
        prevention: 'crop_rotation'
      },
      'early_blight': {
        english: 'Apply fungicide containing chlorothalonil or mancozeb. Remove infected plant debris.',
        malayalam: 'ക്ലോറോതലോണിൽ അല്ലെങ്കിൽ മാൻകോസെബ് അടങ്ങിയ ഫംഗിസൈഡ് പ്രയോഗിക്കുക. അണുബാധിത സസ്യ അവശിഷ്ടങ്ങൾ നീക്കം ചെയ്യുക.',
        severity: 'moderate',
        treatment: 'chemical',
        prevention: 'proper_spacing'
      },
      'late_blight': {
        english: 'Apply fungicide immediately. Remove and destroy infected plants. Avoid overhead watering.',
        malayalam: 'ഉടനടി ഫംഗിസൈഡ് പ്രയോഗിക്കുക. അണുബാധിത സസ്യങ്ങൾ നീക്കം ചെയ്ത് നശിപ്പിക്കുക. മുകളിൽ നിന്നുള്ള നനയ്ക്കൽ ഒഴിവാക്കുക.',
        severity: 'high',
        treatment: 'chemical',
        prevention: 'drainage'
      },
      'powdery_mildew': {
        english: 'Apply sulfur-based fungicide. Improve air circulation. Water at soil level.',
        malayalam: 'സൾഫർ അടിസ്ഥാന ഫംഗിസൈഡ് പ്രയോഗിക്കുക. വായു പ്രചാരണം മെച്ചപ്പെടുത്തുക. മണ്ണിന്റെ തലത്തിൽ വെള്ളം നൽകുക.',
        severity: 'moderate',
        treatment: 'chemical',
        prevention: 'air_circulation'
      },
      'rust': {
        english: 'Apply fungicide containing propiconazole. Remove infected leaves. Improve drainage.',
        malayalam: 'പ്രോപിക്കോണസോൾ അടങ്ങിയ ഫംഗിസൈഡ് പ്രയോഗിക്കുക. അണുബാധിത ഇലകൾ നീക്കം ചെയ്യുക. ജലനിർഗ്ഗമനം മെച്ചപ്പെടുത്തുക.',
        severity: 'moderate',
        treatment: 'chemical',
        prevention: 'drainage'
      },
      'healthy': {
        english: 'Plant appears healthy. Continue current care practices.',
        malayalam: 'സസ്യം ആരോഗ്യമുള്ളതായി കാണപ്പെടുന്നു. നിലവിലുള്ള പരിപാലന രീതികൾ തുടരുക.',
        severity: 'none',
        treatment: 'none',
        prevention: 'maintain_health'
      }
    };
  }

  // Initialize the ML model
  async initializeModel() {
    try {
      if (this.model) return;

      // In a real implementation, you would load a pre-trained model
      // For now, we'll create a mock model for demonstration
      console.log('🤖 Initializing crop health ML model...');
      
      // Mock model initialization
      this.model = {
        predict: async (input) => {
          // Mock prediction - in reality, this would use TensorFlow
          const mockPredictions = Array(20).fill(0).map(() => Math.random());
          const sum = mockPredictions.reduce((a, b) => a + b, 0);
          return mockPredictions.map(p => p / sum); // Normalize to probabilities
        }
      };

      console.log('✅ Crop health ML model initialized');
    } catch (error) {
      console.error('❌ Error initializing crop health model:', error.message);
      throw new Error('Failed to initialize crop health model');
    }
  }

  // Analyze crop image for disease detection
  async analyzeCropImage(imageData, cropInfo = {}) {
    try {
      await this.initializeModel();

      // Process image
      const processedImage = await this.preprocessImage(imageData);
      
      // Make prediction
      const predictions = await this.model.predict(processedImage);
      
      // Get top predictions
      const topPredictions = this.getTopPredictions(predictions, 3);
      
      // Generate analysis result
      const analysis = this.generateAnalysisResult(topPredictions, cropInfo);
      
      return analysis;
    } catch (error) {
      console.error('Error analyzing crop image:', error.message);
      throw new Error('Failed to analyze crop image');
    }
  }

  // Preprocess image for ML model
  async preprocessImage(imageData) {
    try {
      // Convert base64 to buffer
      const imageBuffer = Buffer.from(imageData.split(',')[1], 'base64');
      
      // Resize and normalize image
      const processedBuffer = await sharp(imageBuffer)
        .resize(224, 224) // Standard size for many ML models
        .removeAlpha()
        .jpeg({ quality: 90 })
        .toBuffer();

      // Convert to tensor (mock implementation)
      // In reality, you would use tf.node.decodeImage() and tf.image.resizeBilinear()
      const mockTensor = {
        data: Array.from(processedBuffer).slice(0, 224 * 224 * 3),
        shape: [1, 224, 224, 3]
      };

      return mockTensor;
    } catch (error) {
      console.error('Error preprocessing image:', error.message);
      throw new Error('Failed to preprocess image');
    }
  }

  // Get top predictions from model output
  getTopPredictions(predictions, topK = 3) {
    const predictionArray = Array.isArray(predictions) ? predictions : Array.from(predictions);
    
    return predictionArray
      .map((confidence, index) => ({
        disease: this.diseaseLabels[index],
        confidence: Math.round(confidence * 100),
        label: this.diseaseLabels[index]
      }))
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, topK);
  }

  // Generate comprehensive analysis result
  generateAnalysisResult(predictions, cropInfo) {
    const topPrediction = predictions[0];
    const isHealthy = topPrediction.disease === 'healthy';
    
    const analysis = {
      timestamp: new Date().toISOString(),
      cropType: cropInfo.cropType || 'unknown',
      overallHealth: isHealthy ? 'healthy' : 'diseased',
      confidence: topPrediction.confidence,
      predictions: predictions,
      diagnosis: {
        disease: topPrediction.disease,
        severity: this.remedies[topPrediction.disease]?.severity || 'unknown',
        confidence: topPrediction.confidence
      },
      treatment: this.remedies[topPrediction.disease] || {
        english: 'Consult agricultural expert for proper diagnosis.',
        malayalam: 'ശരിയായ രോഗനിർണ്ണയത്തിനായി കാർഷിക വിദഗ്ധനെ കാണുക.',
        severity: 'unknown',
        treatment: 'consult_expert',
        prevention: 'regular_monitoring'
      },
      recommendations: this.generateRecommendations(topPrediction, cropInfo),
      prevention: this.generatePreventionTips(topPrediction.disease),
      followUp: this.generateFollowUpPlan(topPrediction.disease)
    };

    return analysis;
  }

  // Generate treatment recommendations
  generateRecommendations(prediction, cropInfo) {
    const recommendations = [];
    const disease = prediction.disease;
    const remedy = this.remedies[disease];

    if (disease === 'healthy') {
      recommendations.push({
        type: 'maintenance',
        priority: 'low',
        message: 'Continue current care practices',
        messageMalayalam: 'നിലവിലുള്ള പരിപാലന രീതികൾ തുടരുക',
        action: 'Monitor regularly for any changes',
        timeline: 'Ongoing'
      });
    } else {
      // Immediate action
      recommendations.push({
        type: 'immediate_action',
        priority: 'high',
        message: remedy.english,
        messageMalayalam: remedy.malayalam,
        action: `Apply ${remedy.treatment} treatment`,
        timeline: 'Within 24-48 hours'
      });

      // Prevention measures
      if (remedy.prevention) {
        recommendations.push({
          type: 'prevention',
          priority: 'medium',
          message: `Implement ${remedy.prevention} prevention measures`,
          messageMalayalam: `${remedy.prevention} പ്രതിരോധ നടപടികൾ നടപ്പിലാക്കുക`,
          action: 'Long-term prevention strategy',
          timeline: 'Next growing season'
        });
      }
    }

    return recommendations;
  }

  // Generate prevention tips
  generatePreventionTips(disease) {
    const tips = {
      'bacterial_spot': [
        'Use disease-resistant varieties',
        'Practice crop rotation',
        'Avoid overhead watering',
        'Maintain proper spacing between plants',
        'Remove plant debris regularly'
      ],
      'early_blight': [
        'Plant resistant varieties',
        'Ensure proper air circulation',
        'Water at soil level',
        'Remove infected leaves immediately',
        'Use mulch to prevent soil splash'
      ],
      'late_blight': [
        'Plant resistant varieties',
        'Improve drainage',
        'Avoid overhead watering',
        'Remove infected plants immediately',
        'Use fungicide preventively'
      ],
      'powdery_mildew': [
        'Ensure good air circulation',
        'Avoid overcrowding plants',
        'Water early in the day',
        'Use resistant varieties',
        'Apply preventive fungicide'
      ],
      'rust': [
        'Improve drainage',
        'Remove infected plant parts',
        'Use resistant varieties',
        'Practice crop rotation',
        'Apply fungicide preventively'
      ]
    };

    return tips[disease] || [
      'Maintain overall plant health',
      'Monitor regularly for symptoms',
      'Practice good sanitation',
      'Use disease-resistant varieties',
      'Consult agricultural expert'
    ];
  }

  // Generate follow-up plan
  generateFollowUpPlan(disease) {
    const plans = {
      'healthy': {
        nextCheck: '7 days',
        monitoring: 'Regular visual inspection',
        actions: ['Continue current practices', 'Monitor for changes']
      },
      'bacterial_spot': {
        nextCheck: '3 days',
        monitoring: 'Check for spread of spots',
        actions: ['Reapply treatment if needed', 'Monitor new growth']
      },
      'early_blight': {
        nextCheck: '5 days',
        monitoring: 'Watch for new lesions',
        actions: ['Continue fungicide application', 'Remove new infected leaves']
      },
      'late_blight': {
        nextCheck: '2 days',
        monitoring: 'Check for rapid spread',
        actions: ['Continue aggressive treatment', 'Consider removing severely affected plants']
      },
      'powdery_mildew': {
        nextCheck: '4 days',
        monitoring: 'Check for white powdery growth',
        actions: ['Continue fungicide treatment', 'Improve air circulation']
      },
      'rust': {
        nextCheck: '5 days',
        monitoring: 'Check for orange pustules',
        actions: ['Continue treatment', 'Remove infected plant parts']
      }
    };

    return plans[disease] || {
      nextCheck: '5 days',
      monitoring: 'General plant health monitoring',
      actions: ['Consult agricultural expert', 'Monitor symptoms']
    };
  }

  // Get disease information
  getDiseaseInfo(disease) {
    return {
      name: disease,
      description: this.getDiseaseDescription(disease),
      symptoms: this.getDiseaseSymptoms(disease),
      causes: this.getDiseaseCauses(disease),
      remedy: this.remedies[disease]
    };
  }

  // Get disease description
  getDiseaseDescription(disease) {
    const descriptions = {
      'bacterial_spot': 'Bacterial spot is a common disease caused by Xanthomonas bacteria',
      'early_blight': 'Early blight is a fungal disease that affects leaves and stems',
      'late_blight': 'Late blight is a devastating fungal disease that can destroy entire crops',
      'powdery_mildew': 'Powdery mildew is a fungal disease that appears as white powdery growth',
      'rust': 'Rust is a fungal disease characterized by orange or brown pustules',
      'healthy': 'Plant appears to be in good health with no visible disease symptoms'
    };

    return descriptions[disease] || 'Unknown disease - requires expert consultation';
  }

  // Get disease symptoms
  getDiseaseSymptoms(disease) {
    const symptoms = {
      'bacterial_spot': ['Small dark spots on leaves', 'Yellowing around spots', 'Leaf drop'],
      'early_blight': ['Dark spots with concentric rings', 'Yellowing leaves', 'Stem lesions'],
      'late_blight': ['Dark water-soaked lesions', 'White mold on underside', 'Rapid plant death'],
      'powdery_mildew': ['White powdery coating', 'Stunted growth', 'Leaf curling'],
      'rust': ['Orange or brown pustules', 'Yellowing leaves', 'Premature leaf drop'],
      'healthy': ['Green healthy leaves', 'Normal growth', 'No visible symptoms']
    };

    return symptoms[disease] || ['Unknown symptoms - requires expert diagnosis'];
  }

  // Get disease causes
  getDiseaseCauses(disease) {
    const causes = {
      'bacterial_spot': ['High humidity', 'Warm temperatures', 'Poor air circulation', 'Contaminated tools'],
      'early_blight': ['High humidity', 'Warm temperatures', 'Poor drainage', 'Plant debris'],
      'late_blight': ['Cool wet conditions', 'High humidity', 'Poor drainage', 'Infected plant material'],
      'powdery_mildew': ['High humidity', 'Poor air circulation', 'Overcrowding', 'Shade'],
      'rust': ['High humidity', 'Poor drainage', 'Contaminated soil', 'Infected plant debris'],
      'healthy': ['Good growing conditions', 'Proper care', 'Disease-resistant variety']
    };

    return causes[disease] || ['Unknown causes - requires expert analysis'];
  }

  // Validate image format
  validateImage(imageData) {
    try {
      // Check if it's a valid base64 image
      if (!imageData.startsWith('data:image/')) {
        throw new Error('Invalid image format');
      }

      // Check supported formats
      const supportedFormats = ['jpeg', 'jpg', 'png', 'webp'];
      const format = imageData.split(';')[0].split('/')[1];
      
      if (!supportedFormats.includes(format.toLowerCase())) {
        throw new Error('Unsupported image format');
      }

      return true;
    } catch (error) {
      throw new Error('Invalid image data');
    }
  }

  // Get supported crop types
  getSupportedCrops() {
    return this.cropTypes;
  }

  // Get supported diseases
  getSupportedDiseases() {
    return this.diseaseLabels.filter(label => label !== 'healthy');
  }
}

module.exports = new CropHealthService();
