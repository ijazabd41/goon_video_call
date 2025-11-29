/**
 * Translation API Route
 * Translates text using Google Cloud Translate API
 */

import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  let body: { text?: string; target?: string; source?: string } = {};
  try {
    body = await request.json();
    const { text, target, source } = body;

    if (!text || !target) {
      return NextResponse.json(
        { error: 'Missing required fields: text, target' },
        { status: 400 }
      );
    }

    // Get API key from environment
    const apiKey = process.env.GOOGLE_CLOUD_API_KEY;

    if (!apiKey) {
      // Fallback to mock if no API key
      console.warn('GOOGLE_CLOUD_API_KEY not set, using mock translation');
      return NextResponse.json({
        translatedText: `[${target}] ${text}`,
        sourceLanguage: source || 'auto',
        targetLanguage: target,
      });
    }

    // Call Google Cloud Translation API using REST API
    const translateUrl = `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`;
    
    const response = await fetch(translateUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        q: text,
        target: target,
        source: source && source !== 'auto' ? source : undefined,
        format: 'text',
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Translation API error:', errorData);
      throw new Error(`Translation API failed: ${response.statusText}`);
    }

    const data = await response.json();
    
    if (data.data && data.data.translations && data.data.translations.length > 0) {
      const translation = data.data.translations[0];
      return NextResponse.json({
        translatedText: translation.translatedText,
        sourceLanguage: translation.detectedSourceLanguage || source || 'auto',
        targetLanguage: target,
      });
    }

    throw new Error('Invalid response from Translation API');
  } catch (error) {
    console.error('Translation error:', error);
    // Return mock on error to prevent app breakage
    return NextResponse.json({
      translatedText: `[${body?.target || 'en'}] ${body?.text || ''}`,
      sourceLanguage: body?.source || 'auto',
      targetLanguage: body?.target || 'en',
      error: error instanceof Error ? error.message : 'Translation failed',
    });
  }
}

