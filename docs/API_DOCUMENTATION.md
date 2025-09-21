# Kerala Smart Farmer - API Documentation

This document provides comprehensive API documentation for the Kerala Smart Farmer application.

## Table of Contents

1. [Base URL](#base-url)
2. [Authentication](#authentication)
3. [Error Handling](#error-handling)
4. [Rate Limiting](#rate-limiting)
5. [API Endpoints](#api-endpoints)
6. [Data Models](#data-models)
7. [WebSocket Events](#websocket-events)
8. [Examples](#examples)

## Base URL

```
Development: http://localhost:5000/api
Production: https://api.keralasmartfarmer.com/api
```

## Authentication

The API uses JWT (JSON Web Token) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Getting a Token

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "farmer@example.com",
    "password": "password123"
  }'
```

## Error Handling

All API responses follow this format:

```json
{
  "success": boolean,
  "message": string,
  "data": object | array | null,
  "error": object | null
}
```

### Error Codes

- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Internal Server Error

## Rate Limiting

- **Limit**: 100 requests per 15 minutes per IP
- **Headers**: 
  - `X-RateLimit-Limit`: Request limit
  - `X-RateLimit-Remaining`: Remaining requests
  - `X-RateLimit-Reset`: Reset time

## API Endpoints

### Authentication Endpoints

#### POST /auth/register
Register a new farmer.

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "password": "password123",
  "aadhaarNumber": "123456789012",
  "farmerId": "FARM001",
  "address": {
    "village": "Village Name",
    "panchayat": "Panchayat Name",
    "district": "Ernakulam",
    "pincode": "682001",
    "coordinates": {
      "latitude": 9.9312,
      "longitude": 76.2673
    }
  },
  "farms": [
    {
      "name": "Main Farm",
      "area": 2.5,
      "areaUnit": "acres",
      "soilType": "loamy",
      "crops": [
        {
          "name": "Rice",
          "variety": "Basmati",
          "plantingDate": "2023-06-01",
          "expectedHarvestDate": "2023-10-01",
          "area": 1.0,
          "status": "growing"
        }
      ]
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "user_id",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "phone": "9876543210",
      "address": {...},
      "farms": [...],
      "isVerified": false
    },
    "token": "jwt_token_here"
  }
}
```

#### POST /auth/login
Login with email/phone and password.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {...},
    "token": "jwt_token_here"
  }
}
```

#### GET /auth/me
Get current user profile.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "9876543210",
    "address": {...},
    "farms": [...],
    "isVerified": true,
    "lastLogin": "2023-12-01T10:30:00Z"
  }
}
```

### Weather Endpoints

#### GET /weather/current/:district
Get current weather for a district.

**Parameters:**
- `district` (string): District name (e.g., "Ernakulam")

**Response:**
```json
{
  "success": true,
  "data": {
    "location": {
      "district": "Ernakulam",
      "coordinates": {
        "latitude": 9.9312,
        "longitude": 76.2673
      }
    },
    "current": {
      "temperature": {
        "current": 28.5,
        "feelsLike": 30.2,
        "min": 24.0,
        "max": 32.0
      },
      "humidity": 75,
      "pressure": 1013.25,
      "wind": {
        "speed": 12.5,
        "direction": 180,
        "gust": 15.2
      },
      "visibility": 10.0,
      "uvIndex": 6,
      "cloudCover": 40
    },
    "rainfall": {
      "current": {
        "intensity": 5.2,
        "lastHour": 5.2,
        "last24Hours": 15.8,
        "last7Days": 45.2
      }
    },
    "floodRisk": {
      "level": "moderate",
      "factors": [
        {
          "factor": "rainfall",
          "value": 15.8,
          "weight": 40,
          "impact": "negative"
        }
      ],
      "soilSaturation": 65
    },
    "agricultural": {
      "soilMoisture": {
        "surface": 45,
        "deep": 55,
        "trend": "stable"
      },
      "evapotranspiration": 4.2,
      "growingDegreeDays": 1250,
      "heatStress": {
        "level": "mild",
        "duration": 2
      },
      "pestRisk": {
        "level": "moderate",
        "pests": ["aphids", "whiteflies"]
      }
    },
    "alerts": [
      {
        "type": "heavy_rain",
        "severity": "warning",
        "message": "Heavy rainfall expected. Avoid outdoor activities.",
        "messageMalayalam": "കനത്ത മഴ പ്രതീക്ഷിക്കുന്നു. പുറത്തുള്ള പ്രവർത്തനങ്ങൾ ഒഴിവാക്കുക.",
        "validFrom": "2023-12-01T10:00:00Z",
        "validUntil": "2023-12-01T16:00:00Z",
        "isActive": true
      }
    ],
    "dataSource": {
      "type": "api",
      "provider": "openweather",
      "accuracy": 95,
      "lastUpdated": "2023-12-01T10:30:00Z"
    }
  }
}
```

#### GET /weather/forecast/:district
Get weather forecast for a district.

**Parameters:**
- `district` (string): District name
- `days` (query, optional): Number of days (default: 7)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "date": "2023-12-01T00:00:00Z",
      "temperature": {
        "min": 24.0,
        "max": 32.0,
        "average": 28.0
      },
      "humidity": 75,
      "rainfall": 5.2,
      "windSpeed": 12.5,
      "description": "Partly cloudy",
      "icon": "02d"
    }
  ]
}
```

#### GET /weather/alerts/:district
Get active weather alerts for a district.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "type": "flood",
      "severity": "critical",
      "message": "CRITICAL FLOOD RISK! Evacuation may be required.",
      "messageMalayalam": "വിനാശകരമായ വെള്ളപ്പൊക്ക അപകടം! താമസിക്കുന്നവർ ഒഴിപ്പിക്കേണ്ടി വരാം.",
      "validFrom": "2023-12-01T10:00:00Z",
      "validUntil": "2023-12-02T10:00:00Z",
      "isActive": true
    }
  ]
}
```

### Soil Endpoints

#### POST /soil/reading
Add new soil reading.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "farmId": "farm_id",
  "location": {
    "district": "Ernakulam",
    "village": "Village Name",
    "coordinates": {
      "latitude": 9.9312,
      "longitude": 76.2673
    }
  },
  "moisture": {
    "surface": 45,
    "deep": 55,
    "status": "moist"
  },
  "health": {
    "ph": 6.5,
    "organicMatter": 3.2,
    "nitrogen": 120,
    "phosphorus": 45,
    "potassium": 180
  },
  "physical": {
    "texture": "loamy",
    "structure": "granular",
    "porosity": 45,
    "bulkDensity": 1.2,
    "waterHoldingCapacity": 35
  },
  "biological": {
    "microbialActivity": "high",
    "earthwormPopulation": "moderate",
    "rootHealth": "good",
    "diseasePresence": false,
    "pestPresence": false
  },
  "environmental": {
    "temperature": 28.5,
    "humidity": 75,
    "rainfall": {
      "last24Hours": 5.2,
      "last7Days": 25.8
    }
  },
  "dataSource": {
    "type": "sensor",
    "deviceId": "sensor_001",
    "accuracy": 95
  },
  "crop": {
    "name": "Rice",
    "variety": "Basmati",
    "growthStage": "vegetative",
    "plantingDate": "2023-06-01",
    "expectedHarvest": "2023-10-01"
  },
  "notes": {
    "farmer": "Soil looks healthy",
    "observations": ["Good moisture retention", "No visible pests"]
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "reading_id",
    "farmId": "farm_id",
    "moisture": {...},
    "health": {...},
    "analysis": {
      "overallHealth": "good",
      "healthScore": 78,
      "recommendations": [
        {
          "type": "fertilizer",
          "priority": "medium",
          "message": "Apply nitrogen fertilizer for better growth.",
          "messageMalayalam": "മികച്ച വളർച്ചയ്ക്കായി നൈട്രജൻ വളം പ്രയോഗിക്കുക.",
          "action": "Apply urea at 100-150 kg per hectare",
          "timeline": "During vegetative growth",
          "cost": 4000
        }
      ]
    },
    "createdAt": "2023-12-01T10:30:00Z"
  }
}
```

#### GET /soil/readings/:farmId
Get soil readings for a farm.

**Headers:** `Authorization: Bearer <token>`

**Parameters:**
- `farmId` (string): Farm ID
- `limit` (query, optional): Number of records (default: 10)
- `page` (query, optional): Page number (default: 1)

**Response:**
```json
{
  "success": true,
  "data": {
    "readings": [...],
    "pagination": {
      "current": 1,
      "pages": 5,
      "total": 50,
      "limit": 10
    }
  }
}
```

#### GET /soil/latest/:farmId
Get latest soil reading for a farm.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "reading_id",
    "moisture": {...},
    "health": {...},
    "analysis": {...},
    "createdAt": "2023-12-01T10:30:00Z"
  }
}
```

#### POST /soil/scan-crop
Scan crop for disease detection.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "imageData": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ...",
  "farmId": "farm_id",
  "cropInfo": {
    "name": "Rice",
    "variety": "Basmati",
    "growthStage": "vegetative"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "timestamp": "2023-12-01T10:30:00Z",
    "cropType": "Rice",
    "overallHealth": "diseased",
    "confidence": 85,
    "predictions": [
      {
        "disease": "bacterial_spot",
        "confidence": 85,
        "label": "bacterial_spot"
      },
      {
        "disease": "healthy",
        "confidence": 10,
        "label": "healthy"
      }
    ],
    "diagnosis": {
      "disease": "bacterial_spot",
      "severity": "moderate",
      "confidence": 85
    },
    "treatment": {
      "english": "Apply copper-based fungicide. Remove infected leaves.",
      "malayalam": "കോപ്പർ അടിസ്ഥാന ഫംഗിസൈഡ് പ്രയോഗിക്കുക. അണുബാധിത ഇലകൾ നീക്കം ചെയ്യുക.",
      "severity": "moderate",
      "treatment": "chemical",
      "prevention": "crop_rotation"
    },
    "recommendations": [
      {
        "type": "immediate_action",
        "priority": "high",
        "message": "Apply copper-based fungicide immediately.",
        "messageMalayalam": "ഉടനടി കോപ്പർ അടിസ്ഥാന ഫംഗിസൈഡ് പ്രയോഗിക്കുക.",
        "action": "Apply copper fungicide",
        "timeline": "Within 24-48 hours"
      }
    ],
    "prevention": [
      "Use disease-resistant varieties",
      "Practice crop rotation",
      "Avoid overhead watering",
      "Maintain proper spacing between plants"
    ],
    "followUp": {
      "nextCheck": "3 days",
      "monitoring": "Check for spread of spots",
      "actions": ["Reapply treatment if needed", "Monitor new growth"]
    }
  }
}
```

### Marketplace Endpoints

#### GET /marketplace/products
Get marketplace products.

**Query Parameters:**
- `category` (optional): Product category
- `district` (optional): District filter
- `minPrice` (optional): Minimum price
- `maxPrice` (optional): Maximum price
- `limit` (optional): Number of results (default: 20)
- `page` (optional): Page number (default: 1)

**Response:**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": "product_id",
        "title": "Organic Rice - Basmati",
        "description": "Premium quality organic basmati rice",
        "price": 120,
        "unit": "kg",
        "category": "crops",
        "seller": {
          "id": "seller_id",
          "name": "John Doe",
          "district": "Ernakulam",
          "rating": 4.5
        },
        "images": ["image_url_1", "image_url_2"],
        "availableQuantity": 100,
        "location": {
          "district": "Ernakulam",
          "village": "Village Name"
        },
        "createdAt": "2023-12-01T10:30:00Z"
      }
    ],
    "pagination": {
      "current": 1,
      "pages": 10,
      "total": 200,
      "limit": 20
    }
  }
}
```

