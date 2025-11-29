/**
 * Signaling Client using Socket.IO
 * Handles WebRTC signaling between peers
 */

import { io, Socket } from 'socket.io-client';

export interface SignalingConfig {
  url: string;
  roomId?: string;
}

export interface SignalingEvents {
  onOffer?: (offer: RTCSessionDescriptionInit, from: string) => void;
  onAnswer?: (answer: RTCSessionDescriptionInit, from: string) => void;
  onIceCandidate?: (candidate: RTCIceCandidateInit, from: string) => void;
  onUserJoined?: (userId: string) => void;
  onUserLeft?: (userId: string) => void;
  onError?: (error: Error) => void;
}

export class SignalingClient {
  private socket: Socket | null = null;
  private config: SignalingConfig;
  private events: SignalingEvents;
  private userId: string;

  constructor(config: SignalingConfig, events: SignalingEvents, userId?: string) {
    this.config = config;
    this.events = events;
    
    // Use provided userId or get from storage, or generate new one
    if (userId) {
      this.userId = userId;
    } else if (typeof window !== 'undefined') {
      // Try to get from localStorage for persistence
      const stored = localStorage.getItem('code_connect_userId');
      if (stored) {
        this.userId = stored;
      } else {
        this.userId = `user_${Math.random().toString(36).substr(2, 9)}`;
        localStorage.setItem('code_connect_userId', this.userId);
      }
    } else {
      this.userId = `user_${Math.random().toString(36).substr(2, 9)}`;
    }
  }

  /**
   * Connect to signaling server
   */
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      // Fallback URL if not provided
      const url = this.config.url || 'http://localhost:3001';
      console.log('Connecting to signaling server at:', url);

      this.socket = io(url, {
        transports: ['websocket', 'polling'], // Try both transports
        reconnection: true,
        reconnectionAttempts: 10,
        reconnectionDelay: 1000,
        timeout: 20000,
        forceNew: true,
      });

      const timeout = setTimeout(() => {
        if (!this.socket?.connected) {
          const error = new Error('Connection timeout: Signaling server not responding. Make sure the server is running on port 3001.');
          console.error(error.message);
          if (this.events.onError) {
            this.events.onError(error);
          }
          reject(error);
        }
      }, 10000); // 10 second timeout

      this.socket.on('connect', () => {
        clearTimeout(timeout);
        console.log('✅ Connected to signaling server');
        if (this.config.roomId) {
          this.joinRoom(this.config.roomId);
        }
        resolve();
      });

      this.socket.on('connect_error', (error) => {
        clearTimeout(timeout);
        console.error('❌ Signaling connection error:', error.message);
        console.error('💡 Make sure the signaling server is running: npm run signaling');
        if (this.events.onError) {
          this.events.onError(error);
        }
        reject(error);
      });

      this.socket.on('disconnect', (reason) => {
        console.log('Disconnected from signaling server:', reason);
        if (reason === 'io server disconnect') {
          // Server disconnected, try to reconnect
          this.socket?.connect();
        }
      });

      this.socket.on('reconnect', (attemptNumber) => {
        console.log(`Reconnected to signaling server (attempt ${attemptNumber})`);
        if (this.config.roomId) {
          this.joinRoom(this.config.roomId);
        }
      });

      this.socket.on('reconnect_attempt', (attemptNumber) => {
        console.log(`Reconnection attempt ${attemptNumber}...`);
      });

      this.socket.on('reconnect_error', (error) => {
        console.error('Reconnection error:', error);
      });

      this.socket.on('reconnect_failed', () => {
        console.error('Failed to reconnect to signaling server');
        if (this.events.onError) {
          this.events.onError(new Error('Failed to reconnect to signaling server'));
        }
      });

      // Setup event listeners
      this.setupEventListeners();
    });
  }

  /**
   * Setup signaling event listeners
   */
  private setupEventListeners(): void {
    if (!this.socket) return;

    this.socket.on('offer', (data: { offer: RTCSessionDescriptionInit; from: string }) => {
      if (this.events.onOffer) {
        this.events.onOffer(data.offer, data.from);
      }
    });

    this.socket.on('answer', (data: { answer: RTCSessionDescriptionInit; from: string }) => {
      if (this.events.onAnswer) {
        this.events.onAnswer(data.answer, data.from);
      }
    });

    this.socket.on('ice-candidate', (data: { candidate: RTCIceCandidateInit; from: string }) => {
      if (this.events.onIceCandidate) {
        this.events.onIceCandidate(data.candidate, data.from);
      }
    });

    this.socket.on('user-joined', (data: { userId: string }) => {
      if (this.events.onUserJoined) {
        this.events.onUserJoined(data.userId);
      }
    });

    this.socket.on('user-left', (data: { userId: string }) => {
      if (this.events.onUserLeft) {
        this.events.onUserLeft(data.userId);
      }
    });

    this.socket.on('reconnect', () => {
      console.log('✅ Reconnected to signaling server');
      if (this.config.roomId) {
        this.joinRoom(this.config.roomId);
      }
      if (this.events.onReconnect) {
        this.events.onReconnect();
      }
    });
  }

  /**
   * Join a room
   */
  joinRoom(roomId: string): void {
    if (!this.socket) return;
    this.config.roomId = roomId;
    this.socket.emit('join-room', { roomId, userId: this.userId });
  }

  /**
   * Leave room
   */
  leaveRoom(): void {
    if (!this.socket || !this.config.roomId) return;
    this.socket.emit('leave-room', { roomId: this.config.roomId, userId: this.userId });
  }

  /**
   * Send offer to peer
   */
  sendOffer(offer: RTCSessionDescriptionInit, targetId?: string): void {
    if (!this.socket) return;
    this.socket.emit('offer', {
      offer,
      from: this.userId,
      to: targetId,
      roomId: this.config.roomId,
    });
  }

  /**
   * Send answer to peer
   */
  sendAnswer(answer: RTCSessionDescriptionInit, targetId?: string): void {
    if (!this.socket) return;
    this.socket.emit('answer', {
      answer,
      from: this.userId,
      to: targetId,
      roomId: this.config.roomId,
    });
  }

  /**
   * Send ICE candidate to peer
   */
  sendIceCandidate(candidate: RTCIceCandidateInit, targetId?: string): void {
    if (!this.socket) return;
    this.socket.emit('ice-candidate', {
      candidate,
      from: this.userId,
      to: targetId,
      roomId: this.config.roomId,
    });
  }

  /**
   * Get current user ID
   */
  getUserId(): string {
    return this.userId;
  }

  /**
   * Disconnect from signaling server
   */
  disconnect(): void {
    if (this.socket) {
      this.leaveRoom();
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

