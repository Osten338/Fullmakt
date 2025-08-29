import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const user = getUserFromRequest(request);
    if (!user || user.role !== 'PRINCIPAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const poa = await prisma.pOA.findUnique({
      where: { id },
      include: { principalUser: true },
    });

    if (!poa) {
      return NextResponse.json({ error: 'POA not found' }, { status: 404 });
    }

    if (poa.principalUserId !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (poa.status === 'REVOKED') {
      return NextResponse.json({ error: 'POA is already revoked' }, { status: 400 });
    }

    if (poa.status === 'EXPIRED') {
      return NextResponse.json({ error: 'POA is already expired' }, { status: 400 });
    }

    // Update POA status to revoked
    const updatedPoa = await prisma.pOA.update({
      where: { id },
      data: { status: 'REVOKED' },
      include: { principalUser: true },
    });

    // Create event log
    await prisma.pOAEvent.create({
      data: {
        poaId: id,
        type: 'REVOKED',
        meta: { revokedBy: user.id },
      },
    });

    return NextResponse.json({ poa: updatedPoa });
  } catch (error) {
    console.error('Error revoking POA:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