#### POST /marketplace/products
Create new product listing.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "title": "Organic Rice - Basmati",
  "description": "Premium quality organic basmati rice",
  "price": 120,
  "unit": "kg",
  "category": "crops",
  "images": ["image_url_1", "image_url_2"],
  "availableQuantity": 100,
  "location": {
    "district": "Ernakulam",
    "village": "Village Name"
  }
}
```

### Community Endpoints

#### GET /community/posts
Get community posts.

**Query Parameters:**
- `category` (optional): Post category
- `district` (optional): District filter
- `limit` (optional): Number of results (default: 20)
- `page` (optional): Page number (default: 1)

**Response:**
```json
{
  "success": true,
  "data": {
    "posts": [
      {
        "id": "post_id",
        "title": "Best practices for rice cultivation",
        "content": "Share your experiences with rice cultivation...",
        "category": "farming_tips",
        "author": {
          "id": "user_id",
          "name": "John Doe",
          "district": "Ernakulam"
        },
        "images": ["image_url_1"],
        "likes": 15,
        "comments": 8,
        "createdAt": "2023-12-01T10:30:00Z"
      }
    ],
    "pagination": {...}
  }
}
```

#### POST /community/posts
Create new community post.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "title": "Best practices for rice cultivation",
  "content": "Share your experiences with rice cultivation...",
  "category": "farming_tips",
  "images": ["image_url_1"]
}
```

