# API Key Only Setup (No Service Account Needed!)

## ✅ Great News!

You can use **just your API key** for both Speech-to-Text and Translation! No service account JSON file needed.

## Simple Setup

### Your `.env.local` File:

```env
# API Key (works for both Speech-to-Text AND Translation!)
GOOGLE_CLOUD_API_KEY=AIzaSyAI2Vx2ujOde-6B8udZdHl-AD4xkserang

# Optional: Project ID (helpful for logging)
GOOGLE_CLOUD_PROJECT_ID=your-project-id

# WebRTC Settings
STUN_SERVER=stun:stun.l.google.com:19302
NEXT_PUBLIC_STUN_SERVER=stun:stun.l.google.com:19302

# Server Settings
NEXT_PUBLIC_SIGNALING_URL=http://localhost:3001
PORT=3000
SIGNALING_PORT=3001
```

**That's it!** No `GOOGLE_APPLICATION_CREDENTIALS` needed! 🎉

## How It Works

- **Speech-to-Text**: Uses REST API with your API key (polling every 2 seconds)
- **Translation**: Uses REST API with your API key (instant)

## Enable APIs in Google Cloud

Make sure both APIs are enabled:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. **APIs & Services** > **Library**
3. Enable:
   - ✅ **Cloud Speech-to-Text API**
   - ✅ **Cloud Translation API**

## Restrict Your API Key (Recommended)

For security, restrict your API key:

1. Go to **APIs & Services** > **Credentials**
2. Click your API key
3. Under **API restrictions**, select:
   - ✅ Cloud Speech-to-Text API
   - ✅ Cloud Translation API
4. Save

## Testing

1. **Start your server:**
   ```bash
   npm run dev
   ```

2. **Join a call** and speak
3. **You should see:**
   - Real captions (not mock text)
   - Translation working when you select a language

## Advantages of API Key Approach

✅ **Simpler** - No JSON file to manage  
✅ **Easier** - Just one environment variable  
✅ **Works everywhere** - Same key for all APIs  
✅ **No file paths** - No need to worry about file locations

## Differences from Service Account

| Feature | API Key | Service Account |
|---------|---------|-----------------|
| Setup | ✅ Simple (one key) | ❌ Complex (JSON file) |
| Speech-to-Text | ✅ Works (REST API) | ✅ Works (gRPC streaming) |
| Translation | ✅ Works | ✅ Works |
| Streaming | ⚠️ Polling (2s intervals) | ✅ True streaming |
| Best for | Development, simple apps | Production, high-volume |

## Troubleshooting

### "API key not valid"
- Check the key is correct
- Make sure APIs are enabled
- Verify key restrictions allow both APIs

### "Quota exceeded"
- Check usage in Google Cloud Console
- Free tier limits:
  - Speech-to-Text: 60 minutes/month
  - Translation: 500,000 characters/month

### Captions not appearing
- Check browser console for errors
- Verify microphone permissions
- Check server logs for API errors

## Summary

**You only need:**
```env
GOOGLE_CLOUD_API_KEY=your-api-key-here
```

**No service account JSON file needed!** 🎉

The app will use REST API calls with your API key for both Speech-to-Text and Translation.

