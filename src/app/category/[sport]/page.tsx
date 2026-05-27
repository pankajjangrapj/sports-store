import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/products/ProductCard";
import FilterDrawer from "@/components/products/FilterDrawer";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ sport: string }>;
  searchParams: Promise<Record<string, string>>;
}

const sportMeta: Record<string, { title: string; desc: string; emoji: string }> = {
  cricket: { title: "Cricket Equipment", desc: "Bats, pads, gloves, helmets & more", emoji: "🏏" },
  football: { title: "Football Gear", desc: "Boots, balls, shin guards & more", emoji: "⚽" },
  tennis: { title: "Tennis Equipment", desc: "Rackets, balls, bags & accessories", emoji: "🎾" },
  basketball: { title: "Basketball Gear", desc: "Balls, shoes, jerseys & more", emoji: "🏀" },
  running: { title: "Running Gear", desc: "Shoes, apparel, hydration & more", emoji: "🏃" },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { sport } = await params;
  const meta = sportMeta[sport.toLowerCase()];
  if (!meta) return { title: "Category Not Found" };
  return { title: meta.title, description: meta.desc };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { sport } = await params;
  const filters = await searchParams;
  const meta = sportMeta[sport.toLowerCase()];
  if (!meta) notFound();

  const minPrice = filters.minPrice ? parseFloat(filters.minPrice) : undefined;
  const maxPrice = filters.maxPrice ? parseFloat(filters.maxPrice) : undefined;
  const skillLevels = filters.skill ? filters.skill.split(",") : undefined;
  const brands = filters.brand ? filters.brand.split(",") : undefined;
  const sort = filters.sort || "createdAt_desc";

  const where: any = { sport: { equals: sport, mode: "insensitive" } };
  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) where.price.gte = minPrice;
    if (maxPrice !== undefined) where.price.lte = maxPrice;
  }
  if (skillLevels) where.skillLevel = { in: skillLevels };
  if (brands) where.brand = { in: brands };

  const orderBy: any =
    sort === "price_asc" ? { price: "asc" } :
    sort === "price_desc" ? { price: "desc" } :
    { createdAt: "desc" };

  let products: any[] = [];
  let total = 0;
  let allBrands: string[] = [];

  try {
    [products, total] = await Promise.all([
      prisma.product.findMany({ where, orderBy, take: 24 }),
      prisma.product.count({ where }),
    ]);
    const brandData = await prisma.product.findMany({
      where: { sport: { equals: sport, mode: "insensitive" } },
      select: { brand: true },
      distinct: ["brand"],
    });
    allBrands = brandData.map((b) => b.brand);
  } catch {}

  return (
    <div className="container section">
      <div style={{ marginBottom: 40 }}>
        <p style={{ fontSize: 40 }}>{meta.emoji}</p>
        <h1 className="font-display" style={{ fontSize: 48, marginTop: 8 }}>{meta.title}</h1>
        <p style={{ color: "var(--text-secondary)", marginTop: 8 }}>{meta.desc}</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 32, alignItems: "start" }}>
        <div className="hide-mobile" style={{ position: "sticky", top: 88 }}>
          <FilterDrawer sport={sport} brands={allBrands} totalCount={total} />
        </div>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, background: "var(--bg-card)", border: "1px solid var(--border-subtle)", borderRadius: 12, padding: "12px 16px" }}>
            <span style={{ color: "var(--text-secondary)", fontSize: 14 }}>
              <strong style={{ color: "var(--text-primary)" }}>{total}</strong> results
            </span>
            <select
              defaultValue={sort}
              className="input"
              style={{ width: "auto", padding: "6px 12px", fontSize: 13 }}
            >
              <option value="createdAt_desc">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
          {products.length === 0 ? (
            <div style={{ textAlign: "center", padding: "80px 0" }}>
              <p style={{ fontSize: 48 }}>{meta.emoji}</p>
              <h3 style={{ fontSize: 22, fontWeight: 600, marginTop: 16 }}>No products found</h3>
              <p style={{ color: "var(--text-secondary)", marginTop: 8 }}>Connect your database and seed products to see them here.</p>
            </div>
          ) : (
            <div className="products-grid">
              {products.map((p) => (
                <ProductCard key={p.id} product={{ id: p.id, name: p.name, slug: p.slug, brand: p.brand, price: p.price, mrp: p.mrp, images: p.images, skillLevel: p.skillLevel, sport: p.sport, stock: p.stock }} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
