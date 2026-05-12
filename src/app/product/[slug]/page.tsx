import { notFound } from "next/navigation";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import AddToCartButton from "@/components/products/AddToCartButton";
import { formatPrice, calculateDiscount } from "@/lib/utils";
import { Star, Shield, Truck, Package, Tag } from "lucide-react";
import type { Metadata } from "next";

interface Props { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const p = await prisma.product.findUnique({ where: { slug }, select: { name: true, description: true } });
    if (!p) return { title: "Product Not Found" };
    return { title: p.name, description: p.description.slice(0, 160) };
  } catch { return { title: "Product" }; }
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  let product: any = null;
  try {
    product = await prisma.product.findUnique({
      where: { slug },
      include: { reviews: { include: { user: { select: { name: true } } }, take: 5 } },
    });
  } catch {}
  if (!product) notFound();

  const discount = calculateDiscount(product.mrp, product.price);
  const variants = Array.isArray(product.variants) ? product.variants : [];

  return (
    <div className="container section">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "start" }}>
        {/* Images */}
        <div>
          <div style={{ position: "relative", aspectRatio: "1", borderRadius: 24, overflow: "hidden", background: "var(--bg-elevated)", border: "1px solid var(--border-subtle)" }}>
            <Image src={product.images[0]} alt={product.name} fill style={{ objectFit: "cover" }} priority />
            {discount > 0 && (
              <div style={{ position: "absolute", top: 16, left: 16 }}>
                <span className="badge badge-green" style={{ fontSize: 14, padding: "6px 14px" }}>{discount}% OFF</span>
              </div>
            )}
          </div>
          {product.images.length > 1 && (
            <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
              {product.images.map((img: string, i: number) => (
                <div key={i} style={{ width: 80, height: 80, borderRadius: 12, overflow: "hidden", border: "2px solid var(--border-default)", flexShrink: 0, position: "relative", background: "var(--bg-elevated)" }}>
                  <Image src={img} alt={`${product.name} view ${i+1}`} fill style={{ objectFit: "cover" }} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
            <span className="badge badge-gray">{product.sport}</span>
            <span className="badge badge-blue">{product.brand}</span>
            <span className={`badge ${product.skillLevel === "PRO" ? "badge-green" : product.skillLevel === "INTERMEDIATE" ? "badge-gold" : "badge-blue"}`}>
              {product.skillLevel}
            </span>
          </div>

          <h1 className="font-display" style={{ fontSize: 36, lineHeight: 1.15, marginBottom: 16 }}>{product.name}</h1>

          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
            <div className="stars">{[1,2,3,4,5].map((i) => <Star key={i} size={16} fill={i <= 4 ? "currentColor" : "none"} />)}</div>
            <span style={{ color: "var(--text-secondary)", fontSize: 14 }}>4.2 (128 reviews)</span>
          </div>

          {/* Price */}
          <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 24, padding: "20px", background: "var(--bg-elevated)", borderRadius: 16 }}>
            <span style={{ fontSize: 40, fontWeight: 800, color: "var(--text-primary)" }}>{formatPrice(product.price)}</span>
            {product.mrp > product.price && (
              <>
                <span className="price-original" style={{ fontSize: 18 }}>{formatPrice(product.mrp)}</span>
                <span className="price-discount" style={{ fontSize: 16 }}>Save {formatPrice(product.mrp - product.price)}</span>
              </>
            )}
          </div>

          <p style={{ color: "var(--text-secondary)", fontSize: 15, lineHeight: 1.75, marginBottom: 24 }}>{product.description}</p>

          {/* Features */}
          {product.features?.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <p style={{ fontWeight: 600, fontSize: 14, marginBottom: 10, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Key Features</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {product.features.map((f: string) => (
                  <span key={f} className="badge badge-gray"><Tag size={11} /> {f}</span>
                ))}
              </div>
            </div>
          )}

          {/* Stock */}
          <div style={{ marginBottom: 24 }}>
            {product.stock === 0 ? (
              <span className="badge badge-red" style={{ fontSize: 13 }}>Out of Stock</span>
            ) : product.stock < 10 ? (
              <span className="badge badge-gold" style={{ fontSize: 13 }}>Only {product.stock} left!</span>
            ) : (
              <span className="badge badge-green" style={{ fontSize: 13 }}>In Stock</span>
            )}
          </div>

          {/* Add to Cart */}
          <AddToCartButton product={{ id: product.id, name: product.name, price: product.price, mrp: product.mrp, image: product.images[0], variants }} stock={product.stock} />

          {/* Trust Badges */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginTop: 28 }}>
            {[
              { icon: Truck, text: "Free Delivery" },
              { icon: Shield, text: "100% Genuine" },
              { icon: Package, text: "Easy Returns" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "14px 8px", background: "var(--bg-elevated)", borderRadius: 12, border: "1px solid var(--border-subtle)" }}>
                <Icon size={20} style={{ color: "var(--neon-green)" }} />
                <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-secondary)", textAlign: "center" }}>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Reviews */}
      {product.reviews?.length > 0 && (
        <div style={{ marginTop: 80 }}>
          <h2 className="font-display" style={{ fontSize: 36, marginBottom: 24 }}>Customer Reviews</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 20 }}>
            {product.reviews.map((r: any) => (
              <div key={r.id} className="card" style={{ padding: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <div>
                    <p style={{ fontWeight: 600 }}>{r.user?.name || "Customer"}</p>
                    <div className="stars" style={{ marginTop: 4 }}>
                      {[1,2,3,4,5].map((i) => <Star key={i} size={12} fill={i <= r.rating ? "currentColor" : "none"} />)}
                    </div>
                  </div>
                  {r.title && <p style={{ fontWeight: 600, color: "var(--text-secondary)", fontSize: 14 }}>{r.title}</p>}
                </div>
                <p style={{ color: "var(--text-secondary)", fontSize: 14, lineHeight: 1.6 }}>{r.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
