import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const poa = await prisma.pOA.findUnique({
      where: { id },
      include: {
        principalUser: true,
        events: {
          orderBy: { createdAt: 'desc' },
        },
        tokens: true,
      },
    });

    if (!poa) {
      return NextResponse.json({ error: 'POA not found' }, { status: 404 });
    }

    // Check if user has access to this POA
    if (user.role === 'PRINCIPAL' && poa.principalUserId !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (user.role === 'AGENT' && poa.agentPersonnummer !== user.email) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json(poa);
  } catch (error) {
    console.error('Error fetching POA:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
