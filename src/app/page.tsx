import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/products/ProductCard";
import { Zap, Shield, Truck, RefreshCw, ArrowRight, ChevronRight } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

const sports = [
  { name: "Cricket", slug: "cricket", emoji: "🏏", image: "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=600&auto=format&fit=crop&q=80" },
  { name: "Football", slug: "football", emoji: "⚽", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=600&auto=format&fit=crop&q=80" },
  { name: "Tennis", slug: "tennis", emoji: "🎾", image: "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=600&auto=format&fit=crop&q=80" },
  { name: "Basketball", slug: "basketball", emoji: "🏀", image: "https://images.unsplash.com/photo-1519861531473-9200262188bf?w=600&auto=format&fit=crop&q=80" },
  { name: "Running", slug: "running", emoji: "🏃", image: "https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=600&auto=format&fit=crop&q=80" },
];

const features = [
  { icon: Truck, title: "Free Delivery", desc: "On orders above ₹999", color: "var(--neon-green)" },
  { icon: Shield, title: "Authentic Products", desc: "100% genuine gear", color: "#64B5F6" },
  { icon: RefreshCw, title: "Easy Returns", desc: "7-day return policy", color: "var(--stadium-gold)" },
  { icon: Zap, title: "COD Available", desc: "Pay at your doorstep", color: "#FF80AB" },
];

async function getFeaturedProducts() {
  try {
    return await prisma.product.findMany({
      where: { isFeatured: true, stock: { gt: 0 } },
      take: 8,
      orderBy: { createdAt: "desc" },
    });
  } catch {
    return [];
  }
}

async function getNewArrivals() {
  try {
    return await prisma.product.findMany({
      take: 4,
      orderBy: { createdAt: "desc" },
    });
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [featured, newArrivals] = await Promise.all([getFeaturedProducts(), getNewArrivals()]);

  return (
    <>
      {/* ===================== HERO ===================== */}
      <section
        style={{
          background: "var(--gradient-hero)",
          minHeight: "90vh",
          display: "flex",
          alignItems: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* BG Pattern */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle at 20% 50%, rgba(0,230,118,0.07) 0%, transparent 60%), radial-gradient(circle at 80% 20%, rgba(41,121,255,0.08) 0%, transparent 50%)", pointerEvents: "none" }} />

        {/* Grid lines decoration */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)", backgroundSize: "60px 60px", pointerEvents: "none" }} />

        <div className="container" style={{ paddingTop: 80, paddingBottom: 80, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center" }}>
          {/* Left */}
          <div className="animate-fade-in-up">
            <div className="badge badge-green" style={{ marginBottom: 20, display: "inline-flex" }}>
              <Zap size={12} /> New Season Arrivals 2026
            </div>
            <h1
              className="font-display"
              style={{ fontSize: "clamp(48px, 6vw, 80px)", lineHeight: 1.05, marginBottom: 24 }}
            >
              Play Like A
              <br />
              <span style={{ background: "var(--gradient-neon)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                Champion
              </span>
            </h1>
            <p style={{ fontSize: 18, color: "var(--text-secondary)", lineHeight: 1.7, marginBottom: 36, maxWidth: 480 }}>
              India's premier destination for elite sports equipment. Cricket, Football, Tennis, Basketball & more — from brands champions trust.
            </p>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              <Link href="/products" className="btn btn-primary btn-lg">
                Shop All Sports <ArrowRight size={18} />
              </Link>
              <Link href="/category/cricket" className="btn btn-outline btn-lg">
                🏏 Cricket Gear
              </Link>
            </div>

            {/* Stats */}
            <div style={{ display: "flex", gap: 40, marginTop: 48 }}>
              {[
                { value: "500+", label: "Products" },
                { value: "50+", label: "Brands" },
                { value: "10k+", label: "Happy Athletes" },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="font-display" style={{ fontSize: 32, color: "var(--neon-green)" }}>{stat.value}</div>
                  <div style={{ fontSize: 13, color: "var(--text-muted)" }}>{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right – Hero Image Grid */}
          <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }} className="hide-mobile">
            {sports.slice(0, 4).map((s, i) => (
              <Link
                key={s.slug}
                href={`/category/${s.slug}`}
                style={{
                  position: "relative",
                  aspectRatio: "1",
                  borderRadius: 16,
                  overflow: "hidden",
                  display: "block",
                  border: "1px solid var(--border-subtle)",
                  textDecoration: "none",
                  transform: i === 0 ? "translateY(-8px)" : i === 3 ? "translateY(8px)" : "none",
                }}
              >
                <Image src={s.image} alt={s.name} fill style={{ objectFit: "cover" }} />
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%)" }} />
                <div style={{ position: "absolute", bottom: 12, left: 12 }}>
                  <p style={{ fontSize: 16 }}>{s.emoji}</p>
                  <p style={{ fontWeight: 700, fontSize: 14, color: "#fff" }}>{s.name}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== FEATURES ===================== */}
      <section style={{ borderBottom: "1px solid var(--border-subtle)", borderTop: "1px solid var(--border-subtle)", background: "var(--bg-secondary)" }}>
        <div className="container" style={{ padding: "32px 24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 24 }}>
            {features.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}15`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon size={22} style={{ color }} />
                </div>
                <div>
                  <p style={{ fontWeight: 700, fontSize: 15 }}>{title}</p>
                  <p style={{ color: "var(--text-secondary)", fontSize: 13 }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== SPORTS CATEGORIES ===================== */}
      <section className="section">
        <div className="container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
            <div>
              <h2 className="font-display" style={{ fontSize: 40 }}>Shop by Sport</h2>
              <p style={{ color: "var(--text-secondary)", marginTop: 4 }}>Find gear tailored to your game</p>
            </div>
            <Link href="/products" className="btn btn-outline btn-sm">
              All Sports <ChevronRight size={16} />
            </Link>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 16 }}>
            {sports.map((s) => (
              <Link
                key={s.slug}
                href={`/category/${s.slug}`}
                style={{
                  position: "relative",
                  borderRadius: 20,
                  overflow: "hidden",
                  aspectRatio: "3/4",
                  display: "block",
                  textDecoration: "none",
                  border: "1px solid var(--border-subtle)",
                  transition: "transform 0.3s ease, box-shadow 0.3s ease",
                }}
                className="category-card"
              >
                <Image src={s.image} alt={s.name} fill style={{ objectFit: "cover" }} />
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.8) 30%, transparent 70%)" }} />
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "20px 16px" }}>
                  <p style={{ fontSize: 28 }}>{s.emoji}</p>
                  <p className="font-display" style={{ fontSize: 22, color: "#fff", marginTop: 4 }}>{s.name}</p>
                  <p style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", marginTop: 2 }}>Shop Now →</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== FEATURED PRODUCTS ===================== */}
      <section className="section" style={{ background: "var(--bg-secondary)" }}>
        <div className="container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
            <div>
              <h2 className="font-display" style={{ fontSize: 40 }}>Featured Gear</h2>
              <p style={{ color: "var(--text-secondary)", marginTop: 4 }}>Handpicked by our sports experts</p>
            </div>
            <Link href="/products?featured=true" className="btn btn-outline btn-sm">
              View All <ChevronRight size={16} />
            </Link>
          </div>

          {featured.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 0", color: "var(--text-muted)" }}>
              <p style={{ fontSize: 18 }}>Connect to a database to see products!</p>
              <p style={{ marginTop: 8, fontSize: 14 }}>Add your Neon DATABASE_URL to .env and run <code>npx prisma db push && npm run seed</code></p>
            </div>
          ) : (
            <div className="products-grid">
              {featured.map((p) => (
                <ProductCard
                  key={p.id}
                  product={{
                    id: p.id,
                    name: p.name,
                    slug: p.slug,
                    brand: p.brand,
                    price: p.price,
                    mrp: p.mrp,
                    images: p.images,
                    skillLevel: p.skillLevel,
                    sport: p.sport,
                    stock: p.stock,
                    isFeatured: p.isFeatured,
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ===================== NEW ARRIVALS ===================== */}
      {newArrivals.length > 0 && (
        <section className="section">
          <div className="container">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
              <div>
                <div className="badge badge-green" style={{ marginBottom: 8, display: "inline-flex" }}>
                  <Zap size={12} /> Just Arrived
                </div>
                <h2 className="font-display" style={{ fontSize: 40 }}>New Arrivals</h2>
              </div>
              <Link href="/products" className="btn btn-outline btn-sm">
                See All <ChevronRight size={16} />
              </Link>
            </div>
            <div className="products-grid">
              {newArrivals.map((p) => (
                <ProductCard
                  key={p.id}
                  product={{
                    id: p.id,
                    name: p.name,
                    slug: p.slug,
                    brand: p.brand,
                    price: p.price,
                    mrp: p.mrp,
                    images: p.images,
                    skillLevel: p.skillLevel,
                    sport: p.sport,
                    stock: p.stock,
                  }}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===================== BUNDLE PROMO BANNER ===================== */}
      <section style={{ background: "var(--bg-secondary)", padding: "80px 0" }}>
        <div className="container">
          <div
            style={{
              background: "linear-gradient(135deg, #0A1628 0%, #0D2410 100%)",
              border: "1px solid rgba(0,230,118,0.2)",
              borderRadius: 28,
              padding: "60px 48px",
              display: "grid",
              gridTemplateColumns: "1fr auto",
              alignItems: "center",
              gap: 32,
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* BG Glow */}
            <div style={{ position: "absolute", right: -100, top: -100, width: 400, height: 400, background: "radial-gradient(circle, rgba(0,230,118,0.12) 0%, transparent 70%)", pointerEvents: "none" }} />

            <div>
              <div className="badge badge-green" style={{ marginBottom: 16, display: "inline-flex" }}>🏏 Cricket Bundle Deal</div>
              <h2 className="font-display" style={{ fontSize: 48, marginBottom: 12 }}>
                Buy The Full Kit &
                <span style={{ color: "var(--neon-green)" }}> Save 15%</span>
              </h2>
              <p style={{ color: "var(--text-secondary)", fontSize: 16, maxWidth: 500, lineHeight: 1.7 }}>
                Get everything you need — cricket bat, pads, gloves, and helmet — in a single click at an automatically applied bundle discount.
              </p>
            </div>
            <div style={{ textAlign: "center", flexShrink: 0 }}>
              <p style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 4, textDecoration: "line-through" }}>₹9,000</p>
              <p className="font-display" style={{ fontSize: 52, color: "var(--neon-green)", lineHeight: 1 }}>₹5,999</p>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 20 }}>Starter Cricket Kit</p>
              <Link href="/product/cricket-starter-kit-bundle" className="btn btn-primary btn-lg">
                Buy Full Kit
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== COD TRUST SECTION ===================== */}
      <section style={{ borderTop: "1px solid var(--border-subtle)", padding: "48px 0" }}>
        <div className="container" style={{ textAlign: "center" }}>
          <p className="font-display" style={{ fontSize: 36, marginBottom: 8 }}>Pay When It Arrives 💸</p>
          <p style={{ color: "var(--text-secondary)", fontSize: 16, maxWidth: 540, margin: "0 auto" }}>
            No online payment required. Order today, pay cash on delivery. Simple, safe, and hassle-free.
          </p>
        </div>
      </section>
    </>
  );
}
