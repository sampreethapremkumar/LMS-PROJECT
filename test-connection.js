// Connection Test Script
const http = require('http');

// Test server connection
const testServerConnection = () => {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/health',
      method: 'GET',
      timeout: 5000
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        if (res.statusCode === 200) {
          resolve({
            success: true,
            message: 'Server is running and accessible',
            response: JSON.parse(data)
          });
        } else {
          resolve({
            success: false,
            message: `Server responded with status: ${res.statusCode}`
          });
        }
      });
    });

    req.on('error', (err) => {
      resolve({
        success: false,
        message: `Cannot connect to server: ${err.message}`
      });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({
        success: false,
        message: 'Server connection timeout'
      });
    });

    req.end();
  });
};

// Test MongoDB connection (basic check)
const testMongoDB = () => {
  try {
    const mongoose = require('mongoose');
    console.log('Testing MongoDB connection...');
    
    mongoose.connect('mongodb://localhost:27017/faculty_elevate', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000
    });
    
    mongoose.connection.on('connected', () => {
      console.log('✅ MongoDB connected successfully');
      mongoose.connection.close();
    });
    
    mongoose.connection.on('error', (err) => {
      console.log('❌ MongoDB connection failed:', err.message);
    });
    
    mongoose.connection.on('timeout', () => {
      console.log('❌ MongoDB connection timeout');
    });
    
  } catch (error) {
    console.log('❌ MongoDB test failed:', error.message);
  }
};

// Run tests
console.log('🔍 Testing Client-Server Connection...\n');

testServerConnection().then(result => {
  if (result.success) {
    console.log('✅ Server Connection:', result.message);
    console.log('📊 Server Response:', result.response);
  } else {
    console.log('❌ Server Connection:', result.message);
    console.log('\n💡 Make sure:');
    console.log('   1. Server is running: cd server && npm run dev');
    console.log('   2. Port 5000 is available');
    console.log('   3. No firewall blocking the connection');
  }
});

console.log('\n🔍 Testing MongoDB Connection...');
testMongoDB();

console.log('\n📋 Connection Checklist:');
console.log('□ MongoDB is running on localhost:27017');
console.log('□ Server dependencies installed: cd server && npm install');
console.log('□ Database seeded: node server/seedDatabase.js');
console.log('□ Server running: npm run dev (on port 5000)');
console.log('□ Client running: cd client && npm start (on port 3000)');
console.log('□ CORS enabled in server (already configured)');
