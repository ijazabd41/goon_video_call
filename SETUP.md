# Setup Guide

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Create a `.env.local` file in the root directory:
   ```env
   GOOGLE_APPLICATION_CREDENTIALS=path/to/your/service-account-key.json
   GOOGLE_CLOUD_PROJECT_ID=your-project-id
   STUN_SERVER=stun:stun.l.google.com:19302
   NEXT_PUBLIC_SIGNALING_URL=http://localhost:3001
   NEXT_PUBLIC_STUN_SERVER=stun:stun.l.google.com:19302
   PORT=3000
   SIGNALING_PORT=3001
   ```

3. **Start the signaling server:**
   ```bash
   npm run signaling
   ```
   Or in a separate terminal:
   ```bash
   node server/signalingServer.js
   ```

4. **Start the Next.js app:**
   ```bash
   npm run dev
   ```

5. **Or start both together:**
   ```bash
   npm run dev:all
   ```

6. **Open your browser:**
   Navigate to `http://localhost:3000`

## Google Cloud Setup (Optional for Development)

The app works in mock mode without Google Cloud credentials. For production:

1. **Create a Google Cloud Project:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select an existing one

2. **Enable APIs:**
   - Enable "Cloud Speech-to-Text API"
   - Enable "Cloud Translation API"

3. **Create Service Account:**
   - Go to IAM & Admin > Service Accounts
   - Create a new service account
   - Grant it the following roles:
     - Cloud Speech-to-Text API User
     - Cloud Translation API User
   - Create and download a JSON key

4. **Set the credentials path:**
   - Place the JSON key file in your project (but don't commit it!)
   - Set `GOOGLE_APPLICATION_CREDENTIALS` in `.env.local` to the file path

## Testing the Application

1. **Open two browser windows/tabs:**
   - Window 1: `http://localhost:3000`
   - Window 2: `http://localhost:3000`

2. **Join the same room:**
   - Copy the room ID from the URL of Window 1
   - Paste it in Window 2's room ID field
   - Click "Join Call" in both windows

3. **Test features:**
   - Allow camera/microphone permissions
   - Test mute/unmute
   - Test camera on/off
   - Test screen sharing
   - Test emoji reactions
   - Test captions (speak into microphone)
   - Test translation (select a target language)

## Troubleshooting

### Signaling server not connecting
- Make sure the signaling server is running on port 3001
- Check that `NEXT_PUBLIC_SIGNALING_URL` is set correctly

### WebRTC connection fails
- Check browser console for errors
- Ensure STUN server is accessible
- For production, set up a TURN server

### STT not working
- Without Google credentials, STT runs in mock mode
- Check browser console for WebSocket errors
- Ensure microphone permissions are granted

### Translation not working
- Without Google credentials, translation shows mock text
- Check that the translation API route is accessible
- Verify target language is selected

## Production Deployment

1. **Set up a TURN server** for better connectivity
2. **Configure environment variables** on your hosting platform
3. **Set up Google Cloud credentials** securely
4. **Use HTTPS** (required for WebRTC in production)
5. **Deploy signaling server** separately or use a service like Socket.IO Cloud

