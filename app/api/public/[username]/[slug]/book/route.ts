import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ username: string; slug: string }> }
) {
  try {
    const { username, slug } = await params;
    const data = await request.json();
    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const eventType = await prisma.eventType.findUnique({
      where: { slug },
    });

    if (!eventType || eventType.userId !== user.id) {
      return NextResponse.json({ error: 'Event type not found' }, { status: 404 });
    }

    const booking = await prisma.booking.create({
      data: {
        eventTypeId: eventType.id,
        userId: user.id,
        bookerName: data.name,
        bookerEmail: data.email,
        date: data.date,
        time: data.time,
        notes: data.notes || '',
        status: 'UPCOMING',
        rescheduledFromId: data.rescheduleId || null
      },
      include: {
        eventType: true
      }
    });

    // If rescheduled, update the old booking
    if (data.rescheduleId) {
      await prisma.booking.update({
        where: { id: data.rescheduleId },
        data: {
          status: 'RESCHEDULED',
          rescheduledToId: booking.id
        }
      });
    }

    return NextResponse.json(booking);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 });
  }
}
