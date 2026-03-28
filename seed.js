require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');

if (!process.env.DATABASE_URL) {
  console.error('❌ Error: DATABASE_URL is not set in .env');
  process.exit(1);
}

const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false } // Common requirement for Neon/Heroku
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function createUserWithAvailability(username, email, name) {
  const user = await prisma.user.upsert({
    where: { username },
    update: {},
    create: { username, email, name, timezone: 'UTC' }
  });

  const scheduleId = 'schedule-' + user.id;
  const schedule = await prisma.availabilitySchedule.upsert({
    where: { id: scheduleId },
    update: {},
    create: { id: scheduleId, name: 'Working Hours', isDefault: true, timezone: 'UTC', userId: user.id }
  });

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  for (const day of days) {
    const enabled = !['Saturday', 'Sunday'].includes(day);
    const dayId = day.toLowerCase() + '-' + user.id;
    const d = await prisma.dayAvailability.upsert({
      where: { id: dayId },
      update: { enabled },
      create: { id: dayId, day, enabled, scheduleId: schedule.id }
    });
    if (enabled) {
      await prisma.timeSlot.upsert({
        where: { id: d.id + '-slot' },
        update: {},
        create: { id: d.id + '-slot', start: '09:00', end: '17:00', dayId: d.id }
      });
    }
  }

  return { user, schedule };
}

async function main() {
  console.log('🌱 Seeding database...');

  const { user, schedule } = await createUserWithAvailability(
    'user',
    'user@example.com',
    'Default User'
  );
  console.log(`✓ User: ${user.username} (${user.id})`);

  // Seed 3 event types — idempotent (safe to run multiple times)
  const eventTypes = [
    {
      slug: '15min',
      title: '15 Min Meeting',
      description: 'A quick 15-minute intro call or coffee chat.',
      duration: 15
    },
    {
      slug: '30min',
      title: '30 Min Meeting',
      description: 'A standard 30-minute meeting for discussion or follow-up.',
      duration: 30
    },
    {
      slug: '60min',
      title: '60 Min Meeting',
      description: 'An in-depth 60-minute session for detailed topics.',
      duration: 60
    }
  ];

  for (const et of eventTypes) {
    await prisma.eventType.upsert({
      where: { slug: et.slug },
      update: { title: et.title, description: et.description, duration: et.duration },
      create: {
        title: et.title,
        description: et.description,
        duration: et.duration,
        slug: et.slug,
        userId: user.id,
        scheduleId: schedule.id
      }
    });
    console.log(`✓ Event type: ${et.title}`);
  }

  console.log('\n✅ Database seeded successfully!');
  console.log('   User: user / user@example.com');
  console.log('   Event types: 15 Min Meeting, 30 Min Meeting, 60 Min Meeting');
  console.log('\n💡 Run "npm run dev" from cal.com/ to start the app.');
}

main().catch((e) => {
  console.error('❌ Seed failed:', e.message);
  process.exit(1);
}).finally(() => prisma.$disconnect());
