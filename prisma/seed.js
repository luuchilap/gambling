const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@gambling.com' },
    update: {
      passwordHash: adminPassword,
      role: 'ADMIN',
      status: 'ACTIVE',
      isEmailVerified: true,
      isKycVerified: true,
      kycStatus: 'APPROVED',
    },
    create: {
      email: 'admin@gambling.com',
      username: 'admin',
      firstName: 'Admin',
      lastName: 'User',
      passwordHash: adminPassword,
      role: 'ADMIN',
      status: 'ACTIVE',
      isEmailVerified: true,
      isKycVerified: true,
      kycStatus: 'APPROVED',
      country: 'US',
      currency: 'USD',
    },
  });

  // Create test player
  const playerPassword = await bcrypt.hash('player123', 12);
  const player = await prisma.user.upsert({
    where: { email: 'player@test.com' },
    update: {
      passwordHash: playerPassword,
      role: 'PLAYER',
      status: 'ACTIVE',
      isEmailVerified: true,
      isKycVerified: true,
      kycStatus: 'APPROVED',
    },
    create: {
      email: 'player@test.com',
      username: 'testplayer',
      firstName: 'Test',
      lastName: 'Player',
      passwordHash: playerPassword,
      role: 'PLAYER',
      status: 'ACTIVE',
      isEmailVerified: true,
      isKycVerified: true,
      kycStatus: 'APPROVED',
      country: 'US',
      currency: 'USD',
    },
  });

  // Create wallets for users
  await prisma.wallet.upsert({
    where: { userId: admin.id },
    update: {},
    create: {
      userId: admin.id,
      balance: 10000.00,
      bonusBalance: 0.00,
      currency: 'USD',
    },
  });

  await prisma.wallet.upsert({
    where: { userId: player.id },
    update: {},
    create: {
      userId: player.id,
      balance: 1000.00,
      bonusBalance: 100.00,
      currency: 'USD',
    },
  });

  // Create sports
  const football = await prisma.sport.upsert({
    where: { name: 'football' },
    update: {},
    create: {
      name: 'football',
      displayName: 'American Football',
      isActive: true,
    },
  });

  const basketball = await prisma.sport.upsert({
    where: { name: 'basketball' },
    update: {},
    create: {
      name: 'basketball',
      displayName: 'Basketball',
      isActive: true,
    },
  });

  // Create sample sports events
  const event1 = await prisma.sportsEvent.create({
    data: {
      sportId: football.id,
      name: 'Super Bowl 2024',
      description: 'Championship Game',
      startTime: new Date('2024-02-11T18:30:00Z'),
      status: 'SCHEDULED',
      homeTeam: 'Kansas City Chiefs',
      awayTeam: 'Philadelphia Eagles',
      venue: 'State Farm Stadium',
    },
  });

  const event2 = await prisma.sportsEvent.create({
    data: {
      sportId: basketball.id,
      name: 'NBA Finals Game 7',
      description: 'Championship Decider',
      startTime: new Date('2024-06-15T20:00:00Z'),
      status: 'SCHEDULED',
      homeTeam: 'Los Angeles Lakers',
      awayTeam: 'Boston Celtics',
      venue: 'Crypto.com Arena',
    },
  });

  // Create markets for events
  await prisma.market.create({
    data: {
      eventId: event1.id,
      name: 'Moneyline',
      type: 'MONEYLINE',
      status: 'ACTIVE',
      odds: {
        home: 1.85,
        away: 1.95,
      },
    },
  });

  await prisma.market.create({
    data: {
      eventId: event1.id,
      name: 'Point Spread',
      type: 'SPREAD',
      status: 'ACTIVE',
      odds: {
        home: 1.90,
        away: 1.90,
        spread: -3.5,
      },
    },
  });

  await prisma.market.create({
    data: {
      eventId: event2.id,
      name: 'Total Points',
      type: 'TOTAL',
      status: 'ACTIVE',
      odds: {
        over: 1.88,
        under: 1.92,
        total: 220.5,
      },
    },
  });

  // Create poker rooms
  await prisma.pokerRoom.create({
    data: {
      name: 'Low Stakes Cash Games',
      description: 'Perfect for beginners',
      type: 'CASH',
      maxPlayers: 9,
      stakes: {
        smallBlind: 1,
        bigBlind: 2,
        minBuyIn: 20,
        maxBuyIn: 200,
      },
    },
  });

  await prisma.pokerRoom.create({
    data: {
      name: 'High Stakes Cash Games',
      description: 'For experienced players',
      type: 'CASH',
      maxPlayers: 9,
      stakes: {
        smallBlind: 5,
        bigBlind: 10,
        minBuyIn: 100,
        maxBuyIn: 1000,
      },
    },
  });

  await prisma.pokerRoom.create({
    data: {
      name: 'Daily Tournaments',
      description: 'Regular tournament schedule',
      type: 'TOURNAMENT',
      maxPlayers: 100,
      stakes: {
        buyIn: 25,
        prizePool: 0, // Will be calculated
      },
    },
  });

  console.log('✅ Database seeding completed!');
  console.log('👤 Admin user: admin@gambling.com / admin123');
  console.log('👤 Test player: player@test.com / player123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
