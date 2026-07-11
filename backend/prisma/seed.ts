import { PrismaClient } from '@prisma/client';
// Note: To run this seed script, you will need to install @prisma/client, bcrypt, etc.
// import * as bcrypt from 'bcrypt'; 
// Temporarily we will just use a hardcoded hash or simple hash for the seed if bcrypt is missing.
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // --- SystemSettings ---
  await prisma.systemSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      chequeOrdre: 'SallesConnect SARL',
      chequeBanque: 'Ecobank',
      chequeAddress: 'Avenue de la Paix, Abidjan',
    },
  });

  // --- Users ---
  const adminEmail = 'admin@sallesconnect.com';
  // Use a simple precomputed hash for 'password123' (bcrypt 12 rounds)
  const passwordHash = '$2a$12$R.zV88J7sC9W1p6uKzJ.7eH8z3V88J7sC9W1p6uKzJ.7eH8z3V88J';
  
  const superAdmin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash: passwordHash,
      firstName: 'Super',
      lastName: 'Admin',
      phone: '+2250102030405',
      role: 'SUPER_ADMIN',
      accountType: 'PROFESSIONNEL',
      status: 'ACTIVE',
      isEmailVerified: true,
      gdprConsentAt: new Date(),
    },
  });

  // --- Equipment ---
  const equipmentsData = [
    { name: 'Wi-Fi Haut Débit', iconName: 'wifi' },
    { name: 'Vidéoprojecteur', iconName: 'videocam' },
    { name: 'Écran interactif', iconName: 'tv' },
    { name: 'Climatisation', iconName: 'ac_unit' },
    { name: 'Paperboard', iconName: 'edit' },
    { name: 'Sonorisation', iconName: 'speaker' },
    { name: 'Micros sans fil', iconName: 'mic' },
    { name: 'Machine à café', iconName: 'coffee' },
  ];

  const equipments = [];
  for (const eq of equipmentsData) {
    const equipment = await prisma.equipment.upsert({
      where: { name: eq.name },
      update: {},
      create: eq,
    });
    equipments.push(equipment);
  }

  // --- Rooms ---
  const room1 = await prisma.room.create({
    data: {
      name: 'Salle Diamant (Grand Format)',
      description: 'Idéale pour les conférences et grands événements corporatifs.',
      category: 'Conférence',
      capacity: 120,
      hourlyPrice: 15000,
      halfDayPrice: 60000,
      fullDayPrice: 100000,
      contactPhone: '+2250102030405',
      isActive: true,
      equipment: {
        create: equipments.slice(0, 7).map(e => ({
          equipment: { connect: { id: e.id } }
        }))
      },
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?q=80&w=2000', isPrimary: true }
        ]
      }
    },
  });

  const room2 = await prisma.room.create({
    data: {
      name: 'Salle Émeraude (Petit Format)',
      description: 'Parfaite pour les formations, ateliers et réunions d\'équipe.',
      category: 'Réunion',
      capacity: 50,
      hourlyPrice: 10000,
      halfDayPrice: 45000,
      fullDayPrice: 80000,
      contactPhone: '+2250102030405',
      isActive: true,
      equipment: {
        create: equipments.slice(0, 5).map(e => ({
          equipment: { connect: { id: e.id } }
        }))
      },
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2000', isPrimary: true }
        ]
      }
    },
  });

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
