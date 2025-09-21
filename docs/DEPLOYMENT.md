# Kerala Smart Farmer - Deployment Guide

This guide covers the deployment of the Kerala Smart Farmer application across different environments.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Local Development](#local-development)
4. [Production Deployment](#production-deployment)
5. [Docker Deployment](#docker-deployment)
6. [Cloud Deployment](#cloud-deployment)
7. [Monitoring and Maintenance](#monitoring-and-maintenance)
8. [Troubleshooting](#troubleshooting)

## Prerequisites

### System Requirements

- **Node.js**: >= 16.0.0
- **npm**: >= 8.0.0
- **MongoDB**: >= 4.4
- **Redis**: >= 6.0 (optional, for caching)
- **Docker**: >= 20.10 (for containerized deployment)
- **Docker Compose**: >= 2.0

### Required API Keys

- OpenWeatherMap API key
- Indian Meteorological Department API key
- Firebase project credentials
- Twilio account credentials (for SMS)
- Email service credentials (SMTP)

## Environment Setup

### 1. Clone Repository

```bash
git clone https://github.com/your-username/kerala-smart-farmer.git
cd kerala-smart-farmer
```

### 2. Install Dependencies

```bash
# Install all dependencies (backend, client, admin, mobile)
npm run install:all

# Or install individually
npm install                    # Backend
cd client && npm install       # Web client
cd ../admin && npm install     # Admin dashboard
cd ../mobile && npm install    # Mobile app
```

### 3. Environment Variables

Copy the example environment file and configure:

```bash
cp env.example .env
```

Edit `.env` with your configuration:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/kerala-smart-farmer

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d

# Weather API Keys
OPENWEATHER_API_KEY=your-openweathermap-api-key
IMD_API_KEY=your-indian-meteorological-department-api-key

# Firebase Configuration
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_PRIVATE_KEY=your-firebase-private-key
FIREBASE_CLIENT_EMAIL=your-firebase-client-email

# SMS Service (Twilio)
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=your-twilio-phone-number

# Email Service
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

## Local Development

### 1. Start MongoDB

```bash
# Using MongoDB service
sudo systemctl start mongod

# Or using Docker
docker run -d -p 27017:27017 --name mongodb mongo:6.0
```

### 2. Start Development Servers

```bash
# Terminal 1: Backend API
npm run dev

# Terminal 2: Web client
npm run client

# Terminal 3: Admin dashboard
npm run admin

# Terminal 4: Mobile app (if needed)
npm run mobile
```

### 3. Access Applications

- **Backend API**: http://localhost:5000
- **Web Client**: http://localhost:3000
- **Admin Dashboard**: http://localhost:3001
- **API Documentation**: http://localhost:5000/api-docs

## Production Deployment

### 1. Build Applications

```bash
# Build all applications
npm run build

# Or build individually
npm run build:client
npm run build:admin
```

### 2. Start Production Server

```bash
# Set production environment
export NODE_ENV=production

# Start server
npm start
```

### 3. Configure Reverse Proxy (Nginx)

Create `/etc/nginx/sites-available/kerala-smart-farmer`:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Web client
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Admin dashboard
    location /admin {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable the site:

```bash
sudo ln -s /etc/nginx/sites-available/kerala-smart-farmer /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## Docker Deployment

### 1. Using Docker Compose

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### 2. Individual Docker Services

```bash
# Build backend image
docker build -f Dockerfile.backend -t kerala-smart-farmer-api .

# Run backend container
docker run -d \
  --name kerala-smart-farmer-api \
  -p 5000:5000 \
  -e MONGODB_URI=mongodb://host.docker.internal:27017/kerala-smart-farmer \
  -e NODE_ENV=production \
  kerala-smart-farmer-api
```

### 3. Docker Environment Variables

Create `.env.docker`:

```env
OPENWEATHER_API_KEY=your-key
IMD_API_KEY=your-key
FIREBASE_PROJECT_ID=your-project
FIREBASE_PRIVATE_KEY=your-key
FIREBASE_CLIENT_EMAIL=your-email
TWILIO_ACCOUNT_SID=your-sid
TWILIO_AUTH_TOKEN=your-token
TWILIO_PHONE_NUMBER=your-number
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email
EMAIL_PASS=your-password
```

## Cloud Deployment

### 1. AWS Deployment

#### Using AWS EC2

1. Launch EC2 instance (Ubuntu 20.04 LTS)
2. Install Node.js, MongoDB, and Nginx
3. Clone repository and deploy

```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org

# Install Nginx
sudo apt-get install -y nginx

# Clone and deploy
git clone https://github.com/your-username/kerala-smart-farmer.git
cd kerala-smart-farmer
npm run install:all
npm run build
```

#### Using AWS ECS with Fargate

1. Create ECS cluster
2. Define task definitions
3. Create services
4. Configure load balancer

### 2. Google Cloud Platform

#### Using Google Cloud Run

```bash
# Build and push container
gcloud builds submit --tag gcr.io/PROJECT-ID/kerala-smart-farmer

# Deploy to Cloud Run
gcloud run deploy kerala-smart-farmer \
  --image gcr.io/PROJECT-ID/kerala-smart-farmer \
  --platform managed \
  --region asia-south1 \
  --allow-unauthenticated
```

### 3. Azure Deployment

#### Using Azure Container Instances

```bash
# Create resource group
az group create --name kerala-smart-farmer-rg --location eastus

# Deploy container
az container create \
  --resource-group kerala-smart-farmer-rg \
  --name kerala-smart-farmer \
  --image your-registry/kerala-smart-farmer:latest \
  --ports 5000 \
  --environment-variables \
    NODE_ENV=production \
    MONGODB_URI=your-mongodb-connection-string
```

## Monitoring and Maintenance

### 1. Application Monitoring

#### Using PM2 (Process Manager)

```bash
# Install PM2
npm install -g pm2

# Start application with PM2
pm2 start server/index.js --name "kerala-smart-farmer"

# Monitor
pm2 monit

# Logs
pm2 logs kerala-smart-farmer
```

#### Using Prometheus and Grafana

```bash
# Start monitoring stack
docker-compose -f docker-compose.monitoring.yml up -d

# Access Grafana
open http://localhost:3001
```

### 2. Database Maintenance

```bash
# Backup MongoDB
mongodump --db kerala-smart-farmer --out /backup/$(date +%Y%m%d)

# Restore MongoDB
mongorestore --db kerala-smart-farmer /backup/20231201/kerala-smart-farmer
```

### 3. Log Management

```bash
# View application logs
tail -f logs/app.log

# View error logs
tail -f logs/error.log

# Rotate logs
logrotate /etc/logrotate.d/kerala-smart-farmer
```

### 4. SSL Certificate

#### Using Let's Encrypt

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

## Troubleshooting

### Common Issues

#### 1. MongoDB Connection Issues

```bash
# Check MongoDB status
sudo systemctl status mongod

# Check connection
mongo --eval "db.adminCommand('ismaster')"

# Check logs
sudo tail -f /var/log/mongodb/mongod.log
```

#### 2. Port Already in Use

```bash
# Find process using port
sudo lsof -i :5000

# Kill process
sudo kill -9 PID
```

#### 3. Memory Issues

```bash
# Check memory usage
free -h

# Check Node.js memory
node --max-old-space-size=4096 server/index.js
```

#### 4. API Key Issues

```bash
# Test API keys
curl "https://api.openweathermap.org/data/2.5/weather?q=Kochi&appid=YOUR_API_KEY"
```

### Performance Optimization

#### 1. Database Indexing

```javascript
// Add indexes for better performance
db.users.createIndex({ "address.district": 1 })
db.weatherdata.createIndex({ "location.district": 1, "createdAt": -1 })
db.soilreadings.createIndex({ "farmId": 1, "createdAt": -1 })
```

#### 2. Caching

```bash
# Install Redis
sudo apt-get install redis-server

# Configure Redis
sudo systemctl enable redis-server
sudo systemctl start redis-server
```

#### 3. CDN Setup

```bash
# Configure CloudFlare or AWS CloudFront
# Update API endpoints to use CDN URLs
```

### Security Considerations

#### 1. Environment Variables

- Never commit `.env` files
- Use different secrets for different environments
- Rotate secrets regularly

#### 2. Database Security

```bash
# Enable MongoDB authentication
use admin
db.createUser({
  user: "admin",
  pwd: "secure-password",
  roles: ["userAdminAnyDatabase", "dbAdminAnyDatabase"]
})
```

#### 3. API Security

- Implement rate limiting
- Use HTTPS in production
- Validate all inputs
- Implement proper CORS policies

### Backup and Recovery

#### 1. Automated Backups

```bash
#!/bin/bash
# backup.sh
DATE=$(date +%Y%m%d_%H%M%S)
mongodump --db kerala-smart-farmer --out /backup/$DATE
tar -czf /backup/kerala-smart-farmer_$DATE.tar.gz /backup/$DATE
rm -rf /backup/$DATE
```

#### 2. Disaster Recovery

1. Regular database backups
2. Application code versioning
3. Configuration management
4. Monitoring and alerting

## Support

For deployment issues:

1. Check the logs first
2. Review this documentation
3. Create an issue on GitHub
4. Contact the development team

---

**Note**: This deployment guide is continuously updated. Please check for the latest version before deployment.