### Government Schemes Endpoints

#### GET /government/schemes
Get available government schemes.

**Query Parameters:**
- `category` (optional): Scheme category
- `district` (optional): District filter
- `status` (optional): Application status

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "scheme_id",
      "name": "PM Kisan Samman Nidhi",
      "description": "Direct income support for farmers",
      "category": "income_support",
      "eligibility": "All small and marginal farmers",
      "benefits": "₹6000 per year",
      "applicationProcess": "Online application through PM Kisan portal",
      "requiredDocuments": ["Aadhaar Card", "Bank Account Details", "Land Records"],
      "deadline": "2023-12-31",
      "status": "active"
    }
  ]
}
```

#### POST /government/schemes/:schemeId/apply
Apply for a government scheme.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "documents": {
    "aadhaarCard": "document_url_1",
    "bankDetails": "document_url_2",
    "landRecords": "document_url_3"
  },
  "additionalInfo": "Additional information if required"
}
```

## Data Models

### User Model
```json
{
  "id": "string",
  "firstName": "string",
  "lastName": "string",
  "email": "string",
  "phone": "string",
  "aadhaarNumber": "string",
  "farmerId": "string",
  "isVerified": "boolean",
  "address": {
    "village": "string",
    "panchayat": "string",
    "district": "string",
    "pincode": "string",
    "coordinates": {
      "latitude": "number",
      "longitude": "number"
    }
  },
  "farms": [
    {
      "id": "string",
      "name": "string",
      "area": "number",
      "areaUnit": "string",
      "soilType": "string",
      "crops": [
        {
          "name": "string",
          "variety": "string",
          "plantingDate": "date",
          "expectedHarvestDate": "date",
          "area": "number",
          "status": "string"
        }
      ]
    }
  ],
  "language": "string",
  "notifications": {
    "email": "boolean",
    "sms": "boolean",
    "push": "boolean",
    "floodAlerts": "boolean",
    "weatherUpdates": "boolean",
    "marketPrices": "boolean",
    "governmentSchemes": "boolean"
  },
  "createdAt": "date",
  "updatedAt": "date"
}
```

