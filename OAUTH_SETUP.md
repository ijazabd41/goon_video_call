# OAuth Authentication & Invitation System Setup

## ✅ What's Been Added

1. **OAuth Authentication** - Sign in with Google or GitHub
2. **User Accounts** - User profiles with email and name
3. **Invitation System** - Invite users via email or account ID
4. **Protected Routes** - Calls require authentication
5. **Session Management** - Persistent user sessions

---

## 🔧 Setup Instructions

### Step 1: Install Dependencies

```bash
npm install
```

This will install:
- `next-auth` - Authentication library
- `nodemailer` - Email sending (for invitations)
- `uuid` - Unique invitation IDs

---

### Step 2: Set Up OAuth Providers

#### Option A: Google OAuth

1. **Go to Google Cloud Console:**
   - https://console.cloud.google.com/

2. **Create OAuth Credentials:**
   - Navigate to **APIs & Services** > **Credentials**
   - Click **+ CREATE CREDENTIALS** > **OAuth client ID**
   - Application type: **Web application**
   - Name: `Code Connect`
   - Authorized redirect URIs:
     - `http://localhost:3000/api/auth/callback/google`
     - `https://yourdomain.com/api/auth/callback/google` (for production)

3. **Copy Credentials:**
   - Copy the **Client ID** and **Client Secret**

#### Option B: GitHub OAuth

1. **Go to GitHub Settings:**
   - https://github.com/settings/developers

2. **Create OAuth App:**
   - Click **New OAuth App**
   - Application name: `Code Connect`
   - Homepage URL: `http://localhost:3000`
   - Authorization callback URL: `http://localhost:3000/api/auth/callback/github`

3. **Copy Credentials:**
   - Copy the **Client ID** and **Client Secret**

---

### Step 3: Update .env.local

Add these to your `.env.local` file:

```env
# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-random-secret-key-here

# Google OAuth (optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# GitHub OAuth (optional)
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret

# Email Configuration (for sending invitations)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Existing settings...
GOOGLE_CLOUD_API_KEY=your-api-key
NEXT_PUBLIC_SIGNALING_URL=http://localhost:3001
# ... etc
```

#### Generate NEXTAUTH_SECRET

Run this command to generate a secure secret:

```bash
openssl rand -base64 32
```

Or use an online generator: https://generate-secret.vercel.app/32

---

### Step 4: Email Setup (Optional but Recommended)

#### For Gmail:

1. **Enable 2-Factor Authentication** on your Google account

2. **Create App Password:**
   - Go to: https://myaccount.google.com/apppasswords
   - Generate app password for "Mail"
   - Use this password in `SMTP_PASSWORD`

3. **Update .env.local:**
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=your-email@gmail.com
   SMTP_PASSWORD=your-16-char-app-password
   ```

#### For Other Email Providers:

- **Outlook:** `smtp-mail.outlook.com:587`
- **Yahoo:** `smtp.mail.yahoo.com:587`
- **Custom SMTP:** Use your provider's settings

**Note:** If SMTP is not configured, invitations will still work but won't send emails. The invitation link will be logged to console instead.

---

## 🚀 How to Use

### Signing In

1. **Go to home page**
2. **Click "Sign In"** button
3. **Choose provider** (Google or GitHub)
4. **Authorize the app**
5. **You're signed in!**

### Creating a Room

1. **Sign in first**
2. **Click "Create New Room"**
3. **You'll be taken to a new call room**

### Inviting Users

#### Method 1: Via Email

1. **In a call room**, click **"Invite"** button (top right)
2. **Enter email address** of the person you want to invite
3. **Click "Send Invitation"**
4. **They'll receive an email** with a link to join

#### Method 2: Via Account ID

1. **Click "Invite"** button
2. **Enter their account ID** (their user ID from the system)
3. **Click "Send Invitation"**
4. **They can accept** if they're signed in with that account

### Accepting Invitations

1. **Click the invitation link** in email (or use the invitation ID)
2. **Sign in** if not already signed in
3. **Click "Accept & Join Call"**
4. **You'll be taken to the call room**

---

## 📁 New Files Created

- `app/api/auth/[...nextauth]/route.ts` - OAuth authentication handler
- `app/api/invite/route.ts` - Invitation API (create, get, accept)
- `app/auth/signin/page.tsx` - Sign in page
- `app/invite/[id]/page.tsx` - Invitation acceptance page
- `components/InviteDialog.tsx` - Invitation dialog component
- `providers/SessionProvider.tsx` - Session context provider
- `lib/auth.ts` - Authentication utilities

---

## 🔒 Security Features

- ✅ **Secure session management** with NextAuth
- ✅ **OAuth 2.0** authentication (industry standard)
- ✅ **Invitation expiration** (7 days)
- ✅ **One-time use** invitations
- ✅ **Email verification** for email-based invitations
- ✅ **Account ID verification** for account-based invitations

---

## 🎨 UI Updates

### Home Page
- Shows user profile when signed in
- "Sign In" button when not authenticated
- "Create New Room" and "Invite Someone" buttons for authenticated users

### Call Page
- "Invite" button in controls bar (top right)
- Shows user information in video tiles

---

## 🐛 Troubleshooting

### "OAuth provider not configured"

**Solution:** Make sure you've added the OAuth credentials to `.env.local`:
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` (for Google)
- `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` (for GitHub)

### "NEXTAUTH_SECRET not set"

**Solution:** Add `NEXTAUTH_SECRET` to `.env.local` with a random 32-character string.

### "Email not sending"

**Solution:**
- Check SMTP settings in `.env.local`
- For Gmail, use App Password (not regular password)
- Check server logs for SMTP errors
- Invitations still work without email - link is logged to console

### "Invitation not found"

**Solution:**
- Invitations expire after 7 days
- Each invitation can only be used once
- Make sure you're using the correct invitation ID

---

## 📝 Notes

- **In-memory storage:** Invitations are stored in memory (will be lost on server restart)
- **For production:** Use a database (PostgreSQL, MongoDB, etc.) to persist invitations
- **Email is optional:** System works without email, but invitations won't be sent
- **Multiple providers:** You can enable both Google and GitHub, or just one

---

## 🚀 Next Steps (Optional)

1. **Add database** for persistent invitation storage
2. **Add user profiles** with avatars and preferences
3. **Add contacts list** for easy inviting
4. **Add invitation history** to see sent/received invitations
5. **Add notification system** for new invitations

---

## ✅ Testing Checklist

- [ ] Can sign in with Google/GitHub
- [ ] User profile shows on home page
- [ ] Can create a new room
- [ ] Can send invitation via email
- [ ] Can send invitation via account ID
- [ ] Can accept invitation and join call
- [ ] Invitation expires after 7 days
- [ ] Used invitations can't be reused

---

## 🎉 You're All Set!

Your video calling platform now has:
- ✅ User authentication
- ✅ User accounts
- ✅ Invitation system
- ✅ Protected routes

Start the servers and test it out!

```bash
npm run dev:all
```

Then visit `http://localhost:3000` and sign in!

