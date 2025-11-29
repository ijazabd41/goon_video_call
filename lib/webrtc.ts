/**
 * WebRTC Client Library
 * Handles P2P connections, media streams, and DataChannels
 */

export interface WebRTCConfig {
  stunServers: RTCIceServer[];
  turnServers?: RTCIceServer[];
  onIceCandidate?: (candidate: RTCIceCandidate) => void;
  onTrack?: (event: RTCTrackEvent) => void;
  onDataChannel?: (channel: RTCDataChannel) => void;
  onConnectionStateChange?: (state: RTCPeerConnectionState) => void;
}

export class WebRTCClient {
  private pc: RTCPeerConnection | null = null;
  private localStream: MediaStream | null = null;
  private remoteStream: MediaStream | null = null;
  private dataChannels: Map<string, RTCDataChannel> = new Map();
  private config: WebRTCConfig;

  constructor(config: WebRTCConfig) {
    this.config = config;
  }

  /**
   * Initialize WebRTC connection with STUN/TURN servers
   */
  initialize(): RTCPeerConnection {
    const iceServers: RTCIceServer[] = [
      ...this.config.stunServers,
      ...(this.config.turnServers || []),
    ];

    this.pc = new RTCPeerConnection({
      iceServers,
      iceCandidatePoolSize: 10,
    });

    // Handle ICE candidates
    this.pc.onicecandidate = (event) => {
      if (event.candidate && this.config.onIceCandidate) {
        this.config.onIceCandidate(event.candidate);
      }
    };

    // Handle remote tracks
    this.pc.ontrack = (event) => {
      if (this.config.onTrack) {
        this.config.onTrack(event);
      }
      if (event.streams[0]) {
        this.remoteStream = event.streams[0];
      }
    };

    // Handle connection state changes
    this.pc.onconnectionstatechange = () => {
      if (this.pc && this.config.onConnectionStateChange) {
        const state = this.pc.connectionState;
        console.log('WebRTC connection state:', state);
        this.config.onConnectionStateChange(state);
        
        // Handle disconnection - attempt to reconnect
        if (state === 'disconnected' || state === 'failed') {
          console.warn('WebRTC connection lost, attempting to reconnect...');
          // The reconnection will be handled by the caller
        }
      }
    };

    // Handle ICE connection state
    this.pc.oniceconnectionstatechange = () => {
      if (this.pc) {
        console.log('ICE connection state:', this.pc.iceConnectionState);
        if (this.pc.iceConnectionState === 'failed') {
          console.warn('ICE connection failed, attempting restart...');
          // Restart ICE
          this.pc.restartIce();
        }
      }
    };

    // Handle ICE gathering state
    this.pc.onicegatheringstatechange = () => {
      if (this.pc) {
        console.log('ICE gathering state:', this.pc.iceGatheringState);
      }
    };

    // Handle data channels from remote peer
    this.pc.ondatachannel = (event) => {
      const channel = event.channel;
      this.setupDataChannel(channel);
      if (this.config.onDataChannel) {
        this.config.onDataChannel(channel);
      }
    };

    return this.pc;
  }