### Weather Data Model
```json
{
  "id": "string",
  "location": {
    "district": "string",
    "village": "string",
    "coordinates": {
      "latitude": "number",
      "longitude": "number"
    }
  },
  "current": {
    "temperature": {
      "current": "number",
      "feelsLike": "number",
      "min": "number",
      "max": "number"
    },
    "humidity": "number",
    "pressure": "number",
    "wind": {
      "speed": "number",
      "direction": "number",
      "gust": "number"
    },
    "visibility": "number",
    "uvIndex": "number",
    "cloudCover": "number"
  },
  "rainfall": {
    "current": {
      "intensity": "number",
      "lastHour": "number",
      "last24Hours": "number",
      "last7Days": "number"
    }
  },
  "floodRisk": {
    "level": "string",
    "factors": [
      {
        "factor": "string",
        "value": "number",
        "weight": "number",
        "impact": "string"
      }
    ],
    "soilSaturation": "number"
  },
  "agricultural": {
    "soilMoisture": {
      "surface": "number",
      "deep": "number",
      "trend": "string"
    },
    "evapotranspiration": "number",
    "growingDegreeDays": "number",
    "heatStress": {
      "level": "string",
      "duration": "number"
    },
    "pestRisk": {
      "level": "string",
      "pests": ["string"]
    }
  },
  "alerts": [
    {
      "type": "string",
      "severity": "string",
      "message": "string",
      "messageMalayalam": "string",
      "validFrom": "date",
      "validUntil": "date",
      "isActive": "boolean"
    }
  ],
  "dataSource": {
    "type": "string",
    "provider": "string",
    "accuracy": "number",
    "lastUpdated": "date"
  },
  "createdAt": "date"
}
```

