import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import { generateToken, generateDocHash } from '@/lib/utils';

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

    if (poa.status !== 'DRAFT') {
      return NextResponse.json({ error: 'POA is not in draft status' }, { status: 400 });
    }

    // Generate document hash
    const docHash = generateDocHash(poa);

    // Update POA status to active
    const updatedPoa = await prisma.pOA.update({
      where: { id },
      data: {
        status: 'ACTIVE',
        docHash,
      },
      include: { principalUser: true },
    });

    // Create event log
    await prisma.pOAEvent.create({
      data: {
        poaId: id,
        type: 'PRINCIPAL_BANKID_SIGNED_MOCK',
        meta: { signedBy: user.id, docHash },
      },
    });

    // Generate verification and revocation tokens
    const [verifyToken, revokeToken] = await Promise.all([
      prisma.pOAToken.create({
        data: {
          poaId: id,
          type: 'VERIFY',
          token: generateToken(),
        },
      }),
      prisma.pOAToken.create({
        data: {
          poaId: id,
          type: 'REVOKE',
          token: generateToken(),
        },
      }),
    ]);

    return NextResponse.json({
      poa: updatedPoa,
      tokens: {
        verify: verifyToken.token,
        revoke: revokeToken.token,
      },
    });
  } catch (error) {
    console.error('Error signing POA:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
