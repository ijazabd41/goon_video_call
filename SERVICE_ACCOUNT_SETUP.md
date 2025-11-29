# Service Account Setup Guide

## What is GOOGLE_APPLICATION_CREDENTIALS?

This environment variable points to a **service account JSON key file** that authenticates your application with Google Cloud services. This is needed for:

- ✅ **Speech-to-Text API** (required)
- ✅ **Translation API** (optional - you can use API key instead)

## Step-by-Step Setup

### Step 1: Create a Service Account

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project (or create a new one)
3. Navigate to **IAM & Admin** > **Service Accounts**
4. Click **+ CREATE SERVICE ACCOUNT**

### Step 2: Configure Service Account

1. **Service account name:** `code-connect-sa` (or any name you prefer)
2. **Service account ID:** Auto-generated (you can change it)
3. Click **CREATE AND CONTINUE**

### Step 3: Grant Roles

Add these roles to your service account:

1. **Cloud Speech-to-Text API User**
   - Role: `Cloud Speech-to-Text API User` or `roles/speech.client`

2. **Cloud Translation API User** (if you want to use service account for translation too)
   - Role: `Cloud Translation API User` or `roles/cloudtranslate.user`

Click **CONTINUE** then **DONE**

### Step 4: Create and Download Key

1. Find your service account in the list
2. Click on it to open details
3. Go to the **KEYS** tab
4. Click **ADD KEY** > **Create new key**
5. Select **JSON** format
6. Click **CREATE**

This will download a JSON file to your computer (e.g., `your-project-12345-abcdef.json`)

### Step 5: Place the JSON File in Your Project

**Option A: In project root (recommended for development)**

1. Copy the downloaded JSON file to your project root directory (`D:\CODE_CONNECT\`)
2. Rename it to something simple like `service-account-key.json`
3. Update `.env.local`:
   ```env
   GOOGLE_APPLICATION_CREDENTIALS=./service-account-key.json
   ```

**Option B: Outside project (recommended for production)**

1. Place the JSON file in a secure location (e.g., `C:\secure-keys\`)
2. Update `.env.local` with full path:
   ```env
   GOOGLE_APPLICATION_CREDENTIALS=C:\secure-keys\service-account-key.json
   ```

**Option C: Relative path**

If the file is in a subdirectory:
```env
GOOGLE_APPLICATION_CREDENTIALS=./keys/service-account-key.json
```

### Step 6: Update .env.local

Your `.env.local` should look like this:

```env
# Service Account JSON file path (for Speech-to-Text)
GOOGLE_APPLICATION_CREDENTIALS=./service-account-key.json

# Your Google Cloud Project ID
GOOGLE_CLOUD_PROJECT_ID=your-project-id

# API Key (for Translation - alternative to service account)
GOOGLE_CLOUD_API_KEY=AIzaSyAI2Vx2ujOde-6B8udZdHl-AD4xkserang

# Other settings
STUN_SERVER=stun:stun.l.google.com:19302
NEXT_PUBLIC_SIGNALING_URL=http://localhost:3001
NEXT_PUBLIC_STUN_SERVER=stun:stun.l.google.com:19302
PORT=3000
SIGNALING_PORT=3001
```

### Step 7: Add to .gitignore (IMPORTANT!)

Make sure your JSON key file is NOT committed to git:

1. Check that `.gitignore` includes:
   ```
   *.json
   !package.json
   !tsconfig.json
   service-account-key.json
   .env.local
   ```

2. Or add the specific filename:
   ```
   service-account-key.json
   ```

## Verify Setup

### Check the JSON File Structure

Your service account JSON should look like this:

```json
{
  "type": "service_account",
  "project_id": "your-project-id",
  "private_key_id": "...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "code-connect-sa@your-project-id.iam.gserviceaccount.com",
  "client_id": "...",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "..."
}
```

### Test the Setup

1. Restart your Next.js server:
   ```bash
   npm run dev
   ```

2. Check server logs - you should see:
   ```
   Google Speech client initialized
   ```

3. If you see errors, check:
   - File path is correct
   - File exists at that location
   - JSON file is valid
   - Service account has correct permissions

## Troubleshooting

### Error: "Could not load the default credentials"

**Causes:**
- File path is incorrect
- File doesn't exist
- Path uses wrong slashes (use `/` or `\\` on Windows)

**Solutions:**
- Use absolute path: `C:/path/to/key.json` or `C:\\path\\to\\key.json`
- Use relative path: `./service-account-key.json`
- Check file exists: `ls service-account-key.json` (or `dir` on Windows)

### Error: "Permission denied"

**Causes:**
- Service account doesn't have required roles
- APIs not enabled

**Solutions:**
1. Enable APIs:
   ```bash
   gcloud services enable speech.googleapis.com
   gcloud services enable translate.googleapis.com
   ```

2. Grant roles to service account:
   ```bash
   gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
     --member="serviceAccount:YOUR_SERVICE_ACCOUNT_EMAIL" \
     --role="roles/speech.client"
   ```

### Error: "Invalid JSON"

**Causes:**
- File is corrupted
- File is not a valid JSON

**Solutions:**
- Re-download the key from Google Cloud Console
- Verify JSON is valid using a JSON validator

## Security Best Practices

1. ✅ **Never commit** the JSON file to git
2. ✅ **Use environment variables** in production (not hardcoded paths)
3. ✅ **Restrict service account** to minimum required permissions
4. ✅ **Rotate keys** periodically
5. ✅ **Use different keys** for development and production

## Quick Reference

| What | Where |
|------|-------|
| Create Service Account | Google Cloud Console > IAM & Admin > Service Accounts |
| Download Key | Service Account > Keys tab > Add Key > JSON |
| Set Path | `.env.local` file: `GOOGLE_APPLICATION_CREDENTIALS=./path/to/key.json` |
| Verify | Check server logs for "Google Speech client initialized" |

## Alternative: Using API Key Only

If you only want to use the **Translation API** and don't need Speech-to-Text right now:

- You can skip the service account setup
- Just use `GOOGLE_CLOUD_API_KEY` in `.env.local`
- Speech-to-Text will run in mock mode

But for full functionality, you'll need the service account JSON file.

