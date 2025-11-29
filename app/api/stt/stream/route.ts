/**
 * STT Streaming API Route
 * Handles WebSocket connections for Speech-to-Text streaming
 * 
 * Note: For API key authentication, we'll use a polling approach
 * since Next.js API routes don't support WebSocket upgrades directly.
 * For production, consider using a separate WebSocket server.
 */

import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  return new Response('STT streaming requires WebSocket connection. Use /api/stt/recognize for REST API calls.', {
    status: 426,
    headers: {
      Upgrade: 'websocket',
    },
  });
}

export async function POST(request: NextRequest) {
  // This endpoint can be used for streaming via HTTP POST with chunks
  // For now, redirect to recognize endpoint
  return NextResponse.json({
    message: 'Use /api/stt/recognize for speech recognition',
    note: 'For streaming, implement WebSocket server separately or use polling',
  });
}
