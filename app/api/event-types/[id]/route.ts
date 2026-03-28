import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const data = await request.json();
    const eventType = await prisma.eventType.update({
      where: { id },
      data,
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

    return NextResponse.json(eventType);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update event type' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.eventType.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete event type' }, { status: 500 });
  }
}
