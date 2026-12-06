import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// 5 demo reviewers with realistic Turkish names + valid emails.
// Same plain password for all (hashed with bcrypt, like the app's auth).
const SEED_USERS = [
  { name: 'Ayşe Yılmaz', email: 'ayse.yilmaz@example.com' },
  { name: 'Mehmet Demir', email: 'mehmet.demir@example.com' },
  { name: 'Zeynep Kaya', email: 'zeynep.kaya@example.com' },
  { name: 'Emre Şahin', email: 'emre.sahin@example.com' },
  { name: 'Elif Çelik', email: 'elif.celik@example.com' },
];

const PLAIN_PASSWORD = 'Password123!';

// Short, natural Turkish comments grouped by star rating.
const COMMENTS_BY_RATING: Record<number, string[]> = {
  1: [
    'Çok kötü, hiç beğenmedim. Param boşa gitti.',
    'Beklentimi hiç karşılamadı, kesinlikle tavsiye etmem.',
    'Kalitesiz bir ürün, kullanmaktan vazgeçtim.',
    'Hayal kırıklığı yaşadım, bir daha almam.',
  ],
  2: [
    'Pek memnun kalmadım, fiyatına göre vasat.',
    'Beklediğimden daha kötü çıktı, idare eder ama az.',
    'Eksikleri çok, gönül rahatlığıyla öneremem.',
    'Ortalamanın altında, biraz daha iyi olabilirdi.',
  ],
  3: [
    'Fena değil ama harika da değil, idare eder.',
    'Ortalama bir ürün, beklentiyi tam karşılamıyor.',
    'Ne iyi ne kötü, fiyatına göre normal.',
    'Kullanılabilir ama daha iyisi olabilirdi.',
  ],
  4: [
    'Genel olarak memnunum, fiyat performansı iyi.',
    'Güzel bir ürün, küçük eksikleri olsa da tavsiye ederim.',
    'Beklentimi büyük ölçüde karşıladı, memnun kaldım.',
    'Kaliteli, hızlı geldi. Ufak detaylar dışında çok iyi.',
  ],
  5: [
    'Harika bir ürün, kesinlikle tavsiye ederim!',
    'Çok memnun kaldım, beklentimin üzerinde çıktı.',
    'Mükemmel kalite, herkese gönül rahatlığıyla öneririm.',
    'Bayıldım! Fiyatına değer, tekrar alırım.',
  ],
};

function randomRating(): number {
  // Skew slightly positive so the spread looks realistic for a store.
  const weighted = [1, 2, 3, 3, 4, 4, 4, 5, 5, 5];
  return weighted[Math.floor(Math.random() * weighted.length)];
}

function pickComment(rating: number): string {
  const pool = COMMENTS_BY_RATING[rating];
  return pool[Math.floor(Math.random() * pool.length)];
}

async function main() {
  console.log('🚀 Starting review seed...');

  const hashedPassword = await bcrypt.hash(PLAIN_PASSWORD, 10);

  // 1. Upsert the 5 users by email (skip/reuse if they already exist).
  let usersCreated = 0;
  let usersReused = 0;
  const userIds: number[] = [];

  for (const u of SEED_USERS) {
    const existing = await prisma.users.findUnique({ where: { email: u.email } });
    if (existing) {
      usersReused++;
      userIds.push(existing.id);
      continue;
    }
    const created = await prisma.users.create({
      data: {
        name: u.name,
        email: u.email,
        password: hashedPassword,
        role: 'user',
      },
    });
    usersCreated++;
    userIds.push(created.id);
    console.log(`👤 Created user: ${u.name} <${u.email}>`);
  }

  // 2. Fetch all products.
  const products = await prisma.product.findMany({ select: { id: true } });
  console.log(`📦 Found ${products.length} products.`);

  // 3. Each user leaves one review per product (idempotent via upsert on the
  //    @@unique([userId, productId]) constraint).
  let reviewsAdded = 0;
  let reviewsSkipped = 0;

  for (const product of products) {
    for (const userId of userIds) {
      const existing = await prisma.review.findUnique({
        where: { userId_productId: { userId, productId: product.id } },
      });
      if (existing) {
        reviewsSkipped++;
        continue;
      }
      const rating = randomRating();
      await prisma.review.create({
        data: {
          userId,
          productId: product.id,
          rating,
          comment: pickComment(rating),
        },
      });
      reviewsAdded++;
    }
  }

  // 4. Summary.
  console.log('\n✨ Review seed complete!');
  console.log(`   Users created: ${usersCreated}`);
  console.log(`   Users reused:  ${usersReused}`);
  console.log(`   Reviews added: ${reviewsAdded}`);
  console.log(`   Reviews skipped (already existed): ${reviewsSkipped}`);
}

main()
  .catch((e) => {
    console.error('❌ Review seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
