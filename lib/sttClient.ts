/**
 * Speech-to-Text Client
 * Handles streaming audio to STT service and receiving transcriptions
 */

export interface STTConfig {
  apiUrl: string;
  languageCode?: string;
  sampleRate?: number;
}

export interface STTEvents {
  onTranscript?: (text: string, isFinal: boolean) => void;
  onError?: (error: Error) => void;
}

export class STTClient {
  private websocket: WebSocket | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private audioContext: AudioContext | null = null;
  private config: STTConfig;
  private events: STTEvents;
  private isRecording: boolean = false;
  private recognitionInterval: NodeJS.Timeout | null = null;
  private audioChunks: Int16Array[] = [];

  constructor(config: STTConfig, events: STTEvents) {
    this.config = config;
    this.events = events;
  }

  /**
   * Start STT streaming from audio stream
   * Uses REST API with API key (simpler than WebSocket for API key auth)
   */
  async startStreaming(audioStream: MediaStream): Promise<void> {
    if (this.isRecording) {
      this.stopStreaming();
    }

    try {
      // Start audio capture
      await this.startAudioCapture(audioStream);
      
      // Use polling approach with REST API (works with API key)
      this.startPollingRecognition();
    } catch (error) {
      console.error('Error starting STT stream:', error);
      if (this.events.onError) {
        this.events.onError(error as Error);
      }
    }
  }

  /**
   * Start polling for recognition using REST API
   */
  private startPollingRecognition(): void {
    // Send audio chunks every 2 seconds for recognition
    this.recognitionInterval = setInterval(async () => {
      if (this.audioChunks.length === 0) return;

      try {
        // Combine recent audio chunks
        const totalLength = this.audioChunks.reduce((sum, chunk) => sum + chunk.length, 0);
        const combined = new Int16Array(totalLength);
        let offset = 0;
        this.audioChunks.forEach((chunk) => {
          combined.set(chunk, offset);
          offset += chunk.length;
        });

        // Convert to base64
        const base64Audio = this.arrayBufferToBase64(combined.buffer);

        // Map language code - convert "auto" to "en" for API compatibility
        let languageCode = this.config.languageCode || 'en';
        if (languageCode === 'auto') {
          languageCode = 'en'; // Default to English, API will use alternatives for detection
        }

        // Call REST API
        const response = await fetch(`${this.config.apiUrl}/api/stt/recognize`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            audio: base64Audio,
            languageCode: languageCode,
            sampleRateHertz: this.config.sampleRate || 16000,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          if (data.transcript && this.events.onTranscript) {
            this.events.onTranscript(data.transcript, data.isFinal || false);
          }
        }

        // Clear processed chunks (keep last few for context)
        this.audioChunks = this.audioChunks.slice(-2);
      } catch (error) {
        console.error('Error in recognition polling:', error);
      }
    }, 2000); // Poll every 2 seconds
  }

  /**
   * Start audio capture and send to server
   */
  private async startAudioCapture(audioStream: MediaStream): Promise<void> {
    try {
      // Create audio context for processing
      this.audioContext = new AudioContext({ sampleRate: this.config.sampleRate || 16000 });
      const source = this.audioContext.createMediaStreamSource(audioStream);
      const processor = this.audioContext.createScriptProcessor(4096, 1, 1);

      processor.onaudioprocess = (event) => {
        const inputData = event.inputBuffer.getChannelData(0);
        // Convert Float32Array to Int16Array (PCM)
        const pcmData = this.floatTo16BitPCM(inputData);
        // Store audio chunks for polling recognition
        this.audioChunks.push(pcmData);
        // Keep only recent chunks (last 5 seconds worth)
        if (this.audioChunks.length > 10) {
          this.audioChunks.shift();
        }
      };

      source.connect(processor);
      processor.connect(this.audioContext.destination);
      this.isRecording = true;
    } catch (error) {
      console.error('Error starting audio capture:', error);
      if (this.events.onError) {
        this.events.onError(error as Error);
      }
    }
  }

  /**
   * Convert Float32Array to Int16Array (PCM)
   */
  private floatTo16BitPCM(float32Array: Float32Array): Int16Array {
    const int16Array = new Int16Array(float32Array.length);
    for (let i = 0; i < float32Array.length; i++) {
      const s = Math.max(-1, Math.min(1, float32Array[i]));
      int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    return int16Array;
  }

  /**
   * Convert ArrayBuffer to Base64
   */
  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  /**
   * Stop STT streaming
   */
  stopStreaming(): void {
    this.isRecording = false;

    if (this.recognitionInterval) {
      clearInterval(this.recognitionInterval);
      this.recognitionInterval = null;
    }

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }

    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
      this.mediaRecorder = null;
    }

    if (this.websocket) {
      this.websocket.close();
      this.websocket = null;
    }

    this.audioChunks = [];
  }

  /**
   * Check if currently recording
   */
  getIsRecording(): boolean {
    return this.isRecording;
  }
}

