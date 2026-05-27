import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/products/ProductCard";
import FilterDrawer from "@/components/products/FilterDrawer";
import Link from "next/link";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Sports Equipment",
  description: "Browse our complete collection of premium sports equipment.",
};

interface Props { searchParams: Promise<Record<string, string>> }

export default async function ProductsPage({ searchParams }: Props) {
  const filters = await searchParams;
  const sort = filters.sort || "createdAt_desc";
  const search = filters.search || "";
  const skillLevels = filters.skill ? filters.skill.split(",") : undefined;
  const brands = filters.brand ? filters.brand.split(",") : undefined;
  const minPrice = filters.minPrice ? parseFloat(filters.minPrice) : undefined;
  const maxPrice = filters.maxPrice ? parseFloat(filters.maxPrice) : undefined;
  const featured = filters.featured === "true" ? true : undefined;

  const where: any = {};
  if (search) where.OR = [
    { name: { contains: search, mode: "insensitive" } },
    { brand: { contains: search, mode: "insensitive" } },
    { sport: { contains: search, mode: "insensitive" } },
    { tags: { has: search.toLowerCase() } },
  ];
  if (skillLevels) where.skillLevel = { in: skillLevels };
  if (brands) where.brand = { in: brands };
  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) where.price.gte = minPrice;
    if (maxPrice !== undefined) where.price.lte = maxPrice;
  }
  if (featured) where.isFeatured = true;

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
    const brandData = await prisma.product.findMany({ select: { brand: true }, distinct: ["brand"] });
    allBrands = brandData.map((b) => b.brand);
  } catch {}

  return (
    <div className="container section">
      <div style={{ marginBottom: 40 }}>
        <h1 className="font-display" style={{ fontSize: 48 }}>🏆 All Sports Equipment</h1>
        <p style={{ color: "var(--text-secondary)", marginTop: 8 }}>Premium gear for every sport and skill level</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 32, alignItems: "start" }}>
        <div className="hide-mobile" style={{ position: "sticky", top: 88 }}>
          <FilterDrawer sport="" brands={allBrands} totalCount={total} />
        </div>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, background: "var(--bg-card)", border: "1px solid var(--border-subtle)", borderRadius: 12, padding: "12px 16px" }}>
            <span style={{ color: "var(--text-secondary)", fontSize: 14 }}>
              <strong style={{ color: "var(--text-primary)" }}>{total}</strong> products
            </span>
            <select defaultValue={sort} className="input" style={{ width: "auto", padding: "6px 12px", fontSize: 13 }}>
              <option value="createdAt_desc">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
          {products.length === 0 ? (
            <div style={{ textAlign: "center", padding: "80px 0" }}>
              <p style={{ fontSize: 48 }}>🏆</p>
              <h3 style={{ fontSize: 22, fontWeight: 600, marginTop: 16 }}>No products found</h3>
              <p style={{ color: "var(--text-secondary)", marginTop: 8, marginBottom: 24 }}>Connect your Neon database and run the seed script.</p>
              <Link href="/" className="btn btn-primary">Go Home</Link>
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
