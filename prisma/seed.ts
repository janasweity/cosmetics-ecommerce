import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import csv from 'csv-parser';

import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const products: Record<string, string>[] = [];
  const csvFilePath = path.join(process.cwd(), 'products.csv');

  if (!fs.existsSync(csvFilePath)) {
    console.error(`❌ Error: File not found at ${csvFilePath}`);
    return;
  }

  // 1. Read and parse the CSV file completely before iterating
  await new Promise((resolve, reject) => {
    fs.createReadStream(csvFilePath)
      .pipe(csv())
      .on('data', (data) => products.push(data))
      .on('end', resolve)
      .on('error', reject);
  });

  console.log(`🚀 Starting seed... Found ${products.length} products in CSV.`);

  // 2. Iterate over the data and seed the database
  for (const row of products as Record<string, string>[]) {
    const name = row.name;
    const description = row.description;
    const price = row.price;
    const imageUrl = row.imageUrl;
    const categoryName = row.category;
    const inStock = row.inStock;

    if (!name || !categoryName) {
      console.warn('⚠️ Skipping invalid row:', row);
      continue;
    }

    // 3. Dynamically check if the Category exists, if not, create it
    const categoryRecord = await prisma.category.upsert({
      where: { name: String(categoryName) },
      update: {},
      create: { name: String(categoryName) },
    });

    // 4. Create the Product only if it doesn't already exist (to avoid duplicates)
    const existingProduct = await prisma.product.findFirst({
      where: { name: String(name) }
    });

    if (!existingProduct) {
      await prisma.product.create({
        data: {
          name: String(name),
          description: String(description || ""),
          price: parseFloat(price) || 0,
          image: String(imageUrl || ""),
          stock: parseInt(inStock) || 0,
          categoryId: categoryRecord.id,
          brand: "Glamour", 
          rating: 5.0,
        },
      });
      console.log(`✅ Seeded product: ${name} (Category: ${categoryName})`);
    } else {
      await prisma.product.update({
        where: { id: existingProduct.id },
        data: {
          description: String(description || ""),
          price: parseFloat(price) || 0,
          image: String(imageUrl || ""),
          stock: parseInt(inStock) || 0,
          categoryId: categoryRecord.id,
        }
      });
      console.log(`🔄 Updated product: ${name}`);
    }
  }

  console.log('✨ Seeding process complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
