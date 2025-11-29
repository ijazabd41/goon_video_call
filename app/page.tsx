'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useSession, signIn, signOut } from 'next-auth/react';
import { Button } from '@/components/Button';
import { InviteDialog } from '@/components/InviteDialog';

export default function HomePage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [roomId, setRoomId] = useState('');
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [currentRoomId, setCurrentRoomId] = useState('');

  const handleJoinRoom = () => {
    if (status === 'unauthenticated') {
      // Redirect to sign in if not authenticated
      router.push('/auth/signin');
      return;
    }

    if (roomId.trim()) {
      router.push(`/call?room=${roomId.trim()}`);
    } else {
      // Generate random room ID
      const newRoomId = `room_${Math.random().toString(36).substr(2, 9)}`;
      router.push(`/call?room=${newRoomId}`);
    }
  };

  const handleCreateRoom = () => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
      return;
    }

    const newRoomId = `room_${Math.random().toString(36).substr(2, 9)}`;
    setCurrentRoomId(newRoomId);
    router.push(`/call?room=${newRoomId}`);
  };

  const handleInvite = () => {
    if (roomId.trim()) {
      setCurrentRoomId(roomId.trim());
    } else {
      const newRoomId = `room_${Math.random().toString(36).substr(2, 9)}`;
      setCurrentRoomId(newRoomId);
    }
    setShowInviteDialog(true);
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-8">
      <div className="max-w-4xl w-full">
        {/* Title Section */}
        <div className="mb-16">
          <h1 className="text-6xl md:text-8xl font-bold text-[#FF6B35] mb-4 leading-tight">
            Two-Person
            <br />
            Video Call
          </h1>
        </div>

        {/* Features Section */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          <div className="border-t border-white/20 pt-6">
            <h2 className="text-xl font-bold text-white mb-2">
              MINIMAL INTERFACE DESIGN
            </h2>
            <p className="text-gray-400">Seamless joining for participants</p>
          </div>

          <div className="border-t border-white/20 pt-6">
            <h2 className="text-xl font-bold text-white mb-2">
              RELIABLE COMMUNICATION
            </h2>
            <p className="text-gray-400">High-quality audio and video experience</p>
          </div>

          <div className="border-t border-white/20 pt-6">
            <h2 className="text-xl font-bold text-white mb-2">
              WEBRTC IMPLEMENTATION
            </h2>
            <p className="text-gray-400">Build using modern web technologies</p>
          </div>
        </div>

        {/* Milestone 2 Section */}
        <div className="mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-[#FF6B35] mb-8">
            Project Milestone 2: Real-Time AI Captions
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <div className="text-2xl font-bold text-white mb-2">01</div>
              <h3 className="text-xl font-bold text-white mb-2 uppercase">
                SPEECH-TO-TEXT CAPTIONS
              </h3>
              <p className="text-gray-400">Captions appear under each video feed</p>
            </div>
            <div>
              <div className="text-2xl font-bold text-white mb-2">02</div>
              <h3 className="text-xl font-bold text-white mb-2 uppercase">
                LIVE SPEECH CORRESPONDENCE
              </h3>
              <p className="text-gray-400">Captions match participants' spoken words</p>
            </div>
          </div>
        </div>

        {/* Milestone 3 Section */}
        <div className="mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-[#FF6B35] mb-8">
            Project Milestone 3: Real-Time Translation
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <div className="text-2xl font-bold text-white mb-2">01</div>
              <h3 className="text-xl font-bold text-white mb-2 uppercase">
                CAPTION TRANSLATION FEATURE
              </h3>
              <p className="text-gray-400">Translates captions into chosen language</p>
            </div>
            <div>
              <div className="text-2xl font-bold text-white mb-2">02</div>
              <h3 className="text-xl font-bold text-white mb-2 uppercase">
                SMOOTH TEXT DISPLAY
              </h3>
              <p className="text-gray-400">Shows translated text beneath originals</p>
            </div>
          </div>
        </div>

        {/* Auth Section */}
        <div className="border-t border-white/20 pt-8 mb-8">
          {status === 'loading' ? (
            <div className="text-center text-gray-400">Loading...</div>
          ) : session ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {session.user?.image && (
                  <img
                    src={session.user.image}
                    alt={session.user.name || 'User'}
                    className="w-10 h-10 rounded-full"
                  />
                )}
                <div>
                  <p className="text-white font-medium">{session.user?.name}</p>
                  <p className="text-gray-400 text-sm">{session.user?.email}</p>
                </div>
              </div>
              <Button onClick={() => signOut()} variant="ghost" size="sm">
                Sign Out
              </Button>
            </div>
          ) : (
            <div className="text-center">
              <p className="text-gray-400 mb-4">Sign in to create rooms and invite others</p>
              <Button onClick={() => router.push('/auth/signin')} variant="primary">
                Sign In
              </Button>
            </div>
          )}
        </div>

        {/* Join Room Section */}
        <div className="border-t border-white/20 pt-8">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <input
                type="text"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                placeholder="Enter room ID (or leave empty for new room)"
                className="flex-1 bg-gray-900 text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF6B35]"
              />
              <Button onClick={handleJoinRoom} size="lg">
                Join Call
              </Button>
            </div>
            {session && (
              <div className="flex gap-3">
                <Button onClick={handleCreateRoom} variant="secondary" className="flex-1">
                  Create New Room
                </Button>
                <Button onClick={handleInvite} variant="secondary" className="flex-1">
                  Invite Someone
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Invite Dialog */}
        {showInviteDialog && (
          <InviteDialog
            roomId={currentRoomId}
            onClose={() => setShowInviteDialog(false)}
          />
        )}
      </div>
    </div>
  );
}

