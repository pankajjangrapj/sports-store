import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";
import { formatPrice, calculateDiscount } from "@/lib/utils";
import { Plus, Edit, AlertTriangle, ArrowLeft, Package } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Products — Admin Command Center" };

export default async function AdminProductsPage() {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== "ADMIN") redirect("/");

  let products: any[] = [];
  try {
    products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true, name: true, brand: true, sport: true, price: true,
        mrp: true, stock: true, isFeatured: true, skillLevel: true,
        images: true, createdAt: true,
      },
    });
  } catch {}

  return (
    <div className="container section">
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 40, flexWrap: "wrap", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Link href="/admin" className="btn btn-ghost btn-icon">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <div className="badge badge-green" style={{ marginBottom: 6, display: "inline-flex" }}>
              <Package size={12} /> Admin
            </div>
            <h1 className="font-display" style={{ fontSize: 40 }}>Product Catalogue</h1>
            <p style={{ color: "var(--text-secondary)" }}>{products.length} products in database</p>
          </div>
        </div>
        <Link href="/admin/products/new" className="btn btn-primary btn-lg">
          <Plus size={18} /> Add New Product
        </Link>
      </div>

      {/* Stats bar */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 16, marginBottom: 32 }}>
        {[
          { label: "Total Products", value: products.length, color: "var(--neon-green)" },
          { label: "Featured", value: products.filter((p) => p.isFeatured).length, color: "#64B5F6" },
          { label: "Low Stock (< 5)", value: products.filter((p) => p.stock < 5 && p.stock > 0).length, color: "#FFD600" },
          { label: "Out of Stock", value: products.filter((p) => p.stock === 0).length, color: "#FF5252" },
        ].map(({ label, value, color }) => (
          <div key={label} className="card" style={{ padding: "16px 20px" }}>
            <p style={{ fontSize: 28, fontWeight: 800, color }}>{value}</p>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 2 }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Products Table */}
      {products.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 0" }}>
          <Package size={56} style={{ color: "var(--text-muted)", marginBottom: 16 }} />
          <h3 style={{ fontSize: 22, fontWeight: 600 }}>No products yet</h3>
          <p style={{ color: "var(--text-secondary)", marginTop: 8, marginBottom: 24 }}>Start by adding your first product.</p>
          <Link href="/admin/products/new" className="btn btn-primary">
            <Plus size={18} /> Add Product
          </Link>
        </div>
      ) : (
        <div className="card" style={{ overflow: "hidden", padding: 0 }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border-subtle)", background: "var(--bg-elevated)" }}>
                  {["Product", "Sport / Brand", "Price", "Stock", "Skill", "Featured", "Actions"].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "14px 16px", color: "var(--text-muted)", fontWeight: 600, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.05em", whiteSpace: "nowrap" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const discount = calculateDiscount(p.mrp, p.price);
                  const stockStatus = p.stock === 0 ? "out" : p.stock < 5 ? "low" : "ok";
                  return (
                    <tr key={p.id} style={{ borderBottom: "1px solid var(--border-subtle)", transition: "background 0.15s" }}
                      onMouseOver={(e) => (e.currentTarget.style.background = "var(--bg-elevated)")}
                      onMouseOut={(e) => (e.currentTarget.style.background = "transparent")}
                    >
                      {/* Product */}
                      <td style={{ padding: "14px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <div style={{ width: 48, height: 48, borderRadius: 10, overflow: "hidden", position: "relative", flexShrink: 0, background: "var(--bg-elevated)" }}>
                            {p.images[0] && <Image src={p.images[0]} alt={p.name} fill style={{ objectFit: "cover" }} />}
                          </div>
                          <div>
                            <p style={{ fontWeight: 600, fontSize: 13, maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</p>
                            <p style={{ color: "var(--text-muted)", fontSize: 11 }}>
                              {new Date(p.createdAt).toLocaleDateString("en-IN")}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Sport / Brand */}
                      <td style={{ padding: "14px 16px" }}>
                        <p style={{ fontWeight: 600, fontSize: 13 }}>{p.sport}</p>
                        <p style={{ color: "var(--text-muted)", fontSize: 12 }}>{p.brand}</p>
                      </td>

                      {/* Price */}
                      <td style={{ padding: "14px 16px", whiteSpace: "nowrap" }}>
                        <p style={{ fontWeight: 700 }}>{formatPrice(p.price)}</p>
                        {discount > 0 && (
                          <p style={{ fontSize: 12 }}>
                            <span style={{ color: "var(--text-muted)", textDecoration: "line-through" }}>{formatPrice(p.mrp)}</span>
                            <span style={{ color: "var(--neon-green)", marginLeft: 4 }}>{discount}% off</span>
                          </p>
                        )}
                      </td>

                      {/* Stock */}
                      <td style={{ padding: "14px 16px" }}>
                        <span style={{
                          padding: "4px 10px", borderRadius: 20, fontSize: 12, fontWeight: 700,
                          color: stockStatus === "out" ? "#FF5252" : stockStatus === "low" ? "#FFD600" : "var(--neon-green)",
                          background: stockStatus === "out" ? "rgba(255,82,82,0.1)" : stockStatus === "low" ? "rgba(255,214,0,0.1)" : "rgba(0,230,118,0.1)",
                        }}>
                          {stockStatus === "out" ? "Out of Stock" : stockStatus === "low" ? `⚠ ${p.stock} left` : `${p.stock} in stock`}
                        </span>
                      </td>

                      {/* Skill */}
                      <td style={{ padding: "14px 16px" }}>
                        <span className={`badge ${p.skillLevel === "PRO" ? "badge-green" : p.skillLevel === "INTERMEDIATE" ? "badge-gold" : "badge-blue"}`} style={{ fontSize: 11 }}>
                          {p.skillLevel}
                        </span>
                      </td>

                      {/* Featured */}
                      <td style={{ padding: "14px 16px" }}>
                        {p.isFeatured ? (
                          <span className="badge badge-green" style={{ fontSize: 11 }}>⭐ Featured</span>
                        ) : (
                          <span style={{ color: "var(--text-muted)", fontSize: 12 }}>—</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td style={{ padding: "14px 16px" }}>
                        <div style={{ display: "flex", gap: 8 }}>
                          <Link href={`/product/${p.id}`} className="btn btn-ghost btn-sm">View</Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
