const https = require('https');
const fs = require('fs');
const express = require('express');
const path = require('path');

// Generate self-signed certificate for development
const { execSync } = require('child_process');

// Check if OpenSSL is available
try {
  execSync('openssl version', { stdio: 'ignore' });
} catch (error) {
  console.log('OpenSSL not found. You may need to install OpenSSL for HTTPS.');
  console.log('On Windows: Install Git for Windows which includes OpenSSL');
  console.log('Or use Windows Subsystem for Linux (WSL)');
}

const app = express();

// Serve static files from React build
app.use(express.static(path.join(__dirname, 'build')));

// Handle React routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'build', 'index.html'));
});

// Create HTTPS options
const httpsOptions = {
  key: fs.readFileSync('server.key'),
  cert: fs.readFileSync('server.crt')
};

// Create HTTPS server
const httpsServer = https.createServer(httpsOptions, app);

const HTTPS_PORT = 3443;
httpsServer.listen(HTTPS_PORT, () => {
  console.log(`\n🔒 HTTPS Server running on https://localhost:${HTTPS_PORT}`);
  console.log(`\n📱 For camera/microphone access:`);
  console.log(`   1. Open https://localhost:${HTTPS_PORT}`);
  console.log(`   2. Accept the security warning (it's a self-signed cert for development)`);
  console.log(`   3. Allow camera/microphone when prompted`);
  console.log(`\n🎯 Your AI Interview Assistant will now have full media access!`);
});
