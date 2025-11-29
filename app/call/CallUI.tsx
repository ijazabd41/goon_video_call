'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { WebRTCClient } from '@/lib/webrtc';
import { SignalingClient } from '@/lib/signaling';
import { STTClient } from '@/lib/sttClient';
import { TranslateClient } from '@/lib/translateClient';
import { VideoTile } from './VideoTile';
import { CaptionBox } from './CaptionBox';
import { ReactionLayer } from './ReactionLayer';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { InviteDialog } from '@/components/InviteDialog';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

interface CallUIProps {
  roomId: string;
}

interface CaptionData {
  original: string;
  translated?: string;
  participant: 'local' | 'remote';
}

interface EmojiReaction {
  id: string;
  emoji: string;
  x: number;
  y: number;
  timestamp: number;
}

export const CallUI: React.FC<CallUIProps> = ({ roomId }) => {
  const { data: session } = useSession();
  const router = useRouter();
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<
    'connected' | 'connecting' | 'disconnected'
  >('connecting');
  const [localCaption, setLocalCaption] = useState<CaptionData | null>(null);
  const [remoteCaption, setRemoteCaption] = useState<CaptionData | null>(null);
  const [targetLanguage, setTargetLanguage] = useState('en');
  const [reactions, setReactions] = useState<EmojiReaction[]>([]);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [isEndingCall, setIsEndingCall] = useState(false);

  const webrtcRef = useRef<WebRTCClient | null>(null);
  const signalingRef = useRef<SignalingClient | null>(null);
  const sttClientRef = useRef<STTClient | null>(null);
  const translateClientRef = useRef<TranslateClient | null>(null);
  const isInitiatorRef = useRef(false);
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 5;
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isInitializedRef = useRef(false);

  // Add emoji reaction
  const addReaction = useCallback(
    (emoji: string, x?: number, y?: number) => {
      const reaction: EmojiReaction = {
        id: `reaction_${Date.now()}_${Math.random()}`,
        emoji,
        x: x || Math.random() * 100,
        y: y || Math.random() * 100,
        timestamp: Date.now(),
      };

      setReactions((prev) => [...prev, reaction]);

      // Send via data channel
      if (webrtcRef.current) {
        webrtcRef.current.sendDataChannelMessage('reactions', {
          type: 'reaction',
          emoji,
          x: reaction.x,
          y: reaction.y,
        });
      }
    },
    []
  );

  // Attempt reconnection when connection fails
  const attemptReconnection = useCallback(() => {
    if (reconnectAttemptsRef.current >= maxReconnectAttempts) {
      console.error('Max reconnection attempts reached');
      return;
    }

    reconnectAttemptsRef.current++;
    console.log(`🔄 Attempting reconnection (${reconnectAttemptsRef.current}/${maxReconnectAttempts})...`);

    // Clear any existing timeout
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    // Wait with exponential backoff before reconnecting
    reconnectTimeoutRef.current = setTimeout(() => {
      if (webrtcRef.current && localStream && signalingRef.current) {
        try {
          const pc = webrtcRef.current.getPeerConnection();
          if (pc && (pc.connectionState === 'disconnected' || pc.connectionState === 'failed')) {
            // Create a new offer to renegotiate
            if (isInitiatorRef.current) {
              webrtcRef.current.createOffer().then((offer) => {
                if (signalingRef.current) {
                  signalingRef.current.sendOffer(offer);
                }
              }).catch((error) => {
                console.error('Error creating reconnection offer:', error);
              });
            }
          }
        } catch (error) {
          console.error('Reconnection error:', error);
        }
      }
    }, 2000 * reconnectAttemptsRef.current); // Exponential backoff
  }, [localStream]);

  // Setup data channel handlers
  const setupDataChannel = useCallback(
    (channel: RTCDataChannel) => {
      channel.onopen = () => {
        console.log(`✅ DataChannel ${channel.label} opened`);
      };
      
      channel.onclose = () => {
        console.log(`❌ DataChannel ${channel.label} closed`);
      };
      
      channel.onerror = (error) => {
        console.error(`❌ DataChannel ${channel.label} error:`, error);
      };
      
      channel.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'caption') {
            if (data.participant === 'remote') {
              setRemoteCaption({
                original: data.text,
                translated: data.translated,
                participant: 'remote',
              });
            }
          } else if (data.type === 'reaction') {
            addReaction(data.emoji, data.x, data.y);
          }
        } catch (error) {
          console.error('Error parsing data channel message:', error);
        }
      };
    },
    [addReaction]
  );

  // Initialize WebRTC - only run once per roomId
  useEffect(() => {
    // Prevent multiple initializations
    if (isInitializedRef.current) {
      console.log('⚠️ Already initialized, skipping...');
      return;
    }
    
    isInitializedRef.current = true;
    console.log('🚀 Initializing WebRTC for room:', roomId);
    
    const stunServers = [
      { urls: process.env.NEXT_PUBLIC_STUN_SERVER || 'stun:stun.l.google.com:19302' },
    ];

    const webrtc = new WebRTCClient({
      stunServers,
      onIceCandidate: (candidate) => {
        if (signalingRef.current) {
          signalingRef.current.sendIceCandidate(candidate.toJSON());
        }
      },
      onTrack: (event) => {
        console.log('📹 Received remote track:', event.track.kind, event.streams.length);
        if (event.streams && event.streams.length > 0) {
          const stream = event.streams[0];
          console.log('✅ Setting remote stream with tracks:', stream.getTracks().length);
          setRemoteStream(stream);
          setConnectionStatus('connected');
        } else if (event.track) {
          // Create a new stream from the track if no stream provided
          const stream = new MediaStream([event.track]);
          console.log('✅ Created new stream from track');
          setRemoteStream(stream);
          setConnectionStatus('connected');
        }
      },
      onConnectionStateChange: (state) => {
        console.log('Connection state changed:', state);
        if (state === 'connected') {
          setConnectionStatus('connected');
        } else if (state === 'connecting' || state === 'checking') {
          setConnectionStatus('connecting');
        } else if (state === 'disconnected' || state === 'failed') {
          setConnectionStatus('disconnected');
          // Attempt to reconnect
          attemptReconnection();
        } else {
          setConnectionStatus('connecting');
        }
      },
      onDataChannel: (channel) => {
        setupDataChannel(channel);
      },
    });

    webrtc.initialize();
    webrtcRef.current = webrtc;

    // Initialize STT client
    const sttClient = new STTClient(
      {
        apiUrl: typeof window !== 'undefined' ? window.location.origin : '',
        languageCode: 'en', // Default to English, API will use alternatives for multi-language
        sampleRate: 16000,
      },
      {
        onTranscript: async (text, isFinal) => {
          if (isFinal && text) {
            setLocalCaption({ original: text, participant: 'local' });
            // Translate if target language is not auto
            if (targetLanguage !== 'auto' && translateClientRef.current) {
              const translation = await translateClientRef.current.translate(
                text,
                targetLanguage
              );
              setLocalCaption({
                original: text,
                translated: translation.translatedText,
                participant: 'local',
              });
            }
          }
        },
      }
    );
    sttClientRef.current = sttClient;

    // Initialize Translate client
    const translateClient = new TranslateClient({
      apiUrl: typeof window !== 'undefined' ? window.location.origin : '',
    });
    translateClientRef.current = translateClient;

    // Generate or get persistent userId
    const getUserId = () => {
      if (session?.user?.id) {
        return `user_${session.user.id}`;
      }
      if (session?.user?.email) {
        // Use email hash for consistency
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

    const userId = getUserId();

    // Initialize Signaling
    const signaling = new SignalingClient(
      {
        url: process.env.NEXT_PUBLIC_SIGNALING_URL || 'http://localhost:3001',
        roomId,
      },
      {
        onOffer: async (offer, from) => {
          console.log('📥 Received offer from:', from);
          
          if (!webrtcRef.current || !localStream) {
            console.error('❌ Cannot handle offer: missing webrtc or localStream');
            return;
          }
          
          const pc = webrtcRef.current.getPeerConnection();
          if (!pc) {
            console.error('❌ PeerConnection not initialized');
            return;
          }
          
          // Check signaling state
          if (pc.signalingState === 'have-local-offer' || pc.signalingState === 'have-remote-offer') {
            console.log('⚠️ Ignoring duplicate offer, already in signaling state:', pc.signalingState);
            return;
          }
          
          try {
            // Ensure we're not the initiator
            isInitiatorRef.current = false;
            
            // Make sure we have tracks before answering
            const senders = pc.getSenders();
            console.log('📊 Current senders before answer:', senders.length);
            
            if (senders.length === 0) {
              console.log('➕ Adding local tracks for answer...');
              webrtcRef.current.addLocalTracks(localStream);
              await new Promise(resolve => setTimeout(resolve, 300));
            }
            
            console.log('📥 Setting remote description...');
            await webrtcRef.current.setRemoteDescription(offer);
            
            console.log('📤 Creating answer...');
            const answer = await webrtcRef.current.createAnswer();
            
            console.log('✅ Answer created, sending to:', from);
            signaling.sendAnswer(answer, from);
          } catch (error) {
            console.error('❌ Error handling offer:', error);
          }
        },
        onAnswer: async (answer, from) => {
          console.log('📥 Received answer from:', from);
          
          if (!webrtcRef.current) {
            console.error('❌ Cannot handle answer: webrtc not initialized');
            return;
          }
          
          const pc = webrtcRef.current.getPeerConnection();
          if (!pc) {
            console.error('❌ PeerConnection not initialized');
            return;
          }
          
          try {
            if (pc.signalingState === 'have-local-offer') {
              console.log('✅ Setting remote description (answer)...');
              await webrtcRef.current.setRemoteDescription(answer);
              console.log('✅ Answer processed successfully');
            } else {
              console.log('⚠️ Ignoring answer, wrong signaling state:', pc.signalingState);
            }
          } catch (error) {
            console.error('❌ Error setting remote description:', error);
          }
        },
        onIceCandidate: async (candidate, from) => {
          if (webrtcRef.current) {
            try {
              await webrtcRef.current.addIceCandidate(candidate);
            } catch (error) {
              // Ignore errors for duplicate candidates
              if (error instanceof Error && !error.message.includes('already')) {
                console.error('Error adding ICE candidate:', error);
              }
            }
          }
        },
        onUserJoined: async (remoteUserId) => {
          // Don't create offer if it's ourselves
          if (remoteUserId === userId) {
            console.log('⚠️ Ignoring self join event');
            return;
          }
          
          console.log('✅ Remote user joined:', remoteUserId);
          // Reset reconnection attempts when new user joins
          reconnectAttemptsRef.current = 0;
          
          // Only create offer if we're the initiator and have everything ready
          if (isInitiatorRef.current && webrtcRef.current && localStream) {
            const pc = webrtcRef.current.getPeerConnection();
            if (!pc) {
              console.error('❌ PeerConnection not initialized');
              return;
            }
            
            // Check if already in signaling process
            if (pc.signalingState !== 'stable') {
              console.log('⚠️ Already in signaling process, state:', pc.signalingState);
              return;
            }
            
            try {
              // Ensure tracks are added
              const senders = pc.getSenders();
              console.log('📊 Current senders:', senders.length);
              
              if (senders.length === 0) {
                console.log('➕ Adding local tracks...');
                webrtcRef.current.addLocalTracks(localStream);
                // Wait a bit for tracks to be added
                await new Promise(resolve => setTimeout(resolve, 500));
              }
              
              // Verify tracks are added
              const updatedSenders = pc.getSenders();
              console.log('📊 Senders after adding tracks:', updatedSenders.length);
              
              if (updatedSenders.length === 0) {
                console.error('❌ Failed to add tracks to peer connection');
                return;
              }
              
              console.log('📤 Creating offer...');
              const offer = await webrtcRef.current.createOffer();
              console.log('✅ Offer created, sending to:', remoteUserId);
              signaling.sendOffer(offer, remoteUserId);
            } catch (error) {
              console.error('❌ Error creating offer:', error);
            }
          } else {
            console.log('⏳ Waiting for initiator to create offer...');
            // We're not the initiator, wait for offer
            isInitiatorRef.current = false;
          }
        },
        onUserLeft: (leftUserId) => {
          console.log('👋 User left:', leftUserId);
          setConnectionStatus('disconnected');
          setRemoteStream(null);
        },
      },
      userId // Pass userId to SignalingClient
    );

    // Store signaling ref before async operations
    signalingRef.current = signaling;

    // Get user media first, then connect signaling
    webrtc
      .getUserMedia()
      .then((stream) => {
        console.log('✅ Got user media, tracks:', stream.getTracks().length);
        setLocalStream(stream);
        
        // Add tracks to peer connection
        webrtc.addLocalTracks(stream);
        
        // Create data channels before connecting
        webrtc.createDataChannel('captions');
        webrtc.createDataChannel('reactions');
        
        // Start STT streaming
        if (sttClientRef.current) {
          sttClientRef.current.startStreaming(stream);
        }

        // Now connect to signaling server
        signaling.connect().then(() => {
          console.log('✅ Connected to signaling, checking room state...');
          // Check if we're the first user (initiator) or second user
          // The server will tell us via onUserJoined if there's another user
          // For now, assume we're initiator until we get onUserJoined
          isInitiatorRef.current = true;
        }).catch((error) => {
          console.error('❌ Error connecting to signaling server:', error);
          setConnectionStatus('disconnected');
        });
      })
      .catch((error) => {
        console.error('❌ Error getting user media:', error);
        setConnectionStatus('disconnected');
        // Still try to connect signaling even if media fails
        signaling.connect().catch((err) => {
          console.error('❌ Error connecting to signaling server:', err);
        });
      });

    return () => {
      console.log('🧹 Cleaning up WebRTC connection...');
      isInitializedRef.current = false;
      
      // Clear reconnection timeout
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      
      if (webrtcRef.current) {
        webrtcRef.current.close();
        webrtcRef.current = null;
      }
      if (signalingRef.current) {
        signalingRef.current.disconnect();
        signalingRef.current = null;
      }
      if (sttClientRef.current) {
        sttClientRef.current.stopStreaming();
        sttClientRef.current = null;
      }
      // Note: localStream cleanup is handled by the stream itself
      // Don't access localStream here as it might cause dependency issues
    };
  }, [roomId]); // Only depend on roomId - other changes shouldn't reinitialize

  // Toggle mute
  const toggleMute = useCallback(() => {
    if (webrtcRef.current) {
      const newMuted = !webrtcRef.current.toggleAudio();
      setIsMuted(newMuted);
    }
  }, []);

  // Toggle video
  const toggleVideo = useCallback(() => {
    if (webrtcRef.current) {
      const newVideoOff = !webrtcRef.current.toggleVideo();
      setIsVideoOff(newVideoOff);
    }
  }, []);

  // Toggle screen sharing
  const toggleScreenShare = useCallback(async () => {
    if (!webrtcRef.current) return;

    if (isScreenSharing) {
      // Stop screen sharing
      if (localStream) {
        webrtcRef.current.removeLocalTracks();
        const stream = await webrtcRef.current.getUserMedia();
        setLocalStream(stream);
        webrtcRef.current.addLocalTracks(stream);
        setIsScreenSharing(false);
      }
    } else {
      // Start screen sharing
      try {
        const screenStream = await webrtcRef.current.getDisplayMedia();
        webrtcRef.current.removeLocalTracks();
        setLocalStream(screenStream);
        webrtcRef.current.addLocalTracks(screenStream);
        setIsScreenSharing(true);

        // Stop screen sharing when user clicks stop in browser UI
        screenStream.getVideoTracks()[0].onended = () => {
          toggleScreenShare();
        };
      } catch (error) {
        console.error('Error starting screen share:', error);
      }
    }
  }, [isScreenSharing, localStream]);

  // Handle emoji button click
  const handleEmojiClick = useCallback(
    (emoji: string) => {
      addReaction(emoji);
    },
    [addReaction]
  );

  // End call
  const handleEndCall = useCallback(() => {
    setIsEndingCall(true);
    
    // Cleanup WebRTC
    if (webrtcRef.current) {
      webrtcRef.current.close();
    }
    
    // Disconnect signaling
    if (signalingRef.current) {
      signalingRef.current.disconnect();
    }
    
    // Stop STT
    if (sttClientRef.current) {
      sttClientRef.current.stopStreaming();
    }
    
    // Stop all tracks
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
    }
    if (remoteStream) {
      remoteStream.getTracks().forEach((track) => track.stop());
    }
    
    // Navigate back to home
    setTimeout(() => {
      router.push('/');
    }, 500);
  }, [localStream, remoteStream, router]);

  return (
    <div className="relative w-full h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex flex-col overflow-hidden">
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 z-20 glass border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${
                connectionStatus === 'connected' ? 'bg-green-500 animate-pulse' :
                connectionStatus === 'connecting' ? 'bg-yellow-500 animate-pulse' :
                'bg-red-500'
              }`}></div>
              <span className="text-sm text-gray-300 capitalize">{connectionStatus}</span>
            </div>
            <div className="h-4 w-px bg-white/20"></div>
            <span className="text-sm text-gray-400">Room: {roomId}</span>
          </div>
          {session && (
            <button
              onClick={() => setShowInviteDialog(true)}
              className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-all flex items-center gap-2"
            >
              <Icon name="user-plus" size={16} />
              Invite
            </button>
          )}
        </div>
      </div>

      {/* Video Grid */}
      <div className="flex-1 grid grid-cols-2 gap-6 p-6 pt-20">
        {/* Local Video */}
        <div className="relative">
          <VideoTile
            stream={localStream}
            isLocal
            isMuted={isMuted}
            isVideoOff={isVideoOff}
            name="You"
            connectionStatus={connectionStatus}
          />
          <CaptionBox
            originalText={localCaption?.original || ''}
            translatedText={localCaption?.translated}
            isActive={!!localCaption}
            participantName="You"
          />
        </div>

        {/* Remote Video */}
        <div className="relative">
          <VideoTile
            stream={remoteStream}
            isMuted={false}
            name="Participant"
            connectionStatus={connectionStatus}
          />
          <CaptionBox
            originalText={remoteCaption?.original || ''}
            translatedText={remoteCaption?.translated}
            isActive={!!remoteCaption}
            participantName="Participant"
          />
        </div>
      </div>

      {/* Reaction Layer */}
      <ReactionLayer
        reactions={reactions}
        onReactionComplete={(id) => {
          setReactions((prev) => prev.filter((r) => r.id !== id));
        }}
      />

      {/* Controls Bar */}
      <div className="absolute bottom-0 left-0 right-0 z-20 glass border-t border-white/10">
        <div className="max-w-6xl mx-auto px-6 py-5">
          {/* Main Controls Row */}
          <div className="flex items-center justify-center gap-3 mb-4">
            {/* Mute/Unmute */}
            <button
              onClick={toggleMute}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                isMuted
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              <Icon name={isMuted ? 'mic-off' : 'mic'} size={24} />
            </button>

            {/* Camera On/Off */}
            <button
              onClick={toggleVideo}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                isVideoOff
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
              title={isVideoOff ? 'Turn Camera On' : 'Turn Camera Off'}
            >
              <Icon name={isVideoOff ? 'video-off' : 'video'} size={24} />
            </button>

            {/* Screen Share */}
            <button
              onClick={toggleScreenShare}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                isScreenSharing
                  ? 'bg-[#FF6B35] hover:bg-[#FF8555] text-white'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
              title={isScreenSharing ? 'Stop Sharing' : 'Share Screen'}
            >
              <Icon name="monitor" size={24} />
            </button>

            {/* End Call - Large Red Button */}
            <button
              onClick={handleEndCall}
              disabled={isEndingCall}
              className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              title="End Call"
            >
              <Icon name="phone-off" size={28} />
            </button>

            {/* Emoji Reactions */}
            <div className="flex items-center gap-2 ml-2">
              {['👍', '❤️', '😂', '👏'].map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => handleEmojiClick(emoji)}
                  className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-xl transition-all hover:scale-110"
                  title={`Send ${emoji}`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Secondary Controls Row */}
          <div className="flex items-center justify-center gap-4">
            {/* Language Selector */}
            <div className="flex items-center gap-2">
              <label className="text-gray-300 text-sm font-medium">Translate:</label>
              <select
                value={targetLanguage}
                onChange={(e) => setTargetLanguage(e.target.value)}
                className="bg-white/10 border border-white/20 text-white px-3 py-1.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent"
              >
                <option value="auto">Auto-detect</option>
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
                <option value="ja">Japanese</option>
                <option value="zh">Chinese</option>
                <option value="ko">Korean</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Invite Dialog */}
      {showInviteDialog && (
        <InviteDialog
          roomId={roomId}
          onClose={() => setShowInviteDialog(false)}
        />
      )}
    </div>
  );
};

