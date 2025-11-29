/**
 * Next.js API Route for WebRTC Signaling
 * This is a placeholder - actual signaling should use Socket.IO server
 */

import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  return NextResponse.json({
    message: 'Signaling server is running via Socket.IO',
    status: 'ok',
  });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  return NextResponse.json({
    message: 'Signaling handled by Socket.IO server',
    received: body,
  });
}

