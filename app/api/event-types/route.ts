import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const user = await prisma.user.findFirst({
      where: { username: 'user' },
    });
    
    if (!user) {
      return NextResponse.json([]);
    }

    const eventTypes = await prisma.eventType.findMany({
      where: { userId: user.id },
      include: {
        schedule: {
          include: {
            days: {
              include: { slots: true }
            },
            dateOverrides: {
              include: { slots: true }
            }
          }
        }
      }
    });
    
    return NextResponse.json(eventTypes);
  } catch (error) {
    console.error('API Error (GET /api/event-types):', error);
    return NextResponse.json({ error: 'Failed to fetch event types' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const user = await prisma.user.findFirst({
      where: { username: 'user' },
    });
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const eventType = await prisma.eventType.create({
      data: {
        title: data.title,
        description: data.description,
        duration: data.duration,
        slug: data.slug,
        isHidden: data.isHidden,
        userId: user.id
      }
    });
    
    return NextResponse.json(eventType);
  } catch (error) {
    console.error('API Error (POST /api/event-types):', error);
    return NextResponse.json({ error: 'Failed to create event type' }, { status: 500 });
  }
}
