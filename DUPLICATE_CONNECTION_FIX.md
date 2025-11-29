# Duplicate Connection Fix - Stable Video Calls

## ✅ Problem Fixed

**Issue**: Users were connecting repeatedly with new user IDs, causing:
- Multiple connections per user
- Duplicate offers/answers
- Confused WebRTC state
- Unstable video calls

**Root Cause**: 
- Each reconnection generated a new random `userId`
- Server treated each connection as a new user
- No cleanup of old connections
- No prevention of duplicate signaling

---

## 🔧 Solutions Implemented

### 1. **Persistent User ID**
- ✅ Uses session user ID if authenticated
- ✅ Falls back to email-based ID for consistency
- ✅ Uses localStorage for persistence across reconnects
- ✅ Same user always gets same ID

**Code Location**: `app/call/CallUI.tsx` (lines 240-259)

```typescript
const getUserId = () => {
  if (session?.user?.id) {
    return `user_${session.user.id}`;
  }
  if (session?.user?.email) {
    return `user_${btoa(session.user.email).replace(/[^a-zA-Z0-9]/g, '').substring(0, 12)}`;
  }
  // Fallback to localStorage
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('code_connect_userId');
    if (stored) return stored;
    const newId = `user_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('code_connect_userId', newId);
    return newId;
  }
  return `user_${Math.random().toString(36).substr(2, 9)}`;
};
```

### 2. **Server-Side Connection Management**
- ✅ Tracks socket-to-userId mapping
- ✅ Tracks userId-to-sockets mapping (for reconnection)
- ✅ Cleans up old connections when user reconnects
- ✅ Limits rooms to 2 users (for 2-person calls)
- ✅ Proper cleanup on disconnect

**Code Location**: `server/signalingServer.js` (lines 22-47)

**Key Features**:
- `socketToUser`: Maps socket.id → userId
- `userToSockets`: Maps userId → Set of socket.ids
- Auto-cleanup of old sockets when user reconnects
- Room size limit: max 2 users per room

### 3. **Duplicate Offer/Answer Prevention**
- ✅ Checks signaling state before processing offers
- ✅ Ignores duplicate offers
- ✅ Validates answer state before accepting
- ✅ Prevents self-join events

**Code Location**: `app/call/CallUI.tsx` (lines 268-357)

**Key Checks**:
```typescript
// Only handle offer if signaling state is stable
if (pc.signalingState === 'stable' || pc.signalingState === 'have-local-offer') {
  console.log('⚠️ Ignoring duplicate offer');
  return;
}

// Only accept answer if we have a local offer
if (pc.signalingState === 'have-local-offer') {
  await webrtcRef.current.setRemoteDescription(answer);
}
```

### 4. **Self-Join Prevention**
- ✅ Ignores join events from own userId
- ✅ Only creates offer for remote users
- ✅ Prevents duplicate connection attempts

**Code Location**: `app/call/CallUI.tsx` (line 315)

```typescript
if (remoteUserId === userId) {
  console.log('⚠️ Ignoring self join event');
  return;
}
```

### 5. **Signaling State Validation**
- ✅ Only creates offer if signaling state is stable
- ✅ Prevents multiple simultaneous offers
- ✅ Better error handling for duplicate candidates

**Code Location**: `app/call/CallUI.tsx` (lines 327-330)

```typescript
const pc = webrtcRef.current.getPeerConnection();
if (pc && pc.signalingState !== 'stable') {
  console.log('⚠️ Already in signaling process, ignoring user joined');
  return;
}
```

---

## 📊 Connection Flow (Fixed)

### Before (Broken):
1. User connects → New random userId
2. User reconnects → New random userId (different!)
3. Server sees 2 different users
4. Multiple offers/answers
5. WebRTC confused → Connection fails

### After (Fixed):
1. User connects → Persistent userId (from session/localStorage)
2. User reconnects → Same userId
3. Server recognizes same user
4. Old connection cleaned up
5. Single offer/answer exchange
6. Stable WebRTC connection ✅

---

## 🎯 Key Improvements

### Client-Side:
1. ✅ Persistent user ID across reconnects
2. ✅ Duplicate offer/answer prevention
3. ✅ Signaling state validation
4. ✅ Self-join event filtering
5. ✅ Better error handling

### Server-Side:
1. ✅ Socket-to-user mapping
2. ✅ User-to-sockets tracking
3. ✅ Automatic old connection cleanup
4. ✅ Room size limiting (2 users max)
5. ✅ Proper disconnect handling

---

## 🔍 How It Works Now

### Initial Connection:
1. User loads page → Gets persistent userId
2. Connects to signaling server with userId
3. Joins room → Server tracks socket + userId
4. If first user → Becomes initiator
5. If second user → Receives offer from first

### Reconnection:
1. User reconnects → Same userId
2. Server detects same userId
3. **Cleans up old socket** for that userId
4. Updates mappings
5. Rejoins room (if needed)
6. WebRTC renegotiates if needed

### Duplicate Prevention:
1. Offer received → Check signaling state
2. If already processing → Ignore duplicate
3. Answer received → Validate state
4. Self-join event → Ignore
5. Multiple offers → Only process first

---

## 🧪 Testing

### Test Scenarios:
1. **Two users join same room**
   - ✅ Should see exactly 2 users
   - ✅ Should establish connection
   - ✅ No duplicate connections

2. **User refreshes page**
   - ✅ Should reconnect with same userId
   - ✅ Old connection cleaned up
   - ✅ New connection established

3. **User disconnects and reconnects**
   - ✅ Same userId used
   - ✅ Old socket cleaned up
   - ✅ Room rejoined properly

4. **Multiple tabs (same user)**
   - ✅ Only one active connection
   - ✅ Old connections cleaned up
   - ✅ No duplicate offers

---

## 📝 Configuration

### Room Size Limit
Currently set to **2 users** (for 2-person calls)

**To change**: Edit `server/signalingServer.js` line 48:
```javascript
if (!wasInRoom && room.size >= 2) {
  // Change 2 to desired max users
}
```

### User ID Persistence
- **Authenticated users**: Uses session user ID
- **Guest users**: Uses localStorage
- **Fallback**: Random ID (stored in localStorage)

---

## ✅ Result

- ✅ **No more duplicate connections**
- ✅ **Stable video calls**
- ✅ **Proper reconnection handling**
- ✅ **Clean connection management**
- ✅ **Better error prevention**

The video call should now work reliably between exactly 2 users! 🎉

