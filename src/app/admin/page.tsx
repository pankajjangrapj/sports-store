import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import SalesChart from "@/components/admin/SalesChart";
import AdminOrdersTable from "@/components/admin/AdminOrdersTable";
import AdminStatsCards from "@/components/admin/AdminStatsCards";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin – Command Center | Sports Store" };

export default async function AdminDashboard() {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== "ADMIN") redirect("/");

  let stats = { totalOrders: 0, totalRevenue: 0, pendingOrders: 0, lowStockProducts: 0, totalProducts: 0, totalUsers: 0 };
  let recentOrders: any[] = [];
  let salesData: any[] = [];
  let rtoFlags: any[] = [];

  try {
    const [orders, allOrders, lowStock, products, users, flags] = await Promise.all([
      prisma.order.findMany({ take: 10, orderBy: { createdAt: "desc" }, include: { user: { select: { name: true, email: true } }, items: { take: 1, include: { product: { select: { name: true } } } } } }),
      prisma.order.aggregate({ _sum: { total: true }, _count: true }),
      prisma.product.count({ where: { stock: { lt: 5, gt: 0 } } }),
      prisma.product.count(),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.rTOFlag.groupBy({ by: ["userId"], _count: { id: true }, having: { id: { _count: { gte: 2 } } }, take: 5, orderBy: { _count: { id: "desc" } } }),
    ]);

    const pending = await prisma.order.count({ where: { status: "PROCESSING" } });
    stats = { totalOrders: allOrders._count, totalRevenue: allOrders._sum.total || 0, pendingOrders: pending, lowStockProducts: lowStock, totalProducts: products, totalUsers: users };
    recentOrders = orders;
    rtoFlags = flags;

    // Generate last 7 days sales data
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const start = new Date(d.setHours(0,0,0,0));
      const end = new Date(d.setHours(23,59,59,999));
      const dayOrders = await prisma.order.aggregate({ where: { createdAt: { gte: start, lte: end }, status: { not: "CANCELLED" } }, _sum: { total: true }, _count: true });
      salesData.push({ date: start.toLocaleDateString("en-IN", { month: "short", day: "numeric" }), revenue: dayOrders._sum.total || 0, orders: dayOrders._count });
    }
  } catch {}

  return (
    <div className="container section">
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 40 }}>
        <div>
          <div className="badge badge-green" style={{ marginBottom: 8, display: "inline-flex" }}>🛡️ Admin Access</div>
          <h1 className="font-display" style={{ fontSize: 44 }}>Command Center</h1>
          <p style={{ color: "var(--text-secondary)" }}>Sports Store — Admin Dashboard</p>
        </div>
        <Link href="/admin/products/new" className="btn btn-primary">+ Add Product</Link>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16, marginBottom: 40 }}>
        {[
          { label: "Total Orders", value: stats.totalOrders, color: "#64B5F6", prefix: "" },
          { label: "Revenue", value: formatPrice(stats.totalRevenue), color: "var(--neon-green)", prefix: "" },
          { label: "Pending", value: stats.pendingOrders, color: "var(--stadium-gold)", prefix: "" },
          { label: "Low Stock", value: stats.lowStockProducts, color: "#FF5252", prefix: "" },
          { label: "Products", value: stats.totalProducts, color: "#E040FB", prefix: "" },
          { label: "Customers", value: stats.totalUsers, color: "#80CBC4", prefix: "" },
        ].map(({ label, value, color }) => (
          <div key={label} className="card" style={{ padding: "20px" }}>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 8 }}>{label}</p>
            <p style={{ fontSize: 28, fontWeight: 800, color }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Sales Chart */}
      {salesData.length > 0 && (
        <div className="card" style={{ padding: "28px", marginBottom: 40 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 24 }}>Revenue — Last 7 Days</h2>
          <SalesChart data={salesData} />
        </div>
      )}

      {/* Orders Table */}
      <div className="card" style={{ padding: "28px", marginBottom: 40 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700 }}>Recent Orders</h2>
          <Link href="/admin/orders" className="btn btn-outline btn-sm">View All</Link>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                {["Order ID", "Customer", "Items", "Total", "Status", "Date", "Action"].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 12px", color: "var(--text-muted)", fontWeight: 600, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                  <td style={{ padding: "12px" }}><code style={{ fontSize: 12 }}>#{order.id.slice(-8).toUpperCase()}</code></td>
                  <td style={{ padding: "12px" }}>
                    <p style={{ fontWeight: 600 }}>{order.user?.name || "—"}</p>
                    <p style={{ fontSize: 11, color: "var(--text-muted)" }}>{order.user?.email}</p>
                  </td>
                  <td style={{ padding: "12px" }}>{order.items[0]?.product?.name || "—"}</td>
                  <td style={{ padding: "12px", fontWeight: 700 }}>{formatPrice(order.total)}</td>
                  <td style={{ padding: "12px" }}>
                    <span className={`badge ${order.status === "DELIVERED" ? "badge-green" : order.status === "CANCELLED" ? "badge-red" : "badge-gold"}`}>{order.status}</span>
                  </td>
                  <td style={{ padding: "12px", color: "var(--text-muted)", fontSize: 12 }}>{new Date(order.createdAt).toLocaleDateString("en-IN")}</td>
                  <td style={{ padding: "12px" }}>
                    <Link href={`/admin/orders/${order.id}`} className="btn btn-ghost btn-sm">Manage</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* RTO Flags */}
      {rtoFlags.length > 0 && (
        <div className="card" style={{ padding: "28px", border: "1px solid rgba(255,82,82,0.2)" }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4, color: "#FF5252" }}>⚠️ RTO Risk Customers</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 20 }}>Customers who have rejected COD deliveries multiple times.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {rtoFlags.map((flag: any) => (
              <div key={flag.userId} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "rgba(255,82,82,0.05)", borderRadius: 10, border: "1px solid rgba(255,82,82,0.15)" }}>
                <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>User ID: {flag.userId}</span>
                <span className="badge badge-red">{flag._count.id} RTO flags</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
