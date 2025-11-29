# Google Cloud API Key Setup

## ⚠️ Security Warning

**NEVER commit your API key to version control!** The `.env.local` file is already in `.gitignore` and will not be committed.

## Setting Up Your API Key

### 1. Add to `.env.local`

Open or create `.env.local` in the project root and add:

```env
# Google Cloud API Key (for Translation API)
GOOGLE_CLOUD_API_KEY=AIzaSyAI2Vx2ujOde-6B8udZdHl-AD4xkserang

# Optional: Service Account for Speech-to-Text (if you have it)
GOOGLE_APPLICATION_CREDENTIALS=path/to/service-account-key.json
GOOGLE_CLOUD_PROJECT_ID=your-project-id

# Other settings
STUN_SERVER=stun:stun.l.google.com:19302
NEXT_PUBLIC_SIGNALING_URL=http://localhost:3001
NEXT_PUBLIC_STUN_SERVER=stun:stun.l.google.com:19302
PORT=3000
SIGNALING_PORT=3001
```

### 2. Restart Your Development Server

After adding the API key, restart your Next.js server:

```bash
# Stop the server (Ctrl+C)
# Then restart:
npm run dev
```

## What This API Key Enables

✅ **Translation API** - Real-time translation of captions will now work!

⚠️ **Speech-to-Text** - Still requires service account credentials (JSON file) for full functionality. The API key alone won't work for STT.

## Testing the Translation

1. Start your app: `npm run dev`
2. Join a call
3. Select a target language (e.g., Spanish, French)
4. Speak into your microphone
5. You should see translated captions appear!

## API Key Restrictions (Recommended)

For security, restrict your API key in Google Cloud Console:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to **APIs & Services** > **Credentials**
3. Click on your API key
4. Under **API restrictions**, select:
   - ✅ Cloud Translation API
5. Under **Application restrictions**, you can:
   - Restrict to specific IP addresses (for production)
   - Or leave unrestricted for development

## Troubleshooting

### "Translation API failed"
- Check that the API key is correct
- Verify Cloud Translation API is enabled in your project
- Check API key restrictions in Google Cloud Console

### "Quota exceeded"
- Check your usage in Google Cloud Console
- Free tier: 500,000 characters/month
- Upgrade billing if needed

### Translation still shows mock text
- Make sure `.env.local` has `GOOGLE_CLOUD_API_KEY` set
- Restart the Next.js server after adding the key
- Check server logs for errors

## Next Steps

For **Speech-to-Text** to work fully, you'll need:
1. A service account JSON key file
2. Set `GOOGLE_APPLICATION_CREDENTIALS` to the file path
3. Enable Cloud Speech-to-Text API in your project

The API key you provided will work for translation, but STT requires service account authentication.

