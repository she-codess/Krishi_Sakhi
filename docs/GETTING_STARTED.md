# Kerala Smart Farmer - Getting Started Guide

Welcome to Kerala Smart Farmer! This guide will help you set up and run the application locally for development and testing.

## 🚀 Quick Start

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (>= 16.0.0) - [Download](https://nodejs.org/)
- **npm** (>= 8.0.0) - Comes with Node.js
- **MongoDB** (>= 4.4) - [Download](https://www.mongodb.com/try/download/community)
- **Git** - [Download](https://git-scm.com/)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/kerala-smart-farmer.git
cd kerala-smart-farmer
```

### 2. Install Dependencies

```bash
# Install all dependencies (backend, client, admin, mobile)
npm run install:all
```

### 3. Set Up Environment Variables

```bash
# Copy the example environment file
cp env.example .env

# Edit the .env file with your configuration
nano .env  # or use your preferred editor
```

**Required Environment Variables:**

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/kerala-smart-farmer

# JWT Secret (generate a strong secret)
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d

# Weather API Keys (get from respective providers)
OPENWEATHER_API_KEY=your-openweathermap-api-key
IMD_API_KEY=your-indian-meteorological-department-api-key

# Firebase Configuration (for push notifications)
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_PRIVATE_KEY=your-firebase-private-key
FIREBASE_CLIENT_EMAIL=your-firebase-client-email

# SMS Service (Twilio - optional)
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=your-twilio-phone-number

# Email Service (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

### 4. Start MongoDB

```bash
# On macOS with Homebrew
brew services start mongodb-community

# On Ubuntu/Debian
sudo systemctl start mongod

# On Windows
net start MongoDB

# Or using Docker
docker run -d -p 27017:27017 --name mongodb mongo:6.0
```

### 5. Seed the Database

```bash
# Run the seed script to populate with sample data
node scripts/seed-data.js
```

### 6. Start the Development Servers

Open multiple terminal windows/tabs:

**Terminal 1 - Backend API:**
```bash
npm run dev
```

**Terminal 2 - Web Client:**
```bash
npm run client
```

**Terminal 3 - Admin Dashboard:**
```bash
npm run admin
```

**Terminal 4 - Mobile App (optional):**
```bash
npm run mobile
```

### 7. Access the Applications

- **Backend API**: http://localhost:5000
- **Web Client**: http://localhost:3000
- **Admin Dashboard**: http://localhost:3001
- **API Documentation**: http://localhost:5000/api-docs

## 🧪 Test the Application

### Test Credentials

After running the seed script, you can use these test accounts:

**Farmer Account:**
- Email: `rajesh@example.com`
- Password: `password123`

**Admin Account:**
- Email: `admin@keralasmartfarmer.com`
- Password: `admin123`

### Test Features

1. **Login** to the web client with farmer credentials
2. **View Dashboard** with weather and soil data
3. **Check Weather** for different districts
4. **Add Soil Reading** for your farm
5. **Scan Crop Health** using the mobile app
6. **Access Admin Dashboard** with admin credentials

## 📱 Mobile App Setup

### Prerequisites for Mobile Development

- **React Native CLI**: `npm install -g react-native-cli`
- **Android Studio** (for Android development)
- **Xcode** (for iOS development, macOS only)

### Running the Mobile App

```bash
cd mobile

# Install dependencies
npm install

# For Android
npm run android

# For iOS (macOS only)
npm run ios
```

## 🔧 Development Workflow

### Project Structure

```
kerala-smart-farmer/
├── server/                 # Backend API
│   ├── controllers/       # Route controllers
│   ├── models/           # MongoDB models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   ├── services/         # Business logic
│   └── index.js          # Server entry point
├── client/               # Web client (React)
├── admin/                # Admin dashboard (React)
├── mobile/               # Mobile app (React Native)
├── docs/                 # Documentation
├── scripts/              # Utility scripts
└── uploads/              # File uploads
```

### Making Changes

1. **Backend Changes**: Edit files in `server/` directory
2. **Web Client Changes**: Edit files in `client/src/` directory
3. **Admin Dashboard Changes**: Edit files in `admin/src/` directory
4. **Mobile App Changes**: Edit files in `mobile/src/` directory

### Code Style

The project uses ESLint for code linting:

```bash
# Check for linting errors
npm run lint

# Fix linting errors
npm run lint:fix
```

## 🐛 Troubleshooting

### Common Issues

#### 1. MongoDB Connection Error

```bash
# Check if MongoDB is running
sudo systemctl status mongod

# Check MongoDB logs
sudo tail -f /var/log/mongodb/mongod.log

# Restart MongoDB
sudo systemctl restart mongod
```

#### 2. Port Already in Use

```bash
# Find process using port 5000
sudo lsof -i :5000

# Kill the process
sudo kill -9 <PID>
```

#### 3. Node Modules Issues

```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### 4. API Key Issues

- Ensure you have valid API keys for OpenWeatherMap and IMD
- Check if the keys are correctly set in the `.env` file
- Verify the keys have the necessary permissions

#### 5. Mobile App Issues

```bash
# Clear React Native cache
npx react-native start --reset-cache

# Clean and rebuild
cd mobile
npx react-native clean
npm run android  # or ios
```

### Getting Help

1. **Check the logs** in the terminal where you started the servers
2. **Review the documentation** in the `docs/` directory
3. **Check the API documentation** at http://localhost:5000/api-docs
4. **Create an issue** on GitHub if you find a bug

## 📚 Next Steps

### Learn More

- Read the [API Documentation](API_DOCUMENTATION.md)
- Check the [Deployment Guide](DEPLOYMENT.md)
- Explore the [Database Schema](DATABASE_SCHEMA.md)

### Contribute

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

### Features to Explore

- **Weather Monitoring**: Real-time weather data and flood alerts
- **Soil Analysis**: Soil health tracking and recommendations
- **Crop Health Scanner**: AI-powered disease detection
- **Marketplace**: Buy and sell agricultural products
- **Community Forum**: Connect with other farmers
- **Government Schemes**: Access and apply for schemes
- **Admin Dashboard**: Manage farmers and system

## 🎯 Development Tips

### Backend Development

- Use `console.log()` for debugging
- Check MongoDB queries in the MongoDB Compass
- Use Postman to test API endpoints
- Monitor server logs for errors

### Frontend Development

- Use React Developer Tools browser extension
- Check browser console for JavaScript errors
- Use Redux DevTools for state management
- Test responsive design on different screen sizes

### Mobile Development

- Use React Native Debugger
- Test on both Android and iOS devices
- Use Flipper for advanced debugging
- Test offline functionality

## 🔒 Security Considerations

### Development Environment

- Never commit `.env` files
- Use different API keys for development and production
- Keep your JWT secret secure
- Use HTTPS in production

### Production Deployment

- Use environment-specific configurations
- Implement proper authentication and authorization
- Use HTTPS for all communications
- Regular security updates

## 📞 Support

If you encounter any issues:

1. **Check this guide** first
2. **Search existing issues** on GitHub
3. **Create a new issue** with detailed information
4. **Contact the development team**

---

**Happy Coding! 🌾**

For more information, visit our [GitHub repository](https://github.com/your-username/kerala-smart-farmer).
