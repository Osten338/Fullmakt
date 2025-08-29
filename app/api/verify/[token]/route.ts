import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { isExpired } from '@/lib/utils';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  try {
    const tokenRecord = await prisma.pOAToken.findUnique({
      where: { token },
      include: {
        poa: {
          include: {
            principalUser: true,
            events: {
              orderBy: { createdAt: 'desc' },
            },
          },
        },
      },
    });

    if (!tokenRecord || tokenRecord.type !== 'VERIFY') {
      return NextResponse.json({ error: 'Invalid verification token' }, { status: 404 });
    }

    const poa = tokenRecord.poa;
    
    // Check if POA is expired
    if (poa.status === 'ACTIVE' && isExpired(poa)) {
      // Update status to expired
      await prisma.pOA.update({
        where: { id: poa.id },
        data: { status: 'EXPIRED' },
      });

      await prisma.pOAEvent.create({
        data: {
          poaId: poa.id,
          type: 'EXPIRED',
          meta: { autoExpired: true },
        },
      });

      poa.status = 'EXPIRED';
    }

    // Mask sensitive data for public view
    const publicPoa = {
      ...poa,
      principalPersonnummer: poa.principalPersonnummer.replace(/-.{4}$/, '-****'),
      agentPersonnummer: poa.agentPersonnummer.replace(/-.{4}$/, '-****'),
      principalUser: poa.principalUser ? {
        ...poa.principalUser,
        email: poa.principalUser.email.replace(/(.{2}).*@/, '$1***@'),
      } : null,
    };

    return NextResponse.json(publicPoa);
  } catch (error) {
    console.error('Error verifying POA:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
