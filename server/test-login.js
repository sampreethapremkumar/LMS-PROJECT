const http = require('http');

// Test login endpoint
const testLogin = () => {
  const postData = JSON.stringify({
    email: 'gokulp2608@gmail.com',
    password: 'gokulp2608'
  });

  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  const req = http.request(options, (res) => {
    console.log(`Status: ${res.statusCode}`);
    console.log(`Headers: ${JSON.stringify(res.headers)}`);
    
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      console.log('Response:', data);
      try {
        const parsed = JSON.parse(data);
        if (res.statusCode === 200 && parsed.success) {
          console.log('✅ Login test successful!');
          console.log(`Role: ${parsed.role}`);
          console.log(`Token: ${parsed.token.substring(0, 50)}...`);
        } else {
          console.log('❌ Login test failed');
        }
      } catch (e) {
        console.log('❌ Invalid JSON response');
      }
    });
  });

  req.on('error', (e) => {
    console.error(`❌ Request error: ${e.message}`);
    console.log('Make sure the server is running on port 5000');
  });

  req.write(postData);
  req.end();
};

console.log('🧪 Testing login endpoint...');
testLogin();
