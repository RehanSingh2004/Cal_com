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

    const schedules = await prisma.availabilitySchedule.findMany({
      where: { userId: user.id },
      include: {
        days: {
          include: { slots: true }
        },
        dateOverrides: {
          include: { slots: true }
        }
      }
    });

    return NextResponse.json(schedules);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch availability' }, { status: 500 });
  }
}