  /**
   * Get user media (camera + microphone)
   */
  async getUserMedia(
    constraints: MediaStreamConstraints = {
      video: { width: 1280, height: 720 },
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    }
  ): Promise<MediaStream> {
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia(constraints);
      return this.localStream;
    } catch (error) {
      console.error('Error getting user media:', error);
      throw error;
    }
  }

  /**
   * Get display media (screen sharing)
   */
  async getDisplayMedia(): Promise<MediaStream> {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { cursor: 'always' } as MediaTrackConstraints,
        audio: true,
      });
      return stream;
    } catch (error) {
      console.error('Error getting display media:', error);
      throw error;
    }
  }

  /**
   * Add local tracks to peer connection
   */
  addLocalTracks(stream: MediaStream): void {
    if (!this.pc) {
      console.error('❌ Cannot add tracks: PeerConnection not initialized');
      return;
    }

    // Remove existing tracks first to avoid duplicates
    const senders = this.pc.getSenders();
    senders.forEach((sender) => {
      if (sender.track) {
        this.pc!.removeTrack(sender);
      }
    });

    // Add new tracks
    stream.getTracks().forEach((track) => {
      console.log('➕ Adding track:', track.kind, track.id);
      this.pc!.addTrack(track, stream);
    });

    this.localStream = stream;
    console.log('✅ Added', stream.getTracks().length, 'tracks to peer connection');
  }

  /**
   * Remove local tracks
   */
  removeLocalTracks(): void {
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => {
        track.stop();
      });
      this.localStream = null;
    }
  }

  /**
   * Create and setup a data channel
   */
  createDataChannel(label: string): RTCDataChannel | null {
    if (!this.pc) return null;

    const channel = this.pc.createDataChannel(label, {
      ordered: true,
    });

    this.setupDataChannel(channel);
    this.dataChannels.set(label, channel);
    return channel;
  }

  /**
   * Setup data channel event handlers
   */
  private setupDataChannel(channel: RTCDataChannel): void {
    channel.onopen = () => {
      console.log(`DataChannel ${channel.label} opened`);
    };

    channel.onclose = () => {
      console.log(`DataChannel ${channel.label} closed`);
    };

    channel.onerror = (error) => {
      console.error(`DataChannel ${channel.label} error:`, error);
    };
  }

  /**
   * Send message via data channel
   */
  sendDataChannelMessage(label: string, data: any): void {
    const channel = this.dataChannels.get(label);
    if (channel && channel.readyState === 'open') {
      channel.send(JSON.stringify(data));
    }
  }

  /**
   * Create offer
   */
  async createOffer(): Promise<RTCSessionDescriptionInit> {
    if (!this.pc) throw new Error('PeerConnection not initialized');

    const offer = await this.pc.createOffer({
      offerToReceiveAudio: true,
      offerToReceiveVideo: true,
    });

    await this.pc.setLocalDescription(offer);
    return offer;
  }

  /**
   * Create answer
   */
  async createAnswer(offer: RTCSessionDescriptionInit): Promise<RTCSessionDescriptionInit> {
    if (!this.pc) throw new Error('PeerConnection not initialized');

    await this.pc.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await this.pc.createAnswer();
    await this.pc.setLocalDescription(answer);
    return answer;
  }

  /**
   * Set remote description
   */
  async setRemoteDescription(description: RTCSessionDescriptionInit): Promise<void> {
    if (!this.pc) throw new Error('PeerConnection not initialized');
    await this.pc.setRemoteDescription(new RTCSessionDescription(description));
  }

  /**
   * Add ICE candidate
   */
  async addIceCandidate(candidate: RTCIceCandidateInit): Promise<void> {
    if (!this.pc) return;
    try {
      await this.pc.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (error) {
      console.error('Error adding ICE candidate:', error);
    }
  }

  /**
   * Toggle audio mute/unmute
   */
  toggleAudio(): boolean {
    if (!this.localStream) return false;
    const audioTrack = this.localStream.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      return audioTrack.enabled;
    }
    return false;
  }

  /**
   * Toggle video on/off
   */
  toggleVideo(): boolean {
    if (!this.localStream) return false;
    const videoTrack = this.localStream.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
      return videoTrack.enabled;
    }
    return false;
  }

  /**
   * Get local stream
   */
  getLocalStream(): MediaStream | null {
    return this.localStream;
  }

  /**
   * Get remote stream
   */
  getRemoteStream(): MediaStream | null {
    return this.remoteStream;
  }

  /**
   * Get peer connection
   */
  getPeerConnection(): RTCPeerConnection | null {
    return this.pc;
  }

  /**
   * Get data channel
   */
  getDataChannel(label: string): RTCDataChannel | undefined {
    return this.dataChannels.get(label);
  }

  /**
   * Restart ICE connection
   */
  async restartIce(): Promise<RTCSessionDescriptionInit | null> {
    if (!this.pc) return null;
    try {
      // Create a new offer with iceRestart to restart ICE
      const offer = await this.pc.createOffer({ iceRestart: true });
      await this.pc.setLocalDescription(offer);
      return offer;
    } catch (error) {
      console.error('Error restarting ICE:', error);
      return null;
    }
  }

  /**
   * Reconnect by creating a new offer
   */
  async reconnect(): Promise<RTCSessionDescriptionInit> {
    if (!this.pc) {
      throw new Error('PeerConnection not initialized');
    }
    return this.createOffer();
  }

  /**
   * Get connection state
   */
  getConnectionState(): RTCPeerConnectionState | null {
    return this.pc?.connectionState || null;
  }

  /**
   * Get ICE connection state
   */
  getIceConnectionState(): RTCIceConnectionState | null {
    return this.pc?.iceConnectionState || null;
  }

  /**
   * Close connection and cleanup
   */
  close(): void {
    if (this.pc) {
      this.pc.close();
      this.pc = null;
    }
    this.removeLocalTracks();
    this.dataChannels.clear();
    this.remoteStream = null;
  }
}

