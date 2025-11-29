# Google Cloud APIs Required

This project requires **2 Google Cloud APIs** to be enabled:

## 1. Cloud Speech-to-Text API

**Purpose:** Real-time speech-to-text transcription for live captions

**What it does:**
- Converts audio streams to text in real-time
- Supports multiple languages with auto-detection
- Provides streaming recognition for low-latency captions
- Used in `server/googleSpeech.js` and `lib/sttClient.ts`

**API Details:**
- **Service Name:** `speech.googleapis.com`
- **Package:** `@google-cloud/speech`
- **Features Used:**
  - Streaming recognition
  - Automatic language detection
  - Multiple language support (en, es, fr, de, ja, zh, ko)
  - Interim results for real-time display

**Enable it:**
```bash
gcloud services enable speech.googleapis.com
```

**Or via Console:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to **APIs & Services** > **Library**
3. Search for "Cloud Speech-to-Text API"
4. Click **Enable**

---

## 2. Cloud Translation API

**Purpose:** Translate captions into user-selected languages

**What it does:**
- Translates text from one language to another
- Auto-detects source language
- Supports 100+ languages
- Used in `server/googleTranslate.js` and `lib/translateClient.ts`

**API Details:**
- **Service Name:** `translate.googleapis.com`
- **Package:** `@google-cloud/translate`
- **Features Used:**
  - Text translation
  - Language detection
  - Multiple target languages

**Enable it:**
```bash
gcloud services enable translate.googleapis.com
```

**Or via Console:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to **APIs & Services** > **Library**
3. Search for "Cloud Translation API"
4. Click **Enable**

---

## Setup Steps

### 1. Create a Google Cloud Project
```bash
gcloud projects create your-project-id
gcloud config set project your-project-id
```

### 2. Enable Both APIs
```bash
# Enable Speech-to-Text API
gcloud services enable speech.googleapis.com

# Enable Translation API
gcloud services enable translate.googleapis.com
```

### 3. Create Service Account
```bash
# Create service account
gcloud iam service-accounts create code-connect-sa \
    --display-name="Code Connect Service Account"

# Grant necessary roles
gcloud projects add-iam-policy-binding your-project-id \
    --member="serviceAccount:code-connect-sa@your-project-id.iam.gserviceaccount.com" \
    --role="roles/speech.client"

gcloud projects add-iam-policy-binding your-project-id \
    --member="serviceAccount:code-connect-sa@your-project-id.iam.gserviceaccount.com" \
    --role="roles/cloudtranslate.user"
```

### 4. Create and Download Key
```bash
# Create key file
gcloud iam service-accounts keys create service-account-key.json \
    --iam-account=code-connect-sa@your-project-id.iam.gserviceaccount.com
```

### 5. Set Environment Variable
Add to your `.env.local`:
```env
GOOGLE_APPLICATION_CREDENTIALS=./service-account-key.json
GOOGLE_CLOUD_PROJECT_ID=your-project-id
```

---

## Pricing (Free Tier)

### Speech-to-Text API
- **Free Tier:** 60 minutes per month
- **Pricing:** $0.006 per 15 seconds after free tier
- **Streaming:** Same pricing as standard recognition

### Translation API
- **Free Tier:** 500,000 characters per month
- **Pricing:** $20 per million characters after free tier

**Note:** Both APIs have generous free tiers suitable for development and testing.

---

## Alternative: Mock Mode

The application works in **mock mode** without Google Cloud credentials:
- STT shows placeholder transcriptions
- Translation shows `[language] text` format
- All other features work normally

This allows development and testing without setting up Google Cloud initially.

---

## Required IAM Roles

For the service account, you need:

1. **Speech-to-Text:**
   - `roles/speech.client` (or `roles/speech.admin` for full access)

2. **Translation:**
   - `roles/cloudtranslate.user` (or `roles/cloudtranslate.admin` for full access)

---

## Verification

To verify APIs are enabled:
```bash
gcloud services list --enabled
```

You should see:
- `speech.googleapis.com`
- `translate.googleapis.com`

---

## Troubleshooting

### API Not Enabled Error
```
Error: API speech.googleapis.com has not been used in project
```
**Solution:** Enable the API as shown above

### Authentication Error
```
Error: Could not load the default credentials
```
**Solution:** 
- Check `GOOGLE_APPLICATION_CREDENTIALS` path
- Verify service account key file exists
- Ensure key file has correct permissions

### Quota Exceeded
```
Error: Quota exceeded for quota metric
```
**Solution:**
- Check usage in Google Cloud Console
- Upgrade billing account if needed
- Wait for quota reset (monthly for free tier)

---

## Additional Resources

- [Speech-to-Text Documentation](https://cloud.google.com/speech-to-text/docs)
- [Translation API Documentation](https://cloud.google.com/translate/docs)
- [Google Cloud Console](https://console.cloud.google.com/)
- [Service Account Guide](https://cloud.google.com/iam/docs/service-accounts)

