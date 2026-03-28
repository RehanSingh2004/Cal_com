import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createUserWithEvents(username: string, email: string, name: string) {
  // Create user
  const user = await prisma.user.upsert({
    where: { username },
    update: {},
    create: {
      username,
      email,
      name,
      timezone: 'UTC',
    },
  });

  // Create availability schedule
  const schedule = await prisma.availabilitySchedule.upsert({
    where: { id: `schedule-${user.id}` },
    update: {},
    create: {
      id: `schedule-${user.id}`,
      name: 'Working Hours',
      isDefault: true,
      timezone: 'UTC',
      userId: user.id,
    },
  });

  // Create day availabilities
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  for (const day of days) {
    const enabled = !['Saturday', 'Sunday'].includes(day);
    const dayAvailability = await prisma.dayAvailability.upsert({
      where: { id: `${day.toLowerCase()}-${user.id}` },
      update: {},
      create: {
        day,
        enabled,
        scheduleId: schedule.id,
      },
    });

    if (enabled) {
      // Create time slots
      await prisma.timeSlot.upsert({
        where: { id: `${dayAvailability.id}-slot` },
        update: {},
        create: {
          start: '09:00',
          end: '17:00',
          dayId: dayAvailability.id,
        },
      });
    }
  }

  return { user, schedule };
}

async function main() {
  // Create default user with standard events
  const { user, schedule } = await createUserWithEvents('user', 'user@example.com', 'Default User');

  await prisma.eventType.upsert({
    where: { slug: '15min' },
    update: {},
    create: {
      title: '15 min meeting',
      description: 'Short introduction call or coffee chat.',
      duration: 15,
      slug: '15min',
      userId: user.id,
      scheduleId: schedule.id,
    },
  });

  await prisma.eventType.upsert({
    where: { slug: '30min' },
    update: {},
    create: {
      title: '30 min meeting',
      description: 'Standard meeting for topic discussion or follow-up.',
      duration: 30,
      slug: '30min',
      userId: user.id,
      scheduleId: schedule.id,
    },
  });

  // Create custom user with custom event
  const { user: customUser, schedule: customSchedule } = await createUserWithEvents(
    'rehan-singh-z2c54k',
    'rehan@example.com',
    'Rehan Singh'
  );

  await prisma.eventType.upsert({
    where: { slug: 'cal-com-booking' },
    update: {},
    create: {
      title: 'Cal.com Booking',
      description: 'Book a time with Rehan Singh',
      duration: 30,
      slug: 'cal-com-booking',
      userId: customUser.id,
      scheduleId: customSchedule.id,
    },
  });

  console.log('Database seeded successfully with users: user, rehan-singh-z2c54k');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });