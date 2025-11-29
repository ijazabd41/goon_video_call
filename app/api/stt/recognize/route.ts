/**
 * Speech-to-Text API Route (using API Key)
 * Handles speech recognition using Google Cloud Speech-to-Text REST API
 */

import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { audio, languageCode, sampleRateHertz } = body;

    if (!audio) {
      return NextResponse.json(
        { error: 'Missing required field: audio' },
        { status: 400 }
      );
    }

    // Get API key from environment
    const apiKey = process.env.GOOGLE_CLOUD_API_KEY;

    if (!apiKey) {
      // Fallback to mock if no API key
      console.warn('GOOGLE_CLOUD_API_KEY not set, using mock STT');
      return NextResponse.json({
        transcript: 'Mock transcription: Audio received',
        isFinal: true,
        confidence: 0.9,
      });
    }

    // Handle language code - "auto" is not supported, use en-US as default with alternatives
    const finalLanguageCode = languageCode && languageCode !== 'auto' ? languageCode : 'en-US';
    
    // Map language codes to proper format
    const languageMap: Record<string, string> = {
      'en': 'en-US',
      'es': 'es-ES',
      'fr': 'fr-FR',
      'de': 'de-DE',
      'ja': 'ja-JP',
      'zh': 'zh-CN',
      'ko': 'ko-KR',
    };
    
    const mappedLanguageCode = languageMap[finalLanguageCode] || finalLanguageCode;
    
    // Alternative languages for multi-language support
    const alternativeLanguages = ['en-US', 'es-ES', 'fr-FR', 'de-DE', 'ja-JP', 'zh-CN', 'ko-KR'].filter(
      (lang) => lang !== mappedLanguageCode
    );

    // Call Google Cloud Speech-to-Text API using REST API
    const speechUrl = `https://speech.googleapis.com/v1/speech:recognize?key=${apiKey}`;
    
    // Build config - use default model for better language support
    const config: any = {
      encoding: 'LINEAR16',
      sampleRateHertz: sampleRateHertz || 16000,
      languageCode: mappedLanguageCode,
      enableAutomaticPunctuation: true,
    };

    // Add alternative languages if not using default
    if (languageCode === 'auto' || alternativeLanguages.length > 0) {
      config.alternativeLanguageCodes = alternativeLanguages.slice(0, 3); // Max 3 alternatives
    }

    // Use default model (supports more languages) instead of latest_long
    // latest_long doesn't support auto-detection well
    config.model = 'default';
    
    const response = await fetch(speechUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        config,
        audio: {
          content: audio, // Base64 encoded audio
        },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Speech-to-Text API error:', errorData);
      throw new Error(`Speech-to-Text API failed: ${response.statusText}`);
    }

    const data = await response.json();
    
    if (data.results && data.results.length > 0) {
      const result = data.results[0];
      if (result.alternatives && result.alternatives.length > 0) {
        const alternative = result.alternatives[0];
        return NextResponse.json({
          transcript: alternative.transcript,
          isFinal: true,
          confidence: alternative.confidence || 0.9,
        });
      }
    }

    return NextResponse.json({
      transcript: '',
      isFinal: true,
      confidence: 0,
    });
  } catch (error) {
    console.error('Speech-to-Text error:', error);
    // Return mock on error to prevent app breakage
    return NextResponse.json({
      transcript: 'Error transcribing audio',
      isFinal: true,
      confidence: 0,
      error: error instanceof Error ? error.message : 'Transcription failed',
    });
  }
}

