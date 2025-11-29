# Complete .env.local Setup

## Your Current Situation

✅ You have: **Service Account JSON** (for Speech-to-Text)  
✅ You have: **API Key** (for Translation)

This is perfect! You can use both.

---

## Complete .env.local Configuration

Here's what your `.env.local` should look like:

```env
# Service Account JSON (for Speech-to-Text API)
GOOGLE_APPLICATION_CREDENTIALS=./service-account-key.json
GOOGLE_CLOUD_PROJECT_ID=your-project-id

# API Key (for Translation API)
GOOGLE_CLOUD_API_KEY=AIzaSyAI2Vx2ujOde-6B8udZdHl-AD4xkserang

# WebRTC Settings
STUN_SERVER=stun:stun.l.google.com:19302
NEXT_PUBLIC_STUN_SERVER=stun:stun.l.google.com:19302

# Server Settings
NEXT_PUBLIC_SIGNALING_URL=http://localhost:3001
PORT=3000
SIGNALING_PORT=3001
```

---

## Step-by-Step Setup

### 1. Place Your Service Account JSON File

- Put your downloaded service account JSON file in: `D:\CODE_CONNECT\`
- Rename it to: `service-account-key.json` (or keep original name)

### 2. Update GOOGLE_APPLICATION_CREDENTIALS

In `.env.local`, set the path to your JSON file:

**If file is in project root:**
```env
GOOGLE_APPLICATION_CREDENTIALS=./service-account-key.json
```

**If file has different name:**
```env
GOOGLE_APPLICATION_CREDENTIALS=./your-actual-filename.json
```

**If file is elsewhere:**
```env
GOOGLE_APPLICATION_CREDENTIALS=C:/path/to/your/file.json
```

### 3. Add Your Project ID

Find your Google Cloud Project ID:
- Go to: https://console.cloud.google.com/
- Look at the top - it shows your project name and ID
- Or go to: Project Settings

Add to `.env.local`:
```env
GOOGLE_CLOUD_PROJECT_ID=your-actual-project-id
```

### 4. Verify Your API Key

Make sure your API key is in `.env.local`:
```env
GOOGLE_CLOUD_API_KEY=AIzaSyAI2Vx2ujOde-6B8udZdHl-AD4xkserang
```

---

## What Each Credential Does

| Credential | Used For | Required For |
|------------|----------|--------------|
| `GOOGLE_APPLICATION_CREDENTIALS` | Service Account JSON file path | ✅ Speech-to-Text API |
| `GOOGLE_CLOUD_API_KEY` | API Key string | ✅ Translation API |
| `GOOGLE_CLOUD_PROJECT_ID` | Your project ID | Optional (helpful for logging) |

---

## Testing Your Setup

### 1. Restart Your Server
```bash
npm run dev
```

### 2. Check Server Logs

You should see:
```
Google Speech client initialized
```

If you see errors:
- ❌ "Could not load credentials" → Check file path
- ❌ "Permission denied" → Check service account has Speech-to-Text role
- ❌ "File not found" → Check file exists at that path

### 3. Test Features

**Speech-to-Text:**
- Join a call
- Speak into microphone
- You should see captions appear (not mock text)

**Translation:**
- Select a target language
- Speak into microphone
- You should see translated captions

---

## Common Issues

### Issue: "Only Speech-to-Text service account"

**Solution:** That's fine! You don't need a separate service account for Translation. The API key works for Translation.

### Issue: Service account only has Speech-to-Text role

**Solution:** That's correct! Translation uses the API key, not the service account.

### Issue: File path not working

**Try these:**
```env
# Option 1: Relative path (same folder)
GOOGLE_APPLICATION_CREDENTIALS=./service-account-key.json

# Option 2: Windows absolute path (forward slashes)
GOOGLE_APPLICATION_CREDENTIALS=C:/Users/YourName/Downloads/key.json

# Option 3: Windows absolute path (backslashes - escape them)
GOOGLE_APPLICATION_CREDENTIALS=C:\\Users\\YourName\\Downloads\\key.json
```

---

## Quick Checklist

- [ ] Service account JSON file is in project folder
- [ ] `GOOGLE_APPLICATION_CREDENTIALS` points to the JSON file
- [ ] `GOOGLE_CLOUD_PROJECT_ID` is set to your project ID
- [ ] `GOOGLE_CLOUD_API_KEY` is set to your API key
- [ ] Server restarted after changes
- [ ] No errors in server logs

---

## Example .env.local (Copy-Paste Ready)

Replace the placeholders with your actual values:

```env
# Service Account (Speech-to-Text)
GOOGLE_APPLICATION_CREDENTIALS=./service-account-key.json
GOOGLE_CLOUD_PROJECT_ID=my-project-123456

# API Key (Translation)
GOOGLE_CLOUD_API_KEY=AIzaSyAI2Vx2ujOde-6B8udZdHl-AD4xkserang

# WebRTC
STUN_SERVER=stun:stun.l.google.com:19302
NEXT_PUBLIC_STUN_SERVER=stun:stun.l.google.com:19302

# Servers
NEXT_PUBLIC_SIGNALING_URL=http://localhost:3001
PORT=3000
SIGNALING_PORT=3001
```

---

## Summary

✅ **You're all set!** You have:
- Service account for Speech-to-Text ✅
- API key for Translation ✅

Just update the paths in `.env.local` and restart your server!

