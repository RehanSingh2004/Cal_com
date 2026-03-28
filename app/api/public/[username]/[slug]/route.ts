import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ username: string; slug: string }> }
) {
  try {
    const { username, slug } = await params;
    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const eventType = await prisma.eventType.findUnique({
      where: { slug },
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

    if (!eventType || eventType.userId !== user.id) {
      return NextResponse.json({ error: 'Event type not found' }, { status: 404 });
    }

    return NextResponse.json({ eventType, availability: eventType.schedule });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch public event details' }, { status: 500 });
  }
}
