# 🎥 Camera & Microphone Setup Guide

## 🔒 Why HTTPS is Required
Modern browsers require HTTPS for camera and microphone access to ensure privacy and security.

## 🚀 Quick Setup Options

### Option 1: Use Localhost (Easiest)
The app already works on `http://localhost:3000` - this should work for basic testing in most browsers.

### Option 2: Generate SSL Certificate (Recommended)
```bash
# Generate SSL certificate
node generate-cert.js

# Start HTTPS server
node setup-https.js
```

Then visit: `https://localhost:3443`

### Option 3: Use ngrok (No SSL setup needed)
```bash
# Install ngrok
npm install -g ngrok

# In one terminal, start your app
npm start

# In another terminal, expose it via ngrok
ngrok http 3000
```

## 🔧 Browser Permissions

When you visit the site:
1. **Allow Camera/Microphone** when prompted
2. **Click the lock icon** in address bar to verify permissions
3. **Refresh page** if permissions were denied initially

## 📱 Testing Your Camera/Mic

1. Go to the candidate interface: `/candidate/[interview-id]`
2. Click the **microphone button** to start recording
3. Your camera feed should appear
4. Speech transcription should start working

## 🛠️ Troubleshooting

### Camera/Microphone Not Working?
- **Check browser permissions**: Click the lock icon in address bar
- **Use HTTPS**: Required for most browsers
- **Try different browser**: Chrome/Firefox work best
- **Check hardware**: Ensure camera/mic are connected and not used by other apps

### SSL Certificate Issues?
- **Accept the warning**: For development, self-signed certs are okay
- **Use localhost**: Most browsers allow media access on localhost
- **Try ngrok**: Provides HTTPS tunnel without cert setup

### Speech Recognition Not Working?
- **Use Chrome**: Has best Web Speech API support
- **Check microphone**: Must be enabled for speech recognition
- **Language settings**: Ensure English is selected in browser

## 🎯 Best Practices for JTP Demo

1. **Test beforehand**: Verify camera/mic work before demo
2. **Use Chrome**: Most compatible with all features
3. **Have backup**: Screenshots/video if live demo fails
4. **Explain limitations**: Mention HTTPS requirement for media access

## 📞 Browser Compatibility

| Browser | Camera | Microphone | Speech Recognition | Notes |
|---------|--------|-------------|-------------------|-------|
| Chrome | ✅ | ✅ | ✅ | Best choice |
| Firefox | ✅ | ✅ | ❌ | No speech recognition |
| Safari | ✅ | ✅ | ✅ | macOS only |
| Edge | ✅ | ✅ | ✅ | Works well |

## 🔐 Security Note
The SSL certificate generated is for development only. For production, use proper SSL certificates from Let's Encrypt or your hosting provider.
