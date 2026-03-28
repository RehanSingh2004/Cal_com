import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const data = await request.json();
    
    // We update the basic schedule details
    const schedule = await prisma.availabilitySchedule.update({
      where: { id },
      data: {
        name: data.name,
        isDefault: data.isDefault,
        timezone: data.timezone,
      },
      include: {
        days: {
          include: { slots: true }
        },
        dateOverrides: {
          include: { slots: true }
        }
      }
    });

    return NextResponse.json(schedule);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update availability' }, { status: 500 });
  }
}
