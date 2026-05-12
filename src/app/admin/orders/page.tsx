import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import Link from "next/link";
import Image from "next/image";
import AdminOrderActions from "@/components/admin/AdminOrderActions";
import { ArrowLeft, Package } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Manage Orders — Admin" };

const statusConfig: Record<string, { color: string; bg: string }> = {
  PROCESSING: { color: "#64B5F6", bg: "rgba(100,181,246,0.1)" },
  PACKED: { color: "#FFD600", bg: "rgba(255,214,0,0.1)" },
  IN_TRANSIT: { color: "#FF80AB", bg: "rgba(255,128,171,0.1)" },
  OUT_FOR_DELIVERY: { color: "#00E676", bg: "rgba(0,230,118,0.1)" },
  DELIVERED: { color: "#00E676", bg: "rgba(0,230,118,0.1)" },
  CANCELLED: { color: "#FF5252", bg: "rgba(255,82,82,0.1)" },
  RTO: { color: "#FF5252", bg: "rgba(255,82,82,0.1)" },
};

export default async function AdminOrdersPage() {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== "ADMIN") redirect("/");

  let orders: any[] = [];
  try {
    orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true, phone: true } },
        items: {
          include: { product: { select: { name: true, images: true, brand: true } } },
        },
      },
    });
  } catch {}

  return (
    <div className="container section">
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 40 }}>
        <Link href="/admin" className="btn btn-ghost btn-icon">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <div className="badge badge-green" style={{ marginBottom: 6, display: "inline-flex" }}>
            <Package size={12} /> Admin
          </div>
          <h1 className="font-display" style={{ fontSize: 40 }}>All Orders</h1>
          <p style={{ color: "var(--text-secondary)" }}>{orders.length} orders total</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 0" }}>
          <Package size={56} style={{ color: "var(--text-muted)", marginBottom: 16 }} />
          <h3 style={{ fontSize: 22, fontWeight: 600 }}>No orders yet</h3>
          <p style={{ color: "var(--text-secondary)", marginTop: 8 }}>Orders placed by customers will appear here.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {orders.map((order) => {
            const sc = statusConfig[order.status] || statusConfig.PROCESSING;
            return (
              <div key={order.id} className="card" style={{ padding: 24 }}>
                {/* Order Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16, marginBottom: 20 }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                      <code style={{ fontSize: 15, fontWeight: 700, color: "var(--neon-green)" }}>
                        #{order.id.slice(-8).toUpperCase()}
                      </code>
                      <span style={{ padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 700, color: sc.color, background: sc.bg, border: `1px solid ${sc.color}30` }}>
                        {order.status.replace("_", " ")}
                      </span>
                    </div>
                    <p style={{ color: "var(--text-secondary)", fontSize: 13, marginTop: 4 }}>
                      {new Date(order.createdAt).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ fontSize: 22, fontWeight: 800 }}>{formatPrice(order.total)}</p>
                    <p style={{ color: "var(--text-muted)", fontSize: 12 }}>Cash on Delivery</p>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
                  {/* Customer Info */}
                  <div>
                    <p style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>Customer</p>
                    <p style={{ fontWeight: 600 }}>{order.user?.name || "—"}</p>
                    <p style={{ color: "var(--text-secondary)", fontSize: 13 }}>{order.user?.email}</p>
                    {order.user?.phone && <p style={{ color: "var(--text-secondary)", fontSize: 13 }}>{order.user.phone}</p>}
                    {order.address && (
                      <div style={{ marginTop: 10, padding: "10px 14px", background: "var(--bg-elevated)", borderRadius: 10, fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.7 }}>
                        <p style={{ fontWeight: 600, color: "var(--text-primary)" }}>{order.address.name}</p>
                        <p>{order.address.line1}{order.address.line2 ? `, ${order.address.line2}` : ""}</p>
                        <p>{order.address.city}, {order.address.state} — {order.address.pincode}</p>
                        <p>📞 {order.address.phone}</p>
                      </div>
                    )}
                  </div>

                  {/* Items */}
                  <div>
                    <p style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>
                      Items ({order.items.length})
                    </p>
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      {order.items.map((item: any) => (
                        <div key={item.id} style={{ display: "flex", gap: 12, alignItems: "center" }}>
                          <div style={{ width: 48, height: 48, borderRadius: 8, overflow: "hidden", position: "relative", flexShrink: 0, background: "var(--bg-elevated)" }}>
                            {item.product.images[0] && (
                              <Image src={item.product.images[0]} alt={item.product.name} fill style={{ objectFit: "cover" }} />
                            )}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ fontSize: 13, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.product.name}</p>
                            <p style={{ fontSize: 12, color: "var(--text-muted)" }}>Qty: {item.quantity} × {formatPrice(item.price)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ marginTop: 20, paddingTop: 20, borderTop: "1px solid var(--border-subtle)" }}>
                  <AdminOrderActions orderId={order.id} currentStatus={order.status} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
