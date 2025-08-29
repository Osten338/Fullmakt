import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { createPOASchema } from '@/lib/utils';
import { getUserFromRequest } from '@/lib/auth';
import { generateDocHash } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user || user.role !== 'PRINCIPAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = createPOASchema.parse(body);

    const poa = await prisma.pOA.create({
      data: {
        principalUserId: user.id,
        principalPersonnummer: validatedData.principalPersonnummer,
        agentPersonnummer: validatedData.agentPersonnummer,
        agentFullName: validatedData.agentFullName,
        scopeJson: validatedData.scopeJson,
        validFrom: new Date(validatedData.validFrom),
        validTo: validatedData.validTo ? new Date(validatedData.validTo) : null,
        status: 'DRAFT',
      },
      include: {
        principalUser: true,
      },
    });

    // Create event log
    await prisma.pOAEvent.create({
      data: {
        poaId: poa.id,
        type: 'CREATED_DRAFT',
        meta: { createdBy: user.id },
      },
    });

    return NextResponse.json(poa);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json({ error: 'Validation error', details: error.errors }, { status: 400 });
    }
    console.error('Error creating POA:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = (page - 1) * limit;

    const where: any = {};
    
    if (user.role === 'PRINCIPAL') {
      where.principalUserId = user.id;
    } else if (user.role === 'AGENT') {
      where.agentPersonnummer = user.email; // Assuming email contains personnummer for agents
    }
    
    if (status) {
      where.status = status;
    }

    const [poas, total] = await Promise.all([
      prisma.pOA.findMany({
        where,
        include: {
          principalUser: true,
          events: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit,
      }),
      prisma.pOA.count({ where }),
    ]);

    return NextResponse.json({
      poas,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching POAs:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