## WebSocket Events

### Connection
```javascript
const socket = io('http://localhost:5000');

// Join district room for localized alerts
socket.emit('join-district', 'Ernakulam');

// Join village room for hyperlocal updates
socket.emit('join-village', 'Village Name');
```

### Events

#### Weather Updates
```javascript
socket.on('weather-update', (data) => {
  console.log('Weather update:', data);
  // Update weather display
});
```

#### Flood Alerts
```javascript
socket.on('flood-alert', (alert) => {
  console.log('Flood alert:', alert);
  // Show alert notification
});
```

#### Crop Health Scan
```javascript
// Send crop scan request
socket.emit('crop-scan', {
  imageData: 'base64_image_data',
  cropInfo: {
    name: 'Rice',
    variety: 'Basmati'
  }
});

// Receive scan result
socket.on('crop-scan-result', (result) => {
  console.log('Crop scan result:', result);
  // Display analysis results
});
```

## Examples

### Complete Authentication Flow

```javascript
// 1. Register
const registerResponse = await fetch('/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    phone: '9876543210',
    password: 'password123',
    address: {
      village: 'Village Name',
      panchayat: 'Panchayat Name',
      district: 'Ernakulam',
      pincode: '682001',
      coordinates: { latitude: 9.9312, longitude: 76.2673 }
    }
  })
});

const { data: { token } } = await registerResponse.json();

// 2. Use token for authenticated requests
const weatherResponse = await fetch('/api/weather/current/Ernakulam', {
  headers: { 'Authorization': `Bearer ${token}` }
});

const weatherData = await weatherResponse.json();
```

### Soil Reading with Recommendations

```javascript
// Add soil reading
const soilResponse = await fetch('/api/soil/reading', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    farmId: 'farm_id',
    moisture: { surface: 45, deep: 55, status: 'moist' },
    health: { ph: 6.5, organicMatter: 3.2, nitrogen: 120 },
    dataSource: { type: 'manual', accuracy: 95 }
  })
});

const { data: soilReading } = await soilResponse.json();

// Get recommendations
const recommendations = soilReading.analysis.recommendations;
recommendations.forEach(rec => {
  console.log(`${rec.type}: ${rec.message}`);
  console.log(`Action: ${rec.action}`);
  console.log(`Timeline: ${rec.timeline}`);
});
```

### Real-time Weather Monitoring

```javascript
// Connect to WebSocket
const socket = io('http://localhost:5000');

// Join district for alerts
socket.emit('join-district', 'Ernakulam');

// Listen for weather updates
socket.on('weather-update', (data) => {
  updateWeatherDisplay(data);
});

// Listen for flood alerts
socket.on('flood-alert', (alert) => {
  if (alert.severity === 'critical') {
    showCriticalAlert(alert);
  }
});

function updateWeatherDisplay(weatherData) {
  document.getElementById('temperature').textContent = 
    `${weatherData.current.temperature.current}°C`;
  document.getElementById('humidity').textContent = 
    `${weatherData.current.humidity}%`;
  document.getElementById('rainfall').textContent = 
    `${weatherData.rainfall.current.intensity} mm`;
}

function showCriticalAlert(alert) {
  // Show critical alert modal
  const modal = document.createElement('div');
  modal.innerHTML = `
    <div class="alert-modal">
      <h2>CRITICAL ALERT</h2>
      <p>${alert.message}</p>
      <p>${alert.messageMalayalam}</p>
      <button onclick="this.parentElement.remove()">Close</button>
    </div>
  `;
  document.body.appendChild(modal);
}
```

---

For more examples and detailed documentation, visit our [GitHub repository](https://github.com/your-username/kerala-smart-farmer).
