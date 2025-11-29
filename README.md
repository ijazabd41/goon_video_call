# Code Connect - Video Calling Platform

A full-stack web application implementing a two-person video calling platform with real-time AI captions and real-time translation.

## 🚀 Features

### Core Features
- **Two-Person Video Call**: WebRTC P2P connection with TURN/STUN servers
- **Real-Time AI Captions**: Live speech-to-text transcription using Google Cloud Speech-to-Text
- **Real-Time Translation**: Automatic translation of captions using Google Cloud Translate
- **Screen Sharing**: Share your screen during calls
- **Emoji Reactions**: Send emoji reactions that sync across both participants
- **Modern UI**: Minimal dark interface with high contrast design

### Technical Features
- High-quality video/audio with noise suppression and echo cancellation
- Mute/unmute, camera on/off controls
- Automatic reconnection on network hiccups
- Smooth text animations for captions
- Floating UI controls (Meet-style)

## 🏗️ Architecture

### Frontend
- **Next.js 14** (App Router) with TypeScript
- **TailwindCSS** for styling
- **WebRTC** client for media & DataChannel
- **React hooks** for call state management

### Backend
- **Node.js + Express** for signaling server
- **Socket.IO** for WebSocket signaling
- **Google Cloud APIs**:
  - Speech-to-Text (streaming)
  - Translate
- **Next.js API Routes** for REST endpoints

## 📁 Project Structure

```
/app
  /call
    page.tsx          # Call page
    CallUI.tsx        # Main call UI component
    VideoTile.tsx     # Video tile component
    CaptionBox.tsx    # Caption display component
    ReactionLayer.tsx # Emoji reaction animations
  /api
    /signaling        # Signaling API route
    /stt/stream       # STT streaming endpoint
    /translate        # Translation API route
/components
  Button.tsx          # Reusable button component
  Icon.tsx            # Icon component
/lib
  webrtc.ts           # WebRTC client library
  signaling.ts         # Signaling client
  sttClient.ts         # STT client
  translateClient.ts  # Translation client
/server
  signalingServer.js   # Socket.IO signaling server
  googleSpeech.js      # Google Speech integration
  googleTranslate.js   # Google Translate integration
```

## 🛠️ Setup

### Prerequisites
- Node.js 18+ and npm
- Google Cloud account with Speech-to-Text and Translate APIs enabled
- Service account key JSON file

### Installation

1. **Clone and install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Create a `.env.local` file:
   ```env
   GOOGLE_APPLICATION_CREDENTIALS=path/to/your/service-account-key.json
   GOOGLE_CLOUD_PROJECT_ID=your-project-id
   STUN_SERVER=stun:stun.l.google.com:19302
   NEXT_PUBLIC_SIGNALING_URL=http://localhost:3001
   PORT=3000
   SIGNALING_PORT=3001
   ```

3. **Start the signaling server:**
   ```bash
   node server/signalingServer.js
   ```

4. **Start the Next.js development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   Navigate to `http://localhost:3000`

## 🎯 Usage

1. **Start a call:**
   - Visit the home page
   - Enter a room ID (or leave empty to generate one)
   - Click "Join Call"

2. **During a call:**
   - Allow camera and microphone permissions
   - Use controls to mute/unmute, turn camera on/off
   - Share your screen if needed
   - Select target language for translation
   - Send emoji reactions

3. **Share with another participant:**
   - Share the room ID from the URL
   - Both participants will connect automatically

## 🔧 Configuration

### Google Cloud Setup

1. **Enable APIs:**
   - Go to Google Cloud Console
   - Enable "Cloud Speech-to-Text API"
   - Enable "Cloud Translation API"

2. **Create Service Account:**
   - Create a service account
   - Download the JSON key file
   - Set `GOOGLE_APPLICATION_CREDENTIALS` to the file path

### STUN/TURN Servers

Default STUN server is Google's public STUN server. For production, consider:
- Using a TURN server for better connectivity
- Setting up your own TURN server (e.g., using coturn)

## 🧪 Testing

The application includes:
- Mock STT mode (when Google credentials not set)
- Mock translation mode
- Network failure simulation
- Automatic reconnection tests

## 📝 Notes

- **Development Mode**: Without Google Cloud credentials, the app runs in mock mode
- **Production**: Set up proper TURN servers and Google Cloud credentials
- **Security**: Never commit service account keys to version control

## 🚧 Future Enhancements

- Recording functionality
- Chat panel via DataChannel
- Light/Dark theme toggle
- Multiple language support expansion
- Video quality adjustment based on bandwidth

## 📄 License

MIT

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

