# Complete Setup Steps - After .env.local Configuration

## ✅ Step 1: Verify Your .env.local File

Make sure your `.env.local` file in the project root looks like this:

```env
# API Key (for both Speech-to-Text and Translation)
GOOGLE_CLOUD_API_KEY=AIzaSyAI2Vx2ujOde-6B8udZdHl-AD4xkserang

# Optional: Project ID
GOOGLE_CLOUD_PROJECT_ID=your-project-id

# WebRTC Settings
STUN_SERVER=stun:stun.l.google.com:19302
NEXT_PUBLIC_STUN_SERVER=stun:stun.l.google.com:19302

# Server Settings
NEXT_PUBLIC_SIGNALING_URL=http://localhost:3001
PORT=3000
SIGNALING_PORT=3001
```

**Save the file!**

---

## ✅ Step 2: Install Dependencies

Open terminal in your project folder (`D:\CODE_CONNECT`) and run:

```bash
npm install
```

This will install all required packages:
- Next.js, React, TypeScript
- Socket.IO (for signaling)
- Google Cloud SDK packages
- TailwindCSS
- And all other dependencies

**Wait for installation to complete** (may take 2-5 minutes)

---

## ✅ Step 3: Enable Google Cloud APIs

1. **Go to Google Cloud Console:**
   - Visit: https://console.cloud.google.com/
   - Make sure you're in the correct project

2. **Enable Speech-to-Text API:**
   - Go to **APIs & Services** > **Library**
   - Search for "Cloud Speech-to-Text API"
   - Click on it
   - Click **ENABLE** button
   - Wait for it to enable

3. **Enable Translation API:**
   - Still in **APIs & Services** > **Library**
   - Search for "Cloud Translation API"
   - Click on it
   - Click **ENABLE** button
   - Wait for it to enable

4. **Verify APIs are enabled:**
   - Go to **APIs & Services** > **Enabled APIs**
   - You should see both APIs listed

---

## ✅ Step 4: Restrict Your API Key (Recommended for Security)

1. **Go to Credentials:**
   - In Google Cloud Console: **APIs & Services** > **Credentials**

2. **Click on your API key** (the one starting with `AIzaSy...`)

3. **Set API Restrictions:**
   - Under **API restrictions**
   - Select **Restrict key**
   - Check these boxes:
     - ✅ Cloud Speech-to-Text API
     - ✅ Cloud Translation API
   - Click **SAVE**

4. **Optional - Set Application Restrictions:**
   - Under **Application restrictions**
   - For development: Select **None** (or restrict to your IP)
   - For production: Restrict to specific IPs or HTTP referrers
   - Click **SAVE**

---

## ✅ Step 5: Start the Signaling Server

**Open Terminal 1** (or Command Prompt):

```bash
cd D:\CODE_CONNECT
npm run signaling
```

You should see:
```
Signaling server running on port 3001
```

**Keep this terminal open!** The signaling server must stay running.

---

## ✅ Step 6: Start the Next.js Development Server

**Open Terminal 2** (new terminal window):

```bash
cd D:\CODE_CONNECT
npm run dev
```

You should see:
```
- ready started server on 0.0.0.0:3000
- Local:        http://localhost:3000
```

**Keep this terminal open too!**

---

## ✅ Step 7: Open the Application

1. **Open your web browser** (Chrome, Edge, or Firefox recommended)

2. **Navigate to:**
   ```
   http://localhost:3000
   ```

3. **You should see:**
   - The home page with "Two-Person Video Call" title
   - Feature descriptions
   - A "Join Call" button

---

## ✅ Step 8: Test the Application

### Test 1: Create/Join a Room

1. **On the home page:**
   - Leave room ID empty (or enter a custom room ID)
   - Click **"Join Call"**

2. **Allow permissions:**
   - Browser will ask for camera permission → Click **Allow**
   - Browser will ask for microphone permission → Click **Allow**

3. **You should see:**
   - Your video feed on the left
   - "Participant" placeholder on the right (waiting for second user)
   - Control bar at the bottom

### Test 2: Test with Two Windows

1. **Open a second browser window** (or use incognito/private mode)

2. **Navigate to:** `http://localhost:3000`

3. **Copy the room ID from the first window's URL:**
   - First window URL: `http://localhost:3000/call?room=room_abc123`
   - Copy `room_abc123`

4. **In second window:**
   - Paste the room ID
   - Click **"Join Call"**
   - Allow camera/microphone permissions

5. **Both windows should now show:**
   - Each other's video feeds
   - Connection status (green dot = connected)

### Test 3: Test Speech-to-Text (Captions)

