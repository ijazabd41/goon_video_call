# WebSocket Error Fix Guide

## Error: "websocket error" or "Connection timeout"

This error means the browser can't connect to the signaling server.

---

## ✅ Quick Fix Steps

### Step 1: Check if Signaling Server is Running

**Open a terminal and check:**

```bash
# You should see this running:
npm run signaling
```

**Expected output:**
```
Signaling server running on port 3001
```

**If you don't see this:**
- The server isn't running!
- Start it: `npm run signaling`
- Keep the terminal open

---

### Step 2: Verify Port 3001 is Available

**Check if something else is using port 3001:**

**Windows (PowerShell):**
```powershell
netstat -ano | findstr :3001
```

**If you see output:**
- Check if it's your signaling server
- If it's something else, kill it or change the port

**Change port in `.env.local`:**
```env
SIGNALING_PORT=3002
NEXT_PUBLIC_SIGNALING_URL=http://localhost:3002
```

Then restart both servers.

---

### Step 3: Check Your .env.local File

**Make sure you have:**

```env
NEXT_PUBLIC_SIGNALING_URL=http://localhost:3001
SIGNALING_PORT=3001
```

**Important:** 
- `NEXT_PUBLIC_*` variables are accessible in the browser
- Regular variables are only server-side
- The URL must match the port where the server runs

---

### Step 4: Restart Everything

1. **Stop both servers** (Ctrl+C in both terminals)

2. **Start signaling server first:**
   ```bash
   npm run signaling
   ```
   Wait until you see: `Signaling server running on port 3001`

3. **Then start Next.js (in a new terminal):**
   ```bash
   npm run dev
   ```

4. **Refresh your browser** (hard refresh: Ctrl+Shift+R or Cmd+Shift+R)

---

### Step 5: Check Browser Console

**Open browser DevTools (F12) and check Console tab:**

**Good signs:**
- ✅ "Connected to signaling server"
- ✅ No red errors

**Bad signs:**
- ❌ "Connection timeout"
- ❌ "ERR_CONNECTION_REFUSED"
- ❌ "WebSocket connection failed"

---

## 🔍 Detailed Troubleshooting

### Problem: "Connection refused"

**Cause:** Signaling server not running

**Fix:**
```bash
# Terminal 1
npm run signaling

# Terminal 2 (new terminal)
npm run dev
```

---

### Problem: "CORS error"

**Cause:** Server CORS settings blocking the connection

**Fix:** The server already has CORS enabled, but verify:

1. Check `server/signalingServer.js` has:
   ```javascript
   cors: {
     origin: process.env.NEXT_PUBLIC_URL || 'http://localhost:3000',
     methods: ['GET', 'POST'],
   }
   ```

2. Make sure `.env.local` has:
   ```env
   NEXT_PUBLIC_URL=http://localhost:3000
   ```

---

### Problem: "Port already in use"

**Cause:** Another process is using port 3001

**Fix Option 1: Kill the process**

**Windows:**
```powershell
# Find process using port 3001
netstat -ano | findstr :3001

# Kill it (replace PID with the number from above)
taskkill /PID <PID> /F
```

**Fix Option 2: Use different port**

Update `.env.local`:
```env
SIGNALING_PORT=3002
NEXT_PUBLIC_SIGNALING_URL=http://localhost:3002
```

Restart both servers.

---

### Problem: Firewall blocking connection

**Windows:**
1. Open Windows Defender Firewall
2. Allow Node.js through firewall
3. Or temporarily disable firewall to test

---

### Problem: Server starts but connection still fails

**Check server logs:**

You should see in the signaling server terminal:
```
Signaling server running on port 3001
Client connected: <socket-id>
```

**If you don't see "Client connected":**
- The client isn't reaching the server
- Check the URL in browser console
- Verify `NEXT_PUBLIC_SIGNALING_URL` is correct

---

## ✅ Verification Checklist

- [ ] Signaling server is running (`npm run signaling`)
- [ ] You see "Signaling server running on port 3001"
- [ ] Next.js server is running (`npm run dev`)
- [ ] `.env.local` has `NEXT_PUBLIC_SIGNALING_URL=http://localhost:3001`
- [ ] Port 3001 is not blocked by firewall
- [ ] Browser console shows "Connected to signaling server"
- [ ] No CORS errors in browser console

---

## 🚀 Quick Test

**Run this command to test if the server is accessible:**

```bash
# Test if server is running
curl http://localhost:3001
```

**Or open in browser:**
```
http://localhost:3001
```

**Expected:** Should connect (may show "Cannot GET /" which is fine - it means server is running)

---

## 💡 Alternative: Use dev:all Script

**Instead of two terminals, use one:**

```bash
npm run dev:all
```

This starts both servers together. Make sure `concurrently` is installed:
```bash
npm install --save-dev concurrently
```

---

## Still Not Working?

1. **Check all terminal outputs** for error messages
2. **Check browser console** (F12) for specific errors
3. **Try a different browser** (Chrome, Edge, Firefox)
4. **Restart your computer** (sometimes helps with port issues)
5. **Check Windows Firewall** settings

---

## Common Mistakes

❌ **Starting Next.js before signaling server**
- Always start signaling server first

❌ **Wrong URL in .env.local**
- Must be `http://localhost:3001` (not `https://` or different port)

❌ **Forgot to restart after changing .env.local**
- Always restart Next.js after changing environment variables

❌ **Using `localhost` vs `127.0.0.1`**
- Both should work, but stick with `localhost` for consistency

---

## Success Indicators

When everything works, you should see:

**Terminal 1 (Signaling):**
```
Signaling server running on port 3001
Client connected: abc123
User user_xyz joined room room_abc
```

**Terminal 2 (Next.js):**
```
- ready started server on 0.0.0.0:3000
- Local:        http://localhost:3000
```

**Browser Console:**
```
Connected to signaling server
```

**Browser UI:**
- Video feeds appear
- Connection status shows green dot
- No error messages

