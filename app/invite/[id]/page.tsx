'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/Button';

export default function InvitePage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [invitation, setInvitation] = useState<{
    fromEmail: string;
    roomId: string;
  } | null>(null);

  const invitationId = params.id as string;

  useEffect(() => {
    if (status === 'loading') return;

    // If not authenticated, redirect to sign in
    if (status === 'unauthenticated') {
      router.push(`/auth/signin?callbackUrl=/invite/${invitationId}`);
      return;
    }

    // Fetch invitation details
    fetch(`/api/invite?id=${invitationId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else {
          setInvitation(data);
        }
        setLoading(false);
      })
      .catch((err) => {
        setError('Failed to load invitation');
        setLoading(false);
      });
  }, [status, invitationId, router]);

  const handleAccept = async () => {
    try {
      const response = await fetch('/api/invite', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invitationId }),
      });

      const data = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        // Redirect to call
        router.push(`/call?room=${data.roomId}`);
      }
    } catch (err) {
      setError('Failed to accept invitation');
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FF6B35] mx-auto mb-4"></div>
          <p>Loading invitation...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-8">
        <div className="max-w-md w-full text-center">
          <h1 className="text-2xl font-bold text-red-500 mb-4">Error</h1>
          <p className="text-gray-400 mb-6">{error}</p>
          <Button onClick={() => router.push('/')} variant="secondary">
            Go Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-8">
      <div className="max-w-md w-full">
        <div className="bg-gray-900 rounded-lg p-8 text-center">
          <h1 className="text-3xl font-bold text-[#FF6B35] mb-4">
            You've been invited!
          </h1>
          {invitation && (
            <>
              <p className="text-gray-400 mb-2">
                <span className="text-white font-semibold">{invitation.fromEmail}</span> has
                invited you to join a video call
              </p>
              <div className="mt-8">
                <Button onClick={handleAccept} variant="primary" size="lg" className="w-full">
                  Accept & Join Call
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

