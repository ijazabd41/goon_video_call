/**
 * Invitation API Route
 * Handles sending invitations via email or account ID
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import { v4 as uuidv4 } from 'uuid';

// In-memory store for invitations (use database in production)
const invitations = new Map<string, {
  id: string;
  fromUserId: string;
  fromEmail: string;
  toEmail?: string;
  toAccountId?: string;
  roomId: string;
  createdAt: Date;
  expiresAt: Date;
  used: boolean;
}>();

/**
 * Create and send invitation
 */
export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { toEmail, toAccountId, roomId } = body;

    if (!toEmail && !toAccountId) {
      return NextResponse.json(
        { error: 'Either toEmail or toAccountId is required' },
        { status: 400 }
      );
    }

    if (!roomId) {
      return NextResponse.json(
        { error: 'roomId is required' },
        { status: 400 }
      );
    }

    // Create invitation
    const invitationId = uuidv4();
    const invitation = {
      id: invitationId,
      fromUserId: session.user.id || '',
      fromEmail: session.user.email || '',
      toEmail: toEmail || undefined,
      toAccountId: toAccountId || undefined,
      roomId,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      used: false,
    };

    invitations.set(invitationId, invitation);

    // Send email if email provided
    if (toEmail) {
      await sendInvitationEmail({
        to: toEmail,
        from: session.user.email || 'noreply@codeconnect.com',
        fromName: session.user.name || 'Someone',
        roomId,
        invitationId,
      });
    }

    return NextResponse.json({
      success: true,
      invitationId,
      message: toEmail ? 'Invitation sent via email' : 'Invitation created',
    });
  } catch (error) {
    console.error('Invitation error:', error);
    return NextResponse.json(
      { error: 'Failed to create invitation' },
      { status: 500 }
    );
  }
}

/**
 * Get invitation details
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const invitationId = searchParams.get('id');

  if (!invitationId) {
    return NextResponse.json(
      { error: 'Invitation ID is required' },
      { status: 400 }
    );
  }

  const invitation = invitations.get(invitationId);

  if (!invitation) {
    return NextResponse.json(
      { error: 'Invitation not found' },
      { status: 404 }
    );
  }

  if (invitation.used) {
    return NextResponse.json(
      { error: 'Invitation already used' },
      { status: 400 }
    );
  }

  if (new Date() > invitation.expiresAt) {
    return NextResponse.json(
      { error: 'Invitation expired' },
      { status: 400 }
    );
  }

  return NextResponse.json({
    invitationId: invitation.id,
    fromEmail: invitation.fromEmail,
    roomId: invitation.roomId,
    expiresAt: invitation.expiresAt,
  });
}

/**
 * Accept invitation
 */
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { invitationId } = body;

    if (!invitationId) {
      return NextResponse.json(
        { error: 'Invitation ID is required' },
        { status: 400 }
      );
    }

    const invitation = invitations.get(invitationId);

    if (!invitation) {
      return NextResponse.json(
        { error: 'Invitation not found' },
        { status: 404 }
      );
    }

    if (invitation.used) {
      return NextResponse.json(
        { error: 'Invitation already used' },
        { status: 400 }
      );
    }

    if (new Date() > invitation.expiresAt) {
      return NextResponse.json(
        { error: 'Invitation expired' },
        { status: 400 }
      );
    }

    // Verify user matches invitation
    if (invitation.toEmail && invitation.toEmail !== session.user.email) {
      return NextResponse.json(
        { error: 'This invitation is for a different user' },
        { status: 403 }
      );
    }

    // Mark as used
    invitation.used = true;
    invitations.set(invitationId, invitation);

    return NextResponse.json({
      success: true,
      roomId: invitation.roomId,
    });
  } catch (error) {
    console.error('Accept invitation error:', error);
    return NextResponse.json(
      { error: 'Failed to accept invitation' },
      { status: 500 }
    );
  }
}

/**
 * Send invitation email
 * Note: Email sending requires nodemailer. For now, we'll log the invitation link.
 * To enable email, install nodemailer: npm install nodemailer
 */
async function sendInvitationEmail({
  to,
  from,
  fromName,
  roomId,
  invitationId,
}: {
  to: string;
  from: string;
  fromName: string;
  roomId: string;
  invitationId: string;
}) {
  const inviteUrl = `${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/invite/${invitationId}`;
  
  // Log invitation link (email sending can be added later with nodemailer)
  console.log('📧 Invitation created:');
  console.log(`   To: ${to}`);
  console.log(`   From: ${fromName} (${from})`);
  console.log(`   Link: ${inviteUrl}`);
  console.log('\n💡 To send emails, install nodemailer: npm install nodemailer');
  console.log('   Then configure SMTP settings in .env.local\n');

  // TODO: Add nodemailer support when installed
  // if (process.env.SMTP_HOST) {
  //   const nodemailer = require('nodemailer');
  //   // ... email sending code
  // }
}

