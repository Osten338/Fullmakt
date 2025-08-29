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
    if (!user || user.role !== 'AGENT') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const poa = await prisma.pOA.findUnique({
      where: { id },
      include: { principalUser: true },
    });

    if (!poa) {
      return NextResponse.json({ error: 'POA not found' }, { status: 404 });
    }

    if (poa.agentPersonnummer !== user.email) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (poa.status === 'REVOKED' || poa.status === 'EXPIRED') {
      return NextResponse.json({ error: 'POA cannot be acknowledged' }, { status: 400 });
    }

    // Create event log
    await prisma.pOAEvent.create({
      data: {
        poaId: id,
        type: 'AGENT_ACK_MOCK',
        meta: { acknowledgedBy: user.id },
      },
    });

    // If POA was in draft status, activate it
    let updatedPoa = poa;
    if (poa.status === 'DRAFT') {
      updatedPoa = await prisma.pOA.update({
        where: { id },
        data: { status: 'ACTIVE' },
        include: { principalUser: true },
      });

      await prisma.pOAEvent.create({
        data: {
          poaId: id,
          type: 'ACTIVATED',
          meta: { activatedBy: user.id },
        },
      });
    }

    return NextResponse.json({ poa: updatedPoa });
  } catch (error) {
    console.error('Error acknowledging POA:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
