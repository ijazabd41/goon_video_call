# Quick Setup Guide

## For GOOGLE_APPLICATION_CREDENTIALS

### Option 1: You Already Have a Service Account JSON File

If you already downloaded a service account JSON file:

1. **Place it in your project folder** (e.g., `D:\CODE_CONNECT\service-account-key.json`)

2. **Update `.env.local`:**
   ```env
   GOOGLE_APPLICATION_CREDENTIALS=./service-account-key.json
   ```

3. **Done!** Restart your server.

---

### Option 2: You Need to Create One (5 minutes)

#### Step 1: Create Service Account
1. Go to: https://console.cloud.google.com/iam-admin/serviceaccounts
2. Click **+ CREATE SERVICE ACCOUNT**
3. Name: `code-connect-sa`
4. Click **CREATE AND CONTINUE**

#### Step 2: Add Permissions
1. Add role: **Cloud Speech-to-Text API User**
2. (Optional) Add role: **Cloud Translation API User**
3. Click **CONTINUE** > **DONE**

#### Step 3: Download Key
1. Click on your new service account
2. Go to **KEYS** tab
3. Click **ADD KEY** > **Create new key**
4. Choose **JSON**
5. Click **CREATE** (file downloads)

#### Step 4: Setup in Project
1. **Move the downloaded file** to: `D:\CODE_CONNECT\service-account-key.json`

2. **Update `.env.local`:**
   ```env
   GOOGLE_APPLICATION_CREDENTIALS=./service-account-key.json
   GOOGLE_CLOUD_PROJECT_ID=your-project-id-here
   GOOGLE_CLOUD_API_KEY=AIzaSyAI2Vx2ujOde-6B8udZdHl-AD4xkserang
   ```

3. **Restart server:**
   ```bash
   npm run dev
   ```

---

## Your Complete .env.local Should Look Like:

```env
# Service Account (for Speech-to-Text)
GOOGLE_APPLICATION_CREDENTIALS=./service-account-key.json
GOOGLE_CLOUD_PROJECT_ID=your-project-id

# API Key (for Translation)
GOOGLE_CLOUD_API_KEY=AIzaSyAI2Vx2ujOde-6B8udZdHl-AD4xkserang

# Server Settings
STUN_SERVER=stun:stun.l.google.com:19302
NEXT_PUBLIC_SIGNALING_URL=http://localhost:3001
NEXT_PUBLIC_STUN_SERVER=stun:stun.l.google.com:19302
PORT=3000
SIGNALING_PORT=3001
```

---

## What Each Does:

- **GOOGLE_APPLICATION_CREDENTIALS**: Points to JSON file → Enables **Speech-to-Text**
- **GOOGLE_CLOUD_API_KEY**: Your API key → Enables **Translation**
- **GOOGLE_CLOUD_PROJECT_ID**: Your project ID (found in Google Cloud Console)

---

## Troubleshooting

**"Could not load credentials"**
- Check file path is correct
- Use `./service-account-key.json` for same folder
- Use full path: `C:/path/to/file.json` on Windows

**"Permission denied"**
- Make sure you enabled the APIs in Google Cloud Console
- Check service account has the right roles

**File not found**
- Make sure the JSON file is in the project folder
- Check the filename matches exactly

---

## Need Help?

See `SERVICE_ACCOUNT_SETUP.md` for detailed instructions with screenshots and troubleshooting.

