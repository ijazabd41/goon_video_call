# How to Start the Signaling Server

## ⚠️ Error: "Connection timeout: Signaling server not responding"

This means the signaling server is **NOT running**. You need to start it!

---

## ✅ Solution: Start the Signaling Server

### Option 1: Using npm script (Recommended)

**Open a NEW terminal window** (keep it separate from your Next.js server):

```bash
cd D:\CODE_CONNECT
npm run signaling
```

**You should see:**
```
Signaling server running on port 3001
```

**Keep this terminal open!** Don't close it.

---

### Option 2: Using Node directly

```bash
cd D:\CODE_CONNECT
node server/signalingServer.js
```

---

### Option 3: Start Both Servers Together

**In ONE terminal:**

```bash
cd D:\CODE_CONNECT
npm run dev:all
```

This starts both the signaling server AND Next.js together.

---

## 🔍 Verify Server is Running

### Check 1: Look at Terminal Output

You should see:
```
Signaling server running on port 3001
```

### Check 2: Test in Browser

Open: `http://localhost:3001`

You might see "Cannot GET /" - **that's OK!** It means the server is running.

### Check 3: Check Port

**Windows PowerShell:**
```powershell
netstat -ano | findstr :3001
```

You should see a process listening on port 3001.

---

## 📋 Complete Setup (Two Terminals)

### Terminal 1: Signaling Server
```bash
cd D:\CODE_CONNECT
npm run signaling
```

**Expected output:**
```
Signaling server running on port 3001
```

### Terminal 2: Next.js App
```bash
cd D:\CODE_CONNECT
npm run dev
```

**Expected output:**
```
- ready started server on 0.0.0.0:3000
- Local:        http://localhost:3000
```

### Browser
- Open: `http://localhost:3000`
- Should now connect successfully!

---

## 🐛 Troubleshooting

### Problem: "Cannot find module"

**Error:**
```
Error: Cannot find module 'socket.io'
```

**Fix:**
```bash
npm install
```

---

### Problem: "Port 3001 already in use"

**Error:**
```
Error: listen EADDRINUSE: address already in use :::3001
```

**Fix Option 1: Kill the process**

**Windows PowerShell:**
```powershell
# Find the process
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

Then restart both servers.

---

### Problem: Server starts but connection still fails

**Check:**

1. **Verify .env.local has:**
   ```env
   NEXT_PUBLIC_SIGNALING_URL=http://localhost:3001
   SIGNALING_PORT=3001
   ```

2. **Restart Next.js server** after changing .env.local

3. **Check browser console** (F12) for specific errors

4. **Try hard refresh:** Ctrl+Shift+R

---

### Problem: "npm run signaling" command not found

**Check package.json has the script:**

```json
"scripts": {
  "signaling": "node server/signalingServer.js"
}
```

If missing, add it, then:
```bash
npm install
```

---

## ✅ Success Indicators

**When working correctly:**

**Terminal 1 (Signaling):**
```
Signaling server running on port 3001
Client connected: abc123xyz
User user_xyz joined room room_abc
```

**Terminal 2 (Next.js):**
```
- ready started server on 0.0.0.0:3000
```

**Browser Console (F12):**
```
✅ Connected to signaling server
```

**Browser UI:**
- No error messages
- Video feeds appear
- Connection status shows green

---

## 💡 Quick Reference

```bash
# Start signaling server
npm run signaling

# Start Next.js (in another terminal)
npm run dev

# Or start both together
npm run dev:all
```

---

## 🎯 Most Common Issue

**99% of the time, the issue is:**

❌ **Signaling server is not running**

✅ **Solution:** Run `npm run signaling` in a separate terminal

**Remember:** You need BOTH servers running:
1. Signaling server (port 3001)
2. Next.js server (port 3000)