1. **In one window, speak into your microphone:**
   - Say: "Hello, this is a test"
   - Wait 2-3 seconds

2. **You should see:**
   - Captions appearing below your video
   - Text matching what you said

3. **If you see "Mock transcription":**
   - Check that `GOOGLE_CLOUD_API_KEY` is set correctly
   - Check server logs for errors
   - Verify APIs are enabled in Google Cloud

### Test 4: Test Translation

1. **Select a target language:**
   - In the control bar, find "Translate to:" dropdown
   - Select a language (e.g., Spanish, French)

2. **Speak again:**
   - Say something in English
   - Wait for captions

3. **You should see:**
   - Original caption (in English)
   - Translated caption below it (in selected language)

### Test 5: Test Controls

1. **Mute/Unmute:**
   - Click the **Mute** button
   - Microphone icon should change
   - Click again to unmute

2. **Camera On/Off:**
   - Click the **Camera Off** button
   - Video should turn off (shows avatar)
   - Click again to turn on

3. **Screen Sharing:**
   - Click **"Share Screen"** button
   - Select a window/screen to share
   - Your screen should appear in the video feed
   - Click **"Stop Sharing"** to return to camera

### Test 6: Test Emoji Reactions

1. **Click any emoji button** (👍❤️😂👏)
   - You should see emoji animation on your screen
   - The other participant should see it too (if connected)

---

## ✅ Step 9: Verify Everything Works

### Check Server Logs

**In Terminal 2 (Next.js server), you should see:**
- No error messages
- Requests being logged
- If using API key: No "GOOGLE_APPLICATION_CREDENTIALS" warnings

**In Terminal 1 (Signaling server), you should see:**
- "Client connected" messages when users join
- No error messages

### Check Browser Console

1. **Open browser Developer Tools:**
   - Press `F12` or right-click → Inspect

2. **Go to Console tab**

3. **Look for:**
   - ✅ "STT WebSocket connected" (or similar)
   - ✅ No red error messages
   - ⚠️ Yellow warnings are usually okay

---

## 🐛 Troubleshooting

### Problem: "Cannot connect to signaling server"

**Solution:**
- Make sure Terminal 1 is running `npm run signaling`
- Check that port 3001 is not blocked
- Verify `NEXT_PUBLIC_SIGNALING_URL=http://localhost:3001` in `.env.local`

### Problem: "Camera/Microphone not working"

**Solution:**
- Check browser permissions (Settings > Privacy > Camera/Microphone)
- Make sure no other app is using camera/mic
- Try a different browser

### Problem: "Captions show 'Mock transcription'"

**Solution:**
- Verify `GOOGLE_CLOUD_API_KEY` is correct in `.env.local`
- Check APIs are enabled in Google Cloud Console
- Restart the Next.js server after changing `.env.local`
- Check server logs for API errors

### Problem: "Translation not working"

**Solution:**
- Same as above - check API key and APIs enabled
- Try selecting a different target language
- Check browser console for errors

### Problem: "Two users can't see each other"

**Solution:**
- Make sure both are using the same room ID
- Check connection status indicators (green = connected)
- Check both terminals for errors
- Try refreshing both windows

### Problem: "Port already in use"

**Solution:**
- Close other applications using port 3000 or 3001
- Or change ports in `.env.local`:
  ```env
  PORT=3002
  SIGNALING_PORT=3003
  ```

---

## ✅ Step 10: You're Done!

If everything works:
- ✅ Both users can see each other
- ✅ Captions appear when speaking
- ✅ Translation works
- ✅ Controls (mute, camera, screen share) work
- ✅ Emoji reactions work

**Congratulations! Your video calling platform is ready! 🎉**

---

## 📝 Quick Reference Commands

```bash
# Install dependencies (one time)
npm install

# Start signaling server (Terminal 1)
npm run signaling

# Start Next.js app (Terminal 2)
npm run dev

# Or start both together (single terminal)
npm run dev:all
```

---

## 🚀 Next Steps (Optional)

1. **Deploy to production:**
   - Set up a TURN server for better connectivity
   - Deploy to Vercel, Netlify, or your own server
   - Use HTTPS (required for WebRTC in production)

2. **Add features:**
   - Recording functionality
   - Chat panel
   - More languages
   - User authentication

3. **Optimize:**
   - Set up proper TURN servers
   - Add error handling
   - Improve UI/UX
   - Add analytics

---

## 📞 Need Help?

- Check server logs in both terminals
- Check browser console (F12)
- Review the troubleshooting section above
- Check other setup guides:
  - `API_KEY_ONLY_SETUP.md`
  - `SETUP.md`
  - `README.md`

