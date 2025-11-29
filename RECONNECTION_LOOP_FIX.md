# Reconnection Loop Fix

## ✅ Problem Identified

**Issue**: The same user was connecting repeatedly, causing a cleanup loop:
- User connects → Server cleans up old socket → User reconnects → Loop continues

**Root Cause**: 
- `useEffect` had `localStream` in dependency array
- Every time `localStream` changed, the effect re-ran
- This created new WebRTC and signaling connections
- Server saw new connections and cleaned up old ones
- This triggered reconnections, creating an infinite loop

---

## 🔧 Fixes Applied

### 1. **Prevent Multiple Initializations**
- Added `isInitializedRef` to track if connection is already initialized
- Skip initialization if already done
- Reset flag on cleanup

```typescript
const isInitializedRef = useRef(false);

useEffect(() => {
  if (isInitializedRef.current) {
    console.log('⚠️ Already initialized, skipping...');
    return;
  }
  isInitializedRef.current = true;
  // ... initialization code
}, [roomId]);
```

### 2. **Fixed Dependency Array**
**Before:**
```typescript
}, [roomId, targetLanguage, setupDataChannel, localStream]);
```

**After:**
```typescript
}, [roomId]); // Only depend on roomId
```

**Why:**
- `localStream` is set inside the effect, shouldn't be a dependency
- `targetLanguage` changes shouldn't reinitialize connection
- `setupDataChannel` is a stable callback, doesn't need to be dependency

### 3. **Server-Side Duplicate Prevention**
- Check if socket is already registered before processing join
- Ignore duplicate join events from same socket
- Better logging for debugging

```javascript
// Check if this socket is already in a room for this user
const existingSockets = userToSockets.get(userId);
if (existingSockets && existingSockets.has(socket.id)) {
  console.log(`⚠️ Socket already registered, ignoring duplicate join`);
  return;
}
```

### 4. **Better Cleanup**
- Properly null out refs on cleanup
- Clear reconnection timeouts
- Reset initialization flag
- Don't access `localStream` in cleanup (causes dependency issues)

---

## 📊 Connection Flow (Fixed)

### Before (Broken):
1. Component mounts → useEffect runs
2. Get user media → Set localStream
3. **localStream changes → useEffect re-runs** ❌
4. Create new connection → Server sees new socket
5. Server cleans up old socket → Client reconnects
6. Loop continues...

### After (Fixed):
1. Component mounts → useEffect runs
2. Check if already initialized → Skip if yes ✅
3. Get user media → Set localStream (doesn't trigger re-run)
4. Connect to signaling → Single connection ✅
5. Server sees one socket per user ✅
6. No reconnection loop ✅

---

## 🎯 Key Changes

### Client-Side (`app/call/CallUI.tsx`):
1. ✅ Added `isInitializedRef` to prevent multiple initializations
2. ✅ Removed `localStream` from dependency array
3. ✅ Removed `targetLanguage` from dependency array
4. ✅ Removed `setupDataChannel` from dependency array
5. ✅ Only depend on `roomId` (which should trigger re-initialization)
6. ✅ Better cleanup with proper ref nulling

### Server-Side (`server/signalingServer.js`):
1. ✅ Check for duplicate socket registrations
2. ✅ Ignore duplicate join events
3. ✅ Better logging for debugging

---

## 🐛 What Was Happening

1. **User loads page** → useEffect runs
2. **Gets user media** → `setLocalStream(stream)` called
3. **localStream changes** → useEffect dependency triggers
4. **useEffect re-runs** → Creates new WebRTC + Signaling
5. **New socket connects** → Server sees new connection
6. **Server cleans up old socket** → Old socket disconnects
7. **Client detects disconnect** → Attempts reconnection
8. **Loop continues...** ❌

---

## ✅ What Happens Now

1. **User loads page** → useEffect runs
2. **Checks isInitializedRef** → If true, skip ✅
3. **Gets user media** → `setLocalStream(stream)` called
4. **localStream changes** → useEffect doesn't re-run ✅
5. **Single connection maintained** → No cleanup loop ✅
6. **Stable connection** → Works as expected ✅

---

## 🧪 Testing

### Test Scenarios:
1. **Single user joins room**
   - ✅ Should connect once
   - ✅ No reconnection loop
   - ✅ Server shows one socket

2. **User refreshes page**
   - ✅ Old connection cleaned up
   - ✅ New connection established
   - ✅ No duplicate connections

3. **Two users in same room**
   - ✅ Each user has one connection
   - ✅ Video call establishes
   - ✅ No reconnection loops

---

## 📝 Notes

- **targetLanguage changes**: Handled separately, doesn't reinitialize connection
- **localStream changes**: Handled internally, doesn't trigger re-initialization
- **setupDataChannel**: Stable callback, doesn't need to be dependency
- **roomId changes**: Should trigger re-initialization (new room = new connection)

---

## 🚀 Result

- ✅ **No more reconnection loops**
- ✅ **Single connection per user**
- ✅ **Stable video calls**
- ✅ **Better performance**
- ✅ **Cleaner code**

The reconnection loop issue should now be completely resolved! 🎉

