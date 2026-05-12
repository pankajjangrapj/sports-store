import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";
import { Package, Heart, User, ChevronRight, Clock, CheckCircle, Truck, Home } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "My Locker – Dashboard" };

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  PROCESSING: { label: "Processing", color: "#64B5F6", icon: Clock },
  PACKED: { label: "Packed", color: "var(--stadium-gold)", icon: Package },
  IN_TRANSIT: { label: "In Transit", color: "#FF80AB", icon: Truck },
  OUT_FOR_DELIVERY: { label: "Out for Delivery", color: "var(--neon-green)", icon: Truck },
  DELIVERED: { label: "Delivered", color: "var(--neon-green)", icon: CheckCircle },
  CANCELLED: { label: "Cancelled", color: "#FF5252", icon: Home },
  RTO: { label: "Returned", color: "#FF5252", icon: Home },
};

const statusOrder = ["PROCESSING", "PACKED", "IN_TRANSIT", "OUT_FOR_DELIVERY", "DELIVERED"];

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/");

  const userId = (session.user as any).id;
  let orders: any[] = [];

  try {
    orders = await prisma.order.findMany({
      where: { userId },
      include: { items: { include: { product: { select: { name: true, images: true } } }, take: 3 } },
      orderBy: { createdAt: "desc" },
      take: 10,
    });
  } catch {}

  return (
    <div className="container section">
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 48 }}>
        <div style={{ width: 72, height: 72, borderRadius: "50%", background: "var(--gradient-neon)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 32, color: "#000", flexShrink: 0 }}>
          {(session.user?.name || "U")[0].toUpperCase()}
        </div>
        <div>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Welcome back,</p>
          <h1 className="font-display" style={{ fontSize: 40 }}>{session.user?.name || "Athlete"}</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>{session.user?.email}</p>
        </div>
      </div>

      {/* Quick Links */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16, marginBottom: 48 }}>
        {[
          { href: "/dashboard/orders", icon: Package, label: "My Orders", count: orders.length },
          { href: "/dashboard/wishlist", icon: Heart, label: "Wishlist", count: 0 },
          { href: "/dashboard/profile", icon: User, label: "Profile", count: null },
        ].map(({ href, icon: Icon, label, count }) => (
          <Link key={href} href={href} className="card" style={{ padding: "20px", textDecoration: "none", display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: "var(--bg-elevated)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon size={22} style={{ color: "var(--neon-green)" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <p style={{ fontWeight: 600 }}>{label}</p>
              {count !== null && <span className="badge badge-green">{count}</span>}
              <ChevronRight size={16} style={{ color: "var(--text-muted)" }} />
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Orders */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 className="font-display" style={{ fontSize: 32 }}>Recent Orders</h2>
          <Link href="/dashboard/orders" className="btn btn-outline btn-sm">View All</Link>
        </div>

        {orders.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <Package size={56} style={{ color: "var(--text-muted)", marginBottom: 16 }} />
            <h3 style={{ fontSize: 20, fontWeight: 600 }}>No orders yet</h3>
            <p style={{ color: "var(--text-secondary)", marginTop: 8, marginBottom: 24 }}>Start shopping and your orders will appear here.</p>
            <Link href="/products" className="btn btn-primary">Browse Products</Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {orders.map((order) => {
              const statusCfg = statusConfig[order.status] || statusConfig.PROCESSING;
              const StatusIcon = statusCfg.icon;
              const currentStep = statusOrder.indexOf(order.status);
              const canCancel = ["PROCESSING", "PACKED"].includes(order.status);

              return (
                <div key={order.id} className="card" style={{ padding: "24px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
                    <div>
                      <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 4 }}>Order #{order.id.slice(-8).toUpperCase()}</p>
                      <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>{new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div className="badge" style={{ background: `${statusCfg.color}15`, color: statusCfg.color, border: `1px solid ${statusCfg.color}30` }}>
                        <StatusIcon size={12} /> {statusCfg.label}
                      </div>
                      <span style={{ fontWeight: 700 }}>{formatPrice(order.total)}</span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {!["CANCELLED", "RTO"].includes(order.status) && (
                    <div style={{ marginBottom: 20 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                        {statusOrder.map((s, i) => (
                          <div key={s} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, flex: 1 }}>
                            <div style={{ width: 24, height: 24, borderRadius: "50%", background: i <= currentStep ? "var(--neon-green)" : "var(--bg-elevated)", border: `2px solid ${i <= currentStep ? "var(--neon-green)" : "var(--border-default)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: i <= currentStep ? "#000" : "var(--text-muted)", zIndex: 1, position: "relative" }}>
                              {i < currentStep ? "✓" : i + 1}
                            </div>
                            <p style={{ fontSize: 10, color: i <= currentStep ? "var(--text-primary)" : "var(--text-muted)", textAlign: "center", whiteSpace: "nowrap" }}>
                              {s === "PROCESSING" ? "Ordered" : s === "IN_TRANSIT" ? "Transit" : s === "OUT_FOR_DELIVERY" ? "Out for Del." : s.charAt(0) + s.slice(1).toLowerCase()}
                            </p>
                          </div>
                        ))}
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${Math.max(0, (currentStep / (statusOrder.length - 1)) * 100)}%` }} />
                      </div>
                    </div>
                  )}

                  {/* Items preview */}
                  <div style={{ display: "flex", gap: 8 }}>
                    {order.items.map((item: any) => (
                      <div key={item.id} style={{ width: 52, height: 52, borderRadius: 8, overflow: "hidden", position: "relative", border: "1px solid var(--border-subtle)", background: "var(--bg-elevated)" }}>
                        <Image src={item.product.images[0] || ""} alt={item.product.name} fill style={{ objectFit: "cover" }} />
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <div style={{ width: 52, height: 52, borderRadius: 8, background: "var(--bg-elevated)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 600, color: "var(--text-muted)" }}>
                        +{order._count?.items - 3}
                      </div>
                    )}
                  </div>

                  {canCancel && (
                    <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--border-subtle)" }}>
                      <CancelOrderButton orderId={order.id} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function CancelOrderButton({ orderId }: { orderId: string }) {
  return (
    <form action={async () => {
      "use server";
      await prisma.order.update({ where: { id: orderId }, data: { status: "CANCELLED" } });
      await prisma.orderItem.findMany({ where: { orderId } }).then(async (items) => {
        for (const item of items) {
          await prisma.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
        }
      });
    }}>
      <button type="submit" className="btn btn-secondary btn-sm" style={{ color: "#FF5252", borderColor: "rgba(255,82,82,0.3)" }}>
        Cancel Order
      </button>
    </form>
  );
}
