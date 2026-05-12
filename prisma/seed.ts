import { PrismaClient } from "@prisma/client";
import { categories, products as baseProducts } from "../src/lib/seed-data";
import { extendedProducts } from "../src/lib/extended-seed-data";

const products = [...baseProducts, ...extendedProducts];

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding Sports Store database...");

  // Clear existing data
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.review.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();

  console.log("🗑️  Cleared existing data");

  // Seed categories
  const categoryMap: Record<string, string> = {};
  for (const cat of categories) {
    const created = await prisma.category.create({ data: cat });
    categoryMap[cat.slug] = created.id;
    console.log(`  ✅ Category: ${cat.name}`);
  }

  // Seed products
  for (const product of products) {
    const { categorySlug, ...productData } = product as any;
    await prisma.product.create({
      data: {
        ...productData,
        categoryId: categoryMap[categorySlug] || undefined,
        skillLevel: productData.skillLevel as any,
      },
    });
    console.log(`  ✅ Product: ${product.name}`);
  }

  console.log("\n🎉 Seeding complete!");
  console.log(`  ${categories.length} categories`);
  console.log(`  ${products.length} products`);
}

main()
  .catch((e) => { console.error("❌ Seed error:", e); process.exit(1); })
  .finally(() => prisma.$disconnect());
