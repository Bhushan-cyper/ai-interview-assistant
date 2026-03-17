const fs = require('fs');
const { execSync } = require('child_process');

console.log('🔐 Generating SSL certificate for HTTPS...');

try {
  // Generate private key
  execSync('openssl genrsa -out server.key 2048', { stdio: 'inherit' });
  
  // Generate certificate signing request
  execSync('openssl req -new -key server.key -out server.csr -subj "/C=US/ST=State/L=City/O=Organization/OU=OrgUnit/CN=localhost"', { stdio: 'inherit' });
  
  // Generate self-signed certificate
  execSync('openssl x509 -req -days 365 -in server.csr -signkey server.key -out server.crt', { stdio: 'inherit' });
  
  // Clean up CSR file
  fs.unlinkSync('server.csr');
  
  console.log('\n✅ SSL certificate generated successfully!');
  console.log('📁 Files created: server.key, server.crt');
  console.log('\n🚀 Now you can run: node setup-https.js');
  
} catch (error) {
  console.error('❌ Error generating SSL certificate:', error.message);
  console.log('\n💡 Alternative solutions:');
  console.log('1. Install OpenSSL and run this script again');
  console.log('2. Use mkcert (https://github.com/FiloSottile/mkcert)');
  console.log('3. Use the regular HTTP version (camera/mic may not work)');
  console.log('4. Use ngrok for secure tunneling');
}
