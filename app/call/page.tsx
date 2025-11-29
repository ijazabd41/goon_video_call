'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CallUI } from './CallUI';

export default function CallPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [roomId, setRoomId] = useState<string | null>(null);

  useEffect(() => {
    const room = searchParams.get('room');
    if (room) {
      setRoomId(room);
    } else {
      // Generate a room ID if not provided
      const newRoomId = `room_${Math.random().toString(36).substr(2, 9)}`;
      router.replace(`/call?room=${newRoomId}`);
    }
  }, [searchParams, router]);

  if (!roomId) {
    return (
      <div className="flex items-center justify-center h-screen bg-black text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FF6B35] mx-auto mb-4"></div>
          <p>Loading call...</p>
        </div>
      </div>
    );
  }

  return <CallUI roomId={roomId} />;
}

