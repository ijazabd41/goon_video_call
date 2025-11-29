'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { Button } from './Button';

interface InviteDialogProps {
  roomId: string;
  onClose: () => void;
}

export const InviteDialog: React.FC<InviteDialogProps> = ({ roomId, onClose }) => {
  const { data: session } = useSession();
  const [email, setEmail] = useState('');
  const [accountId, setAccountId] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInvite = async () => {
    if (!email && !accountId) {
      setError('Please enter an email or account ID');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toEmail: email || undefined,
          toAccountId: accountId || undefined,
          roomId,
        }),
      });

      const data = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        setSuccess(true);
        setTimeout(() => {
          onClose();
        }, 2000);
      }
    } catch (err) {
      setError('Failed to send invitation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-gray-900 rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-white">Invite to Call</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white"
          >
            ✕
          </button>
        </div>

        {success ? (
          <div className="text-center py-4">
            <p className="text-green-500 mb-4">Invitation sent successfully!</p>
            <Button onClick={onClose} variant="secondary">
              Close
            </Button>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setAccountId(''); // Clear account ID when email is entered
                  }}
                  placeholder="user@example.com"
                  className="w-full bg-gray-800 text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF6B35]"
                />
              </div>

              <div className="text-center text-gray-400">OR</div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Account ID
                </label>
                <input
                  type="text"
                  value={accountId}
                  onChange={(e) => {
                    setAccountId(e.target.value);
                    setEmail(''); // Clear email when account ID is entered
                  }}
                  placeholder="user_account_id"
                  className="w-full bg-gray-800 text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF6B35]"
                />
              </div>

              {error && (
                <div className="text-red-500 text-sm">{error}</div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <Button
                onClick={handleInvite}
                variant="primary"
                isLoading={loading}
                className="flex-1"
              >
                Send Invitation
              </Button>
              <Button onClick={onClose} variant="secondary">
                Cancel
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

