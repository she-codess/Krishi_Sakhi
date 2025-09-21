# KRISHI SAKHI 🌾

A comprehensive full-stack mobile and web application designed specifically for farmers in Kerala, India. KRISHI SAKHI (Farmer's Friend) provides real-time flood alerts, soil moisture tracking, rainfall prediction, AI-powered farming assistance, and localized advisory services to help farmers manage agriculture effectively, especially in flood-prone regions.

## 🌟 Key Features

### 1. Real-time Disaster & Flood Management
- Live rainfall data integration with weather APIs
- Flood alerts based on river level sensors and rainfall thresholds
- Soil moisture trends with simple visual gauges
- Push notifications for critical warnings

### 2. Soil & Crop Health
- Plant disease detection using phone camera and ML
- Soil moisture sensor integration
- Fertilizer and nutrient management suggestions
- Remedy suggestions in Malayalam and English

### 3. Hyperlocal Weather & Forecast
- Village-level weather forecasts
- 7-day rainfall predictions
- Visual UI with icons and minimal text

### 4. Government Schemes & Subsidy Access
- Aadhaar/Farmer ID registration
- Government scheme information and applications
- Status tracking for subsidies

### 5. Market Linkages & Pricing
- Live market rates for crops
- Direct produce listing marketplace
- Digital payment integration (UPI)

### 6. Community & Expert Help
- Community forum for farmer discussions
- Expert consultation with photo uploads
- Agricultural officer responses

### 7. Offline Support
- Works with poor internet connectivity
- Local data caching for 7 days
- Automatic sync when internet resumes
- Voice-based navigation

### 8. Multi-language Support
- Malayalam (default) and English
- Voice commands for low-literacy farmers

## 🏗️ Project Structure

```
kerala-smart-farmer/
├── server/                 # Backend API (Node.js + Express)
│   ├── controllers/       # Route controllers
│   ├── models/           # MongoDB models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   ├── services/         # Business logic services
│   ├── utils/            # Utility functions
│   └── index.js          # Server entry point
├── client/               # Web client (React)
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   ├── services/     # API services
│   │   ├── utils/        # Utility functions
│   │   └── App.js        # Main app component
│   └── public/
├── mobile/               # Mobile app (React Native)
│   ├── src/
│   │   ├── components/   # Mobile components
│   │   ├── screens/      # Screen components
│   │   ├── navigation/   # Navigation setup
│   │   ├── services/     # API services
│   │   └── utils/        # Utility functions
│   └── assets/           # Images, fonts, etc.
├── admin/                # Admin dashboard (React)
│   ├── src/
│   │   ├── components/   # Admin components
│   │   ├── pages/        # Admin pages
│   │   └── services/     # Admin API services
│   └── public/
├── models/               # ML models
├── uploads/              # File uploads
├── docs/                 # Documentation
└── tests/                # Test files
```

## 🚀 Quick Start

### Prerequisites
- Node.js (>=16.0.0)
- MongoDB (>=4.4)
- React Native CLI
- Android Studio / Xcode (for mobile development)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/kerala-smart-farmer.git
   cd kerala-smart-farmer
   ```

2. **Install dependencies**
   ```bash
   npm run install:all
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your API keys and configuration
   ```

4. **Start MongoDB**
   ```bash
   mongod
   ```

5. **Start the development servers**
   ```bash
   # Terminal 1: Backend API
   npm run dev

   # Terminal 2: Web client
   npm run client

   # Terminal 3: Admin dashboard
   npm run admin

   # Terminal 4: Mobile app
   npm run mobile
   ```

## 🔧 Configuration

### Environment Variables
Copy `env.example` to `.env` and configure:

- **Database**: MongoDB connection string
- **Weather APIs**: OpenWeatherMap and IMD API keys
- **Firebase**: For authentication and push notifications
- **SMS**: Twilio credentials for SMS alerts
- **Email**: SMTP configuration for notifications

### API Keys Required
- OpenWeatherMap API key
- Indian Meteorological Department API key
- Firebase project credentials
- Twilio account credentials (optional)

## 📱 Mobile App Features

### Home Screen Layout
- **Weather/Flood Alerts**: Real-time weather and flood warnings
- **Soil & Crop Health**: Soil moisture and crop disease detection
- **Marketplace**: Buy/sell agricultural products
- **Community**: Farmer forums and expert help

### Visual Design
- Simple icons and visual gauges
- Minimal text with voice support
- Rounded cards with soft shadows
- Color-coded alerts (green/yellow/red)

## 🌐 Web Admin Dashboard

### Admin Features
- View registered farmers and their crops
- Push notifications to specific regions
- Upload advisories and alerts
- Review and answer expert queries
- Manage marketplace listings
- Monitor system health

## 🔒 Security Features

- JWT-based authentication
- Rate limiting for API endpoints
- Input validation and sanitization
- File upload security
- Data encryption for sensitive information
- GDPR-compliant data handling

## 📊 Database Schema

### Core Collections
- **users**: Farmer profiles and authentication
- **farms**: Farm details and locations
- **weather_data**: Historical weather information
- **soil_readings**: Soil moisture and health data
- **alerts**: Flood and weather alerts
- **marketplace**: Product listings and transactions
- **community**: Forum posts and expert queries
- **government_schemes**: Available schemes and applications

## 🧪 Testing

```bash
# Run all tests
npm test

# Run specific test suites
npm test -- --grep "weather"
npm test -- --grep "soil"
```

## 📦 Deployment

### Production Build
```bash
npm run build
```

### Docker Deployment
```bash
docker-compose up -d
```

### Cloud Deployment
- **Backend**: Deploy to AWS EC2, Google Cloud, or Heroku
- **Database**: MongoDB Atlas or self-hosted MongoDB
- **Frontend**: Deploy to Netlify, Vercel, or AWS S3
- **Mobile**: Build and deploy to Google Play Store and Apple App Store

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Kerala State IT Mission for inspiration
- Indian Meteorological Department for weather data
- OpenWeatherMap for weather API services
- Kerala Agricultural University for agricultural expertise
- Local farming communities for feedback and requirements

## 📞 Support

For support and questions:
- Email: support@keralasmartfarmer.com
- Phone: +91-XXX-XXXX-XXXX
- Website: https://keralasmartfarmer.com

---

**Built with ❤️ for Kerala Farmers**
