import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ username: string; slug: string }> }
) {
  try {
    const { username, slug } = await params;
    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get('date');
    if (!dateParam) {
      return NextResponse.json({ error: 'Date parameter is required' }, { status: 400 });
    }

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
            days: { include: { slots: true } },
            dateOverrides: { include: { slots: true } }
          }
        }
      }
    });

    if (!eventType || eventType.userId !== user.id) {
      return NextResponse.json({ error: 'Event type not found' }, { status: 404 });
    }

    // Determine the day of week for the requested date (YYYY-MM-DD format)
    const dateObj = new Date(dateParam);
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayName = daysOfWeek[dateObj.getUTCDay()];

    let availableSlots: string[] = [];
    
    // Simplistic slots generation based on duration and schedule bounds
    if (eventType.schedule) {
      const dbDay = eventType.schedule.days.find((d: any) => d.day === dayName);
      if (dbDay && dbDay.enabled && dbDay.slots.length > 0) {
        // Just take the first slot setting for simplicity
        const slotConfig = dbDay.slots[0];
        
        let startMins = parseInt(slotConfig.start.split(':')[0]) * 60 + parseInt(slotConfig.start.split(':')[1]);
        const endMins = parseInt(slotConfig.end.split(':')[0]) * 60 + parseInt(slotConfig.end.split(':')[1]);
        
        while (startMins + eventType.duration <= endMins) {
          const hours = Math.floor(startMins / 60).toString().padStart(2, '0');
          const mins = (startMins % 60).toString().padStart(2, '0');
          availableSlots.push(`${hours}:${mins}`);
          startMins += eventType.duration;
        }
      }
    }

    // Remove slots that clash with existing bookings
    const existingBookings = await prisma.booking.findMany({
      where: {
        userId: user.id,
        date: dateParam,
        status: { not: 'CANCELLED' }
      }
    });

    const bookedTimes = existingBookings.map((b: any) => b.time);
    availableSlots = availableSlots.filter((s: string) => !bookedTimes.includes(s));

    return NextResponse.json({ availableSlots });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to compute availability' }, { status: 500 });
  }
}
