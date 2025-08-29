import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  try {
    const tokenRecord = await prisma.pOAToken.findUnique({
      where: { token },
      include: {
        poa: {
          include: { principalUser: true },
        },
      },
    });

    if (!tokenRecord || tokenRecord.type !== 'REVOKE') {
      return NextResponse.json({ error: 'Invalid revocation token' }, { status: 404 });
    }

    const poa = tokenRecord.poa;

    if (poa.status === 'REVOKED') {
      return NextResponse.json({ error: 'POA is already revoked' }, { status: 400 });
    }

    if (poa.status === 'EXPIRED') {
      return NextResponse.json({ error: 'POA is already expired' }, { status: 400 });
    }

    // Update POA status to revoked
    const updatedPoa = await prisma.pOA.update({
      where: { id: poa.id },
      data: { status: 'REVOKED' },
      include: { principalUser: true },
    });

    // Create event log
    await prisma.pOAEvent.create({
      data: {
        poaId: poa.id,
        type: 'REVOKED',
        meta: { revokedByToken: true },
      },
    });

    return NextResponse.json({ poa: updatedPoa });
  } catch (error) {
    console.error('Error revoking POA:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
