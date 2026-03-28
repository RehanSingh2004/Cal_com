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

    const bookings = await prisma.booking.findMany({
      where: { userId: user.id },
      include: {
        eventType: true
      },
      orderBy: {
        date: 'asc'
      }
    });
    return NextResponse.json(bookings);
  } catch (error) {
    console.error('API Error (GET /api/bookings):', error);
    return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 });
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

    const booking = await prisma.booking.create({
      data: {
        eventTypeId: data.eventTypeId,
        userId: user.id,
        bookerName: data.bookerName,
        bookerEmail: data.bookerEmail,
        date: data.date,
        time: data.time,
        notes: data.notes,
        status: 'UPCOMING'
      },
      include: {
        eventType: true
      }
    });
    return NextResponse.json(booking);
  } catch (error) {
    console.error('API Error (POST /api/bookings):', error);
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 });
  }
}
