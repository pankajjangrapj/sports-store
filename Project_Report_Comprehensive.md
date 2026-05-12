
# PROJECT REPORT
## SPORTS STORE E-COMMERCE PLATFORM

---

## DECLARATION
I hereby declare that this project report entitled "Sports Store E-Commerce Platform" is an authentic record of my own work carried out as a requirement for the completion of my degree/project.

## ACKNOWLEDGEMENT
I would like to express my special thanks of gratitude to my mentors and the open-source community who gave me the golden opportunity to do this wonderful project on the topic "Sports Store E-Commerce Platform", which also helped me in doing a lot of Research and I came to know about so many new things.

---

## CHAPTER 1: INTRODUCTION

### 1.1 Overview
The advent of the internet has revolutionized the way business is conducted. E-commerce has grown exponentially over the past decade. The "Sports Store" is a comprehensive, scalable, and highly performant e-commerce web application specifically designed for sports enthusiasts. It provides a seamless shopping experience for buying sports equipment, apparel, and accessories.

### 1.2 Problem Statement
Traditional brick-and-mortar sports stores have limitations regarding inventory space and geographical reach. Generic e-commerce platforms, on the other hand, often lack the specialized filtering and categorization required by sports professionals and enthusiasts (e.g., filtering by "Skill Level" or specific racket grip sizes). Furthermore, the Indian e-commerce market faces unique challenges such as a high reliance on Cash on Delivery (COD) and the associated risks of Return to Origin (RTO). There is a need for a niche platform that addresses these specific requirements while providing a premium, native-app-like user experience on the web.

### 1.3 Objectives
1. To develop a specialized e-commerce platform for sports equipment.
2. To implement a robust, scalable backend using Next.js Server Actions and Prisma ORM.
3. To design a responsive, mobile-first frontend using Tailwind CSS.
4. To streamline the checkout process with a focus on Cash on Delivery and phone number validation.
5. To build a comprehensive Admin Dashboard for managing products, orders, and identifying RTO risks.
6. To ensure high performance and SEO optimization through Server-Side Rendering (SSR).

### 1.4 Scope of the Project
The project encompasses the entire software development life cycle, from requirement analysis to deployment. It covers the frontend user interface, backend API development, database design, authentication mechanisms, state management for the shopping cart, and an administrative control panel.

---

## CHAPTER 2: LITERATURE REVIEW AND TECHNOLOGY STACK

### 2.1 Next.js 14 & React 18
Next.js is a React framework that enables several extra features, including server-side rendering and generating static websites. React is a JavaScript library for building user interfaces. The introduction of React Server Components (RSC) in Next.js 14 represents a paradigm shift in how web applications are built, allowing components to render exclusively on the server, thereby reducing the JavaScript bundle size sent to the client and vastly improving performance metrics like First Contentful Paint (FCP) and Time to Interactive (TTI).

### 2.2 Prisma ORM & PostgreSQL
Prisma is a next-generation Object-Relational Mapper (ORM) for Node.js and TypeScript. It consists of Prisma Client, Prisma Migrate, and Prisma Studio. Prisma provides a type-safe database access layer, which significantly reduces runtime errors. PostgreSQL is a powerful, open-source object-relational database system known for reliability, feature robustness, and performance. The combination of Prisma and PostgreSQL provides a solid, scalable data foundation for the e-commerce platform.

### 2.3 Tailwind CSS
Tailwind CSS is a utility-first CSS framework for rapidly building custom user interfaces. Unlike traditional CSS frameworks like Bootstrap, Tailwind does not provide pre-designed components. Instead, it provides low-level utility classes that let developers build completely custom designs without ever leaving their HTML/JSX.

### 2.4 Zustand
Zustand is a small, fast, and scalable bearbones state-management solution using simplified flux principles. It has a comfy API based on hooks, isn't boilerplatey or opinionated. In this project, Zustand is used to manage the global state of the shopping cart, providing optimistic UI updates and persisting the cart data across sessions.

### 2.5 NextAuth.js
NextAuth.js is a complete open-source authentication solution for Next.js applications. It is designed from the ground up to support Next.js and Serverless. It provides built-in support for many popular sign-in services (Google, Apple, GitHub) and handles session management securely using JSON Web Tokens (JWT).

---

## CHAPTER 3: SYSTEM ANALYSIS AND DESIGN

### 3.1 Requirement Analysis
The system requirements were gathered and categorized into functional and non-functional requirements. Functional requirements include user browsing, cart management, checkout, and admin operations. Non-functional requirements include performance (sub-2-second load times), security (password hashing, protected routes), and scalability.

### 3.2 System Architecture
The application follows a monolithic, full-stack architecture orchestrated by Next.js.
1. **Presentation Layer**: React Components (Server and Client).
2. **Business Logic Layer**: Next.js API Routes and Server Actions.
3. **Data Access Layer**: Prisma Client.
4. **Data Storage**: PostgreSQL Database.

### 3.3 Database Design (Entity Relationship)
The database is heavily normalized to ensure data integrity.
- **User**: Stores authentication details, roles (ADMIN, CUSTOMER), and preferences.
- **Product**: Stores details like name, price, MRP, stock, images, and skill level.
- **Category**: Groups products (e.g., Cricket, Football).
- **Order & OrderItem**: Manages the transactional data of purchases.
- **CartItem**: Manages persistent shopping cart sessions.
- **RTOFlag**: Tracks instances where customers reject Cash on Delivery orders.

---

## CHAPTER 4: IN-DEPTH EXPLANATION OF MAJOR CONCEPTS AND FUNCTIONALITY

### 4.1 Server-Side Rendering (SSR) and Next.js Architecture
The core architectural decision for this e-commerce platform relies heavily on Next.js 14 and its App Router paradigm. Unlike traditional Single Page Applications (SPAs) built with vanilla React—where a blank HTML shell is sent to the client and JavaScript handles all rendering—Server-Side Rendering (SSR) preemptively renders the HTML on the server.
In an e-commerce context, this is critical for two main reasons: Search Engine Optimization (SEO) and perceived performance. When search engine web crawlers index a product page, they immediately receive fully formed HTML containing the product title, description, and metadata. In our application, dynamic routes like `/product/[slug]` utilize Server Components to directly query the Prisma database without exposing API endpoints to the client. This eliminates the traditional loading spinner waterfall, as the client receives a fully populated page instantly. The use of React Server Components (RSC) further optimizes the bundle size by keeping heavy dependencies (like database drivers and complex formatting libraries) strictly on the server.

### 4.2 Global State Management via Zustand
Managing the shopping cart state is a complex requirement in any e-commerce application. While the React Context API is sufficient for simple theme toggling, it causes unnecessary re-renders across the component tree when dealing with highly mutable state like a shopping cart. Redux, while powerful, introduces significant boilerplate.
Zustand was selected as the state management library for its minimalistic, hook-based approach. The cart state (`src/components/cart-store.ts`) maintains the array of items, calculates the subtotal, applies discounts, and manages quantities. A critical feature of our Zustand implementation is the `persist` middleware. This middleware automatically serializes the cart state into the browser's `localStorage`. If a user adds an item to their cart and closes the browser tab, the item remains in the cart upon their return. This drastically reduces cart abandonment rates. Furthermore, Zustand allows us to perform "optimistic updates," where the UI reacts instantly to user input (like incrementing quantity) while background processes sync the state with the server if necessary.

### 4.3 Database Transactions and Concurrency Control
A major challenge in e-commerce platforms is handling high-concurrency inventory changes, particularly during the checkout phase. If two users attempt to purchase the last unit of a product simultaneously, a naive implementation might oversell the product, leading to order fulfillment failures.
To solve this, the application leverages Prisma's Interactive Transactions (`$transaction`). When an order is placed, the system locks the specific product rows and performs an atomic decrement of the stock counter. If the stock falls below zero during this transaction, Prisma throws an error, the entire transaction is rolled back, and the user is gracefully informed that the item is out of stock. This ensures Absolute Data Integrity and prevents race conditions. This is particularly crucial in the Cash on Delivery (COD) model implemented here, where stock reservation happens immediately upon order confirmation rather than after payment gateway validation.

### 4.4 Role-Based Access Control (RBAC) and Security
Security is paramount. The platform utilizes NextAuth.js for session management, utilizing secure, HTTP-only JSON Web Tokens (JWT). However, authentication (knowing who the user is) is only the first step; authorization (knowing what the user is allowed to do) is equally important.
The application implements strict Role-Based Access Control (RBAC). The database schema assigns a `Role` Enum (either `CUSTOMER` or `ADMIN`) to every user. The NextAuth callbacks are configured to inject this role directly into the JWT.
To protect the Admin Command Center (`/admin/*`), a Next.js Edge Middleware (`src/proxy.ts`) intercepts every incoming request. Before the request even hits the Next.js routing engine, the middleware extracts the JWT and verifies the role. If a `CUSTOMER` attempts to access the admin panel, they are instantly redirected to the homepage. This perimeter defense ensures that sensitive administrative functionalities—such as viewing revenue, altering stock, or updating order statuses—are completely inaccessible to unauthorized actors. Furthermore, every backend API route under `/api/admin/*` performs a secondary validation check to prevent Direct Object Reference vulnerabilities via tools like Postman or cURL.

### 4.5 Return to Origin (RTO) Risk Mitigation
In the Indian e-commerce landscape, Cash on Delivery (COD) is the dominant payment method. However, COD introduces the severe risk of Return to Origin (RTO), where a customer refuses to accept the delivery, resulting in reverse logistics costs for the merchant.
To combat this, the Sports Store platform introduces an innovative RTO Flagging system. Within the Admin Command Center, administrators can monitor order fulfillment statuses (Processing -> Packed -> In Transit -> Out for Delivery). If a delivery fails because the customer rejected it, the admin marks the order as "RTO". This action triggers a database event that creates a permanent `RTOFlag` record associated with that user's account. Subsequent orders placed by this user will display a prominent warning badge in the Admin dashboard, allowing the merchant to manually verify the order via a phone call before shipping, or potentially restrict COD privileges for chronic offenders.

---

## CHAPTER 5: IMPLEMENTATION DETAILS

### 5.1 Frontend Implementation
The frontend is built using the App Router. The `src/app` directory dictates the routing structure.
- **Home Page**: Features a hero section, category grid, and featured products.
- **Product Listing**: Utilizes SSR to fetch products and apply filters via URL search parameters.
- **Product Detail**: Displays comprehensive information, image galleries, and an "Add to Cart" interface.

### 4.2 Backend Implementation
Backend logic is distributed between API routes (`/api/...`) and server-side logic embedded within Server Components.
- **Order Processing**: The checkout flow invokes an API route that uses Prisma interactive transactions to ensure stock is atomically decremented only if sufficient quantity exists.
- **Authentication Guard**: A Next.js Middleware (`src/proxy.ts`) intercepts requests to protected routes, verifying JWTs at the edge before allowing access to the dashboard or admin panels.

---

## CHAPTER 5: TESTING AND DEPLOYMENT

### 5.1 Testing Strategies
- **Unit Testing**: Ensuring individual utility functions (like discount calculation) work correctly.
- **Integration Testing**: Verifying the interaction between the frontend checkout form and the backend order processing API.
- **End-to-End (E2E) Testing**: Simulating a user's journey from browsing to adding to cart, to final checkout.

### 5.2 Deployment
The application is designed to be deployed on Vercel, which provides native, seamless support for Next.js features like Server Components, Edge Middleware, and Image Optimization. The PostgreSQL database is hosted on Neon, providing a serverless, scalable database backend.

---

## CHAPTER 6: CONCLUSION AND FUTURE SCOPE

### 6.1 Conclusion
The Sports Store e-commerce platform successfully demonstrates the power of the modern web stack. By leveraging Next.js 14, Prisma, and Tailwind CSS, the project achieves a high degree of performance, maintainability, and aesthetic appeal. The specialized focus on sports equipment, combined with tailored features like skill-level filtering and RTO tracking, sets it apart from generic solutions.

### 6.2 Future Enhancements
1. **AI-Powered Search**: Integrating semantic search using vector embeddings.
2. **Payment Gateway Integration**: Adding support for UPI, Credit Cards, and Net Banking via Razorpay/Stripe.
3. **Real-time Notifications**: Implementing WebSockets for instant order status updates.
4. **Mobile Application**: Developing a companion mobile app using React Native, utilizing the existing API infrastructure.

---

## APPENDIX A: EXTENSIVE SOURCE CODE DOCUMENTATION
The following sections contain the complete, unabridged source code for the core modules of the Sports Store platform. This exhaustive documentation serves as a reference for the system's internal workings, architectural patterns, and specific implementation details.

\n\n### File: src\app\about\page.tsx\n\n```tsx\nimport Image from "next/image";
import Link from "next/link";
import { ArrowRight, Target, Shield, Zap } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us — Sports Store",
  description: "Learn about India's premier sports equipment marketplace.",
};

const values = [
  { icon: Target, title: "Precision Gear", desc: "We source only authentic, professional-grade equipment." },
  { icon: Shield, title: "100% Genuine", desc: "Every product is verified and guaranteed authentic." },
  { icon: Zap, title: "Fast Delivery", desc: "Lightning fast shipping across the country." },
];

export default function AboutPage() {
  return (
    <div className="container section">
      {/* Hero Section */}
      <div style={{ textAlign: "center", maxWidth: 800, margin: "0 auto 80px" }}>
        <h1 className="font-display" style={{ fontSize: "clamp(40px, 6vw, 64px)", lineHeight: 1.1, marginBottom: 24 }}>
          Equipping athletes for <span className="text-gradient">greatness.</span>
        </h1>
        <p style={{ fontSize: 18, color: "var(--text-secondary)", lineHeight: 1.6 }}>
          Founded in 2026, Sports Store was built with a single mission: to provide athletes of all skill levels with access to premium, authentic sports gear without the hassle.
        </p>
      </div>

      {/* Image Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20, marginBottom: 80, height: 400 }}>
        <div style={{ position: "relative", borderRadius: 24, overflow: "hidden" }}>
          <Image src="https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1200&auto=format&fit=crop&q=80" alt="Athletes" fill style={{ objectFit: "cover" }} />
        </div>
        <div style={{ display: "grid", gridTemplateRows: "1fr 1fr", gap: 20 }}>
          <div style={{ position: "relative", borderRadius: 24, overflow: "hidden" }}>
            <Image src="https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=800&auto=format&fit=crop&q=80" alt="Training" fill style={{ objectFit: "cover" }} />
          </div>
          <div style={{ background: "var(--bg-elevated)", borderRadius: 24, padding: 32, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <h3 className="font-display" style={{ fontSize: 32, color: "var(--neon-green)" }}>100K+</h3>
            <p style={{ color: "var(--text-secondary)", fontWeight: 600 }}>Happy Athletes</p>
          </div>
        </div>
      </div>

      {/* Our Values */}
      <div style={{ marginBottom: 80 }}>
        <h2 className="font-display" style={{ fontSize: 40, textAlign: "center", marginBottom: 40 }}>Our Core Values</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 32 }}>
          {values.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card" style={{ padding: 40, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ width: 64, height: 64, borderRadius: 16, background: "rgba(0,230,118,0.1)", color: "var(--neon-green)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24 }}>
                <Icon size={32} />
              </div>
              <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>{title}</h3>
              <p style={{ color: "var(--text-secondary)", lineHeight: 1.6 }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="card" style={{ padding: "60px 40px", textAlign: "center", background: "linear-gradient(145deg, var(--bg-elevated) 0%, var(--bg-secondary) 100%)" }}>
        <h2 className="font-display" style={{ fontSize: 36, marginBottom: 16 }}>Ready to upgrade your game?</h2>
        <p style={{ color: "var(--text-secondary)", marginBottom: 32, maxWidth: 500, margin: "0 auto 32px" }}>
          Explore our massive catalogue of premium sports equipment and apparel.
        </p>
        <Link href="/products" className="btn btn-primary btn-lg" style={{ padding: "0 40px" }}>
          Shop Now <ArrowRight size={18} />
        </Link>
      </div>
    </div>
  );
}
\n```\n\n\n### File: src\app\admin\orders\page.tsx\n\n```tsx\nimport { auth } from "@/lib/auth";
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
\n```\n\n\n### File: src\app\admin\page.tsx\n\n```tsx\nimport { auth } from "@/lib/auth";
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
\n```\n\n\n### File: src\app\admin\products\new\page.tsx\n\n```tsx\n"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Package, Plus, X, Upload, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { showToast } from "@/components/ui/Toaster";

const productSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  brand: z.string().min(2, "Brand is required"),
  sport: z.string().min(2, "Sport is required"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  price: z.string().min(1, "Price is required"),
  mrp: z.string().min(1, "MRP is required"),
  stock: z.string().min(1, "Stock is required"),
  skillLevel: z.enum(["BEGINNER", "INTERMEDIATE", "PRO"]),
  isFeatured: z.boolean().default(false),
  images: z.string().min(10, "At least one image URL is required"),
  features: z.string().optional(),
  tags: z.string().optional(),
});

type ProductForm = z.infer<typeof productSchema>;

const sportOptions = ["Cricket", "Football", "Tennis", "Basketball", "Running", "Badminton", "Swimming", "Cycling"];

export default function AddProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors }, watch } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: { skillLevel: "BEGINNER" as const, isFeatured: false },
  });

  const onSubmit = async (data: ProductForm) => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          price: parseFloat(data.price),
          mrp: parseFloat(data.mrp),
          stock: parseInt(data.stock),
          images: data.images.split("\n").map((s) => s.trim()).filter(Boolean),
          features: data.features ? data.features.split("\n").map((s) => s.trim()).filter(Boolean) : [],
          tags: data.tags ? data.tags.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean) : [],
          slug: data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + Date.now(),
        }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to create product");
      showToast({ type: "success", title: "Product created!", message: data.name });
      router.push("/admin");
    } catch (err: any) {
      showToast({ type: "error", title: err.message });
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "input";
  const errorClass = "text-red-400 text-xs mt-1";

  return (
    <div className="container section">
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 40 }}>
        <Link href="/admin" className="btn btn-ghost btn-icon">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <div className="badge badge-green" style={{ marginBottom: 6, display: "inline-flex" }}>
            <Package size={12} /> Admin
          </div>
          <h1 className="font-display" style={{ fontSize: 40 }}>Add New Product</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 32, alignItems: "start" }}>
          {/* Left Column */}
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>

            {/* Basic Info */}
            <div className="card" style={{ padding: 28 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Basic Information</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <label className="label" htmlFor="name">Product Name *</label>
                  <input id="name" className={inputClass} placeholder="e.g. SS Ton Master 5000 Cricket Bat" {...register("name")} />
                  {errors.name && <p className={errorClass}>{errors.name.message}</p>}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label className="label" htmlFor="brand">Brand *</label>
                    <input id="brand" className={inputClass} placeholder="e.g. SS, Nike, Wilson" {...register("brand")} />
                    {errors.brand && <p className={errorClass}>{errors.brand.message}</p>}
                  </div>
                  <div>
                    <label className="label" htmlFor="sport">Sport *</label>
                    <select id="sport" className={inputClass} {...register("sport")}>
                      <option value="">Select sport...</option>
                      {sportOptions.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    {errors.sport && <p className={errorClass}>{errors.sport.message}</p>}
                  </div>
                </div>

                <div>
                  <label className="label" htmlFor="description">Description *</label>
                  <textarea
                    id="description"
                    className={inputClass}
                    rows={4}
                    placeholder="Describe the product in detail..."
                    style={{ resize: "vertical" }}
                    {...register("description")}
                  />
                  {errors.description && <p className={errorClass}>{errors.description.message}</p>}
                </div>
              </div>
            </div>

            {/* Images */}
            <div className="card" style={{ padding: 28 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Product Images</h2>
              <p style={{ color: "var(--text-secondary)", fontSize: 13, marginBottom: 16 }}>
                Paste image URLs (one per line). Use Unsplash, Pexels, or any direct image URL.
              </p>
              <div>
                <label className="label" htmlFor="images">Image URLs * (one per line)</label>
                <textarea
                  id="images"
                  className={inputClass}
                  rows={4}
                  placeholder={"https://images.unsplash.com/photo-xxx\nhttps://images.unsplash.com/photo-yyy"}
                  style={{ resize: "vertical", fontFamily: "monospace", fontSize: 13 }}
                  {...register("images")}
                />
                {errors.images && <p className={errorClass}>{errors.images.message}</p>}
              </div>
            </div>

            {/* Features & Tags */}
            <div className="card" style={{ padding: 28 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Additional Details</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <label className="label" htmlFor="features">Key Features (one per line)</label>
                  <textarea
                    id="features"
                    className={inputClass}
                    rows={3}
                    placeholder={"Full cane handle\nEnglish Willow Grade 1\nOil finished"}
                    style={{ resize: "vertical" }}
                    {...register("features")}
                  />
                </div>
                <div>
                  <label className="label" htmlFor="tags">Tags (comma-separated)</label>
                  <input id="tags" className={inputClass} placeholder="cricket, bat, beginner, ss" {...register("tags")} />
                  <p style={{ color: "var(--text-muted)", fontSize: 12, marginTop: 4 }}>Used for search indexing</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20, position: "sticky", top: 88 }}>

            {/* Pricing */}
            <div className="card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Pricing & Stock</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <label className="label" htmlFor="price">Selling Price (₹) *</label>
                  <input id="price" type="number" step="0.01" className={inputClass} placeholder="999" {...register("price")} />
                  {errors.price && <p className={errorClass}>{errors.price.message}</p>}
                </div>
                <div>
                  <label className="label" htmlFor="mrp">MRP / Original Price (₹) *</label>
                  <input id="mrp" type="number" step="0.01" className={inputClass} placeholder="1499" {...register("mrp")} />
                  {errors.mrp && <p className={errorClass}>{errors.mrp.message}</p>}
                </div>
                <div>
                  <label className="label" htmlFor="stock">Stock Quantity *</label>
                  <input id="stock" type="number" className={inputClass} placeholder="50" {...register("stock")} />
                  {errors.stock && <p className={errorClass}>{errors.stock.message}</p>}
                </div>
              </div>
            </div>

            {/* Skill Level */}
            <div className="card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Skill Level</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {(["BEGINNER", "INTERMEDIATE", "PRO"] as const).map((level) => (
                  <label key={level} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", padding: "10px 14px", borderRadius: 10, border: `1.5px solid ${watch("skillLevel") === level ? "var(--neon-green)" : "var(--border-default)"}`, background: watch("skillLevel") === level ? "rgba(0,230,118,0.06)" : "transparent", transition: "all 0.2s" }}>
                    <input type="radio" value={level} {...register("skillLevel")} style={{ accentColor: "var(--neon-green)" }} />
                    <span style={{ fontWeight: 600, fontSize: 14, color: watch("skillLevel") === level ? "var(--neon-green)" : "var(--text-primary)" }}>
                      {level === "BEGINNER" ? "🟦 Beginner" : level === "INTERMEDIATE" ? "🟨 Intermediate" : "🟩 Pro / Elite"}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Featured Toggle */}
            <div className="card" style={{ padding: 24 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }}>
                <input type="checkbox" {...register("isFeatured")} style={{ width: 20, height: 20, accentColor: "var(--neon-green)" }} id="isFeatured" />
                <div>
                  <p style={{ fontWeight: 700 }}>Feature on Homepage</p>
                  <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>Show in the "Featured Gear" section</p>
                </div>
              </label>
            </div>

            {/* Submit */}
            <button type="submit" className="btn btn-primary btn-lg" style={{ width: "100%" }} disabled={loading} id="submit-product-btn">
              {loading ? "Creating Product..." : <><Plus size={18} /> Create Product</>}
            </button>
            <Link href="/admin" className="btn btn-outline" style={{ width: "100%", textAlign: "center" }}>
              Cancel
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
}
\n```\n\n\n### File: src\app\admin\products\page.tsx\n\n```tsx\nimport { auth } from "@/lib/auth";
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
\n```\n\n\n### File: src\app\api\admin\orders\[id]\route.ts\n\n```ts\n// Admin Order Status Update API
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";
import { notifyOrderStatusChange } from "@/lib/notifications";

async function requireAdmin(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) return false;
  const role = (token as any).role;
  return role === "ADMIN" || role === "STAFF";
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const { status } = body;

  const validStatuses = ["PROCESSING", "PACKED", "IN_TRANSIT", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "RTO"];
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  try {
    const order = await prisma.order.findUnique({
      where: { id },
      include: { user: { select: { name: true, email: true, phone: true } }, items: { take: 1, include: { product: { select: { name: true } } } } },
    });

    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

    // Prevent updates on already delivered/cancelled orders
    if (["DELIVERED", "CANCELLED"].includes(order.status) && order.status !== status) {
      return NextResponse.json({ error: `Cannot change status of a ${order.status} order` }, { status: 400 });
    }

    // If cancelling, restock items
    if (status === "CANCELLED" && order.status !== "CANCELLED") {
      const items = await prisma.orderItem.findMany({ where: { orderId: id } });
      for (const item of items) {
        await prisma.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }

    // If flagging as RTO, create an RTOFlag record
    if (status === "RTO") {
      await prisma.rTOFlag.create({
        data: { userId: order.userId, orderId: id, reason: "COD delivery rejected" },
      });
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: { status },
    });

    // Trigger mock notification
    notifyOrderStatusChange({
      orderId: id,
      status,
      customerName: order.user?.name || "Customer",
      customerEmail: order.user?.email || "",
      customerPhone: order.user?.phone || "",
      total: order.total,
      firstItem: order.items[0]?.product?.name || "your order",
    });

    return NextResponse.json({ success: true, order: updatedOrder });
  } catch (err) {
    console.error("Order update error:", err);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  try {
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, email: true, phone: true } },
        items: { include: { product: { select: { name: true, images: true, brand: true } } } },
      },
    });
    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    return NextResponse.json({ order });
  } catch {
    return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 });
  }
}
\n```\n\n\n### File: src\app\api\admin\products\route.ts\n\n```ts\n// Admin Products API — create/list products (Admin only)
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";

async function requireAdmin(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) return false;
  const role = (token as any).role;
  return role === "ADMIN" || role === "STAFF";
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const { name, slug, brand, sport, description, price, mrp, stock, skillLevel, isFeatured, images, features, tags } = body;

  if (!name || !slug || !brand || !sport || !description || !price || !mrp) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  if (price > mrp) {
    return NextResponse.json({ error: "Selling price cannot be greater than MRP" }, { status: 400 });
  }

  try {
    const product = await prisma.product.create({
      data: {
        name,
        slug,
        brand,
        sport,
        description,
        price: parseFloat(price),
        mrp: parseFloat(mrp),
        stock: parseInt(stock) || 0,
        skillLevel: skillLevel || "BEGINNER",
        isFeatured: isFeatured || false,
        images: images || [],
        features: features || [],
        tags: tags || [],
      },
    });
    return NextResponse.json({ success: true, product }, { status: 201 });
  } catch (err: any) {
    if (err.code === "P2002") {
      return NextResponse.json({ error: "A product with this name/slug already exists" }, { status: 409 });
    }
    console.error("Admin create product error:", err);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, brand: true, sport: true, price: true, stock: true, isFeatured: true, skillLevel: true, images: true, createdAt: true },
    });
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}
\n```\n\n\n### File: src\app\api\auth\register\route.ts\n\n```ts\n// Register API route
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const hash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { name, email, password: hash, role: "CUSTOMER" },
    });

    return NextResponse.json({ success: true, userId: user.id }, { status: 201 });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
\n```\n\n\n### File: src\app\api\auth\[...nextauth]\route.ts\n\n```ts\nimport { handlers } from "@/lib/auth";
export const { GET, POST } = handlers;
\n```\n\n\n### File: src\app\api\orders\route.ts\n\n```ts\n// Orders API - Place order with inventory reservation
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { items, total, address } = body;

  if (!items?.length || !total || !address) {
    return NextResponse.json({ error: "Invalid order data" }, { status: 400 });
  }

  try {
    // Use a transaction to reserve stock atomically
    const order = await prisma.$transaction(async (tx) => {
      // Check & reserve stock for each item
      for (const item of items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          select: { id: true, stock: true, name: true },
        });
        if (!product) throw new Error(`Product not found`);
        if (product.stock < item.quantity) throw new Error(`Insufficient stock for ${product.name}`);

        // Decrement stock
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      // Create the order
      const userId = (session.user as any).id;
      const newOrder = await tx.order.create({
        data: {
          userId,
          total,
          address,
          status: "PROCESSING",
          items: {
            create: items.map((item: any) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
              variant: item.variant,
            })),
          },
        },
      });

      return newOrder;
    });

    return NextResponse.json({ success: true, orderId: order.id }, { status: 201 });
  } catch (err: any) {
    console.error("Order error:", err);
    return NextResponse.json({ error: err.message || "Failed to place order" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  const isAdmin = (session.user as any).role === "ADMIN";

  try {
    const orders = await prisma.order.findMany({
      where: isAdmin ? {} : { userId },
      include: { items: { include: { product: { select: { name: true, images: true } } } }, user: { select: { name: true, email: true, phone: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ orders });
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}
\n```\n\n\n### File: src\app\api\products\route.ts\n\n```ts\n// Products API route - server-side data fetching
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const sport = searchParams.get("sport");
  const brand = searchParams.get("brand");
  const minPrice = searchParams.get("minPrice");
  const maxPrice = searchParams.get("maxPrice");
  const skillLevel = searchParams.get("skillLevel");
  const minDiscount = searchParams.get("minDiscount");
  const featured = searchParams.get("featured");
  const search = searchParams.get("search");
  const sort = searchParams.get("sort") || "createdAt_desc";
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "12");
  const skip = (page - 1) * limit;

  try {
    const where: any = {};
    if (sport) where.sport = { equals: sport, mode: "insensitive" };
    if (brand) where.brand = { in: brand.split(",") };
    if (skillLevel) where.skillLevel = { in: skillLevel.split(",") };
    if (featured === "true") where.isFeatured = true;
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }
    if (minDiscount) {
      // Only works by calculating on application side - use raw filter
      where.AND = [
        {
          mrp: {
            gt: prisma.product.fields.price,
          }
        }
      ];
    }
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { brand: { contains: search, mode: "insensitive" } },
        { sport: { contains: search, mode: "insensitive" } },
        { tags: { has: search.toLowerCase() } },
      ];
    }

    const orderBy: any = {};
    if (sort === "price_asc") orderBy.price = "asc";
    else if (sort === "price_desc") orderBy.price = "desc";
    else if (sort === "name_asc") orderBy.name = "asc";
    else orderBy.createdAt = "desc";

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        select: {
          id: true,
          name: true,
          slug: true,
          brand: true,
          sport: true,
          price: true,
          mrp: true,
          stock: true,
          images: true,
          skillLevel: true,
          isFeatured: true,
          variants: true,
        },
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({ products, total, page, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    console.error("Products API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
\n```\n\n\n### File: src\app\category\[sport]\loading.tsx\n\n```tsx\nexport default function CategoryLoading() {
  return (
    <div className="container section">
      <div style={{ marginBottom: 40 }}>
        <div className="skeleton" style={{ width: 60, height: 48, marginBottom: 12 }} />
        <div className="skeleton" style={{ width: 280, height: 52, marginBottom: 8 }} />
        <div className="skeleton" style={{ width: 200, height: 20 }} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 32 }}>
        <div className="card" style={{ padding: 20 }}>
          {[1,2,3,4].map((i) => (
            <div key={i} style={{ marginBottom: 20 }}>
              <div className="skeleton" style={{ width: "60%", height: 16, marginBottom: 12 }} />
              {[1,2,3].map((j) => (
                <div key={j} className="skeleton" style={{ width: "100%", height: 36, marginBottom: 8, borderRadius: 8 }} />
              ))}
            </div>
          ))}
        </div>
        <div>
          <div className="skeleton" style={{ width: "100%", height: 48, marginBottom: 24, borderRadius: 12 }} />
          <div className="products-grid">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="card" style={{ padding: 0, overflow: "hidden" }}>
                <div className="skeleton" style={{ width: "100%", aspectRatio: "4/3" }} />
                <div style={{ padding: "14px 16px 16px" }}>
                  <div className="skeleton" style={{ width: "40%", height: 12, marginBottom: 8 }} />
                  <div className="skeleton" style={{ width: "90%", height: 16, marginBottom: 6 }} />
                  <div className="skeleton" style={{ width: "50%", height: 24 }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
\n```\n\n\n### File: src\app\category\[sport]\page.tsx\n\n```tsx\nimport type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/products/ProductCard";
import FilterDrawer from "@/components/products/FilterDrawer";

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
\n```\n\n\n### File: src\app\checkout\page.tsx\n\n```tsx\n"use client";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cart-store";
import { formatPrice } from "@/lib/utils";
import { MapPin, Phone, User, Package, CheckCircle } from "lucide-react";
import { showToast } from "@/components/ui/Toaster";
import Image from "next/image";

const phoneRegex = /^[6-9]\d{9}$/;

export default function CheckoutPage() {
  const { data: session, status } = useSession({ required: true });
  const { items, totalPrice, clearCart } = useCartStore();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [form, setForm] = useState({
    name: session?.user?.name || "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (status === "loading") return <div className="container section" style={{ textAlign: "center" }}><div className="skeleton" style={{ width: "100%", height: 400 }} /></div>;
  if (items.length === 0) { router.push("/products"); return null; }

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!phoneRegex.test(form.phone)) e.phone = "Enter a valid 10-digit Indian mobile number";
    if (!form.line1.trim()) e.line1 = "Address is required";
    if (!form.city.trim()) e.city = "City is required";
    if (!form.state.trim()) e.state = "State is required";
    if (!/^\d{6}$/.test(form.pincode)) e.pincode = "Enter a valid 6-digit pincode";
    if (!agreed) e.agreed = "Please confirm your order";
    return e;
  };

  const placeOrder = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, price: i.price, variant: i.variant })),
          total: totalPrice(),
          address: form,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to place order");
      clearCart();
      showToast({ type: "success", title: "Order placed! 🎉", message: "Keep cash ready for delivery." });
      router.push(`/orders/${data.orderId}`);
    } catch (err: any) {
      showToast({ type: "error", title: err.message });
    } finally { setLoading(false); }
  };

  const field = (key: keyof typeof form, label: string, placeholder: string, type = "text") => (
    <div>
      <label className="label" htmlFor={`checkout-${key}`}>{label}</label>
      <input
        id={`checkout-${key}`}
        type={type}
        className="input"
        placeholder={placeholder}
        value={form[key]}
        onChange={(e) => { setForm((f) => ({ ...f, [key]: e.target.value })); setErrors((er) => ({ ...er, [key]: "" })); }}
      />
      {errors[key] && <p style={{ color: "#FF5252", fontSize: 12, marginTop: 4 }}>{errors[key]}</p>}
    </div>
  );

  return (
    <div className="container section">
      <h1 className="font-display" style={{ fontSize: 44, marginBottom: 32 }}>Checkout</h1>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 40, alignItems: "start" }}>
        {/* Left – Form */}
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {/* Delivery Details */}
          <div className="card" style={{ padding: "28px" }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
              <MapPin size={20} style={{ color: "var(--neon-green)" }} /> Delivery Details
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {field("name", "Full Name", "Your full name")}
              {field("phone", "Mobile Number", "10-digit number (e.g. 9876543210)", "tel")}
              {field("line1", "Address Line 1", "House / Flat / Building")}
              {field("line2", "Address Line 2 (optional)", "Street / Area / Landmark")}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {field("city", "City", "City")}
                {field("state", "State", "State")}
              </div>
              {field("pincode", "Pincode", "6-digit pincode")}
            </div>
          </div>

          {/* COD Confirmation */}
          <div className="card" style={{ padding: "24px" }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
              <Package size={20} style={{ color: "var(--neon-green)" }} /> Payment Method
            </h2>
            <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px", background: "rgba(0,230,118,0.06)", border: "1.5px solid rgba(0,230,118,0.25)", borderRadius: 12, marginBottom: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(0,230,118,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                💵
              </div>
              <div>
                <p style={{ fontWeight: 700 }}>Cash on Delivery (COD)</p>
                <p style={{ color: "var(--text-secondary)", fontSize: 13 }}>Pay cash when your order arrives at your door</p>
              </div>
            </div>
            <label style={{ display: "flex", alignItems: "flex-start", gap: 12, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => { setAgreed(e.target.checked); setErrors((er) => ({ ...er, agreed: "" })); }}
                style={{ width: 18, height: 18, marginTop: 2, accentColor: "var(--neon-green)", cursor: "pointer", flexShrink: 0 }}
              />
              <span style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                I confirm that I will keep <strong style={{ color: "var(--text-primary)" }}>{formatPrice(totalPrice())}</strong> in cash ready at the time of delivery. I understand that repeatedly refusing COD orders may restrict my account.
              </span>
            </label>
            {errors.agreed && <p style={{ color: "#FF5252", fontSize: 12, marginTop: 8 }}>{errors.agreed}</p>}
          </div>
        </div>

        {/* Right – Order Summary */}
        <div className="card" style={{ padding: "24px", position: "sticky", top: 88 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Order Summary</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 20 }}>
            {items.map((item) => (
              <div key={item.id} style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <div style={{ width: 56, height: 56, borderRadius: 8, overflow: "hidden", position: "relative", flexShrink: 0, background: "var(--bg-elevated)" }}>
                  <Image src={item.image} alt={item.name} fill style={{ objectFit: "cover" }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 13, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name}</p>
                  <p style={{ fontSize: 12, color: "var(--text-muted)" }}>Qty: {item.quantity}</p>
                </div>
                <span style={{ fontWeight: 700, fontSize: 14, flexShrink: 0 }}>{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <hr className="divider" style={{ marginBottom: 16 }} />
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ color: "var(--text-secondary)" }}>Subtotal</span>
            <span>{formatPrice(totalPrice())}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
            <span style={{ color: "var(--text-secondary)" }}>Delivery</span>
            <span style={{ color: "var(--neon-green)", fontWeight: 600 }}>FREE</span>
          </div>
          <hr className="divider" style={{ marginBottom: 16 }} />
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 24 }}>
            <span style={{ fontWeight: 700, fontSize: 18 }}>Total (COD)</span>
            <span style={{ fontWeight: 800, fontSize: 22 }}>{formatPrice(totalPrice())}</span>
          </div>
          <button
            className="btn btn-primary btn-lg"
            style={{ width: "100%" }}
            onClick={placeOrder}
            disabled={loading}
            id="place-order-btn"
          >
            {loading ? "Placing Order..." : "Place Order →"}
          </button>
          <p style={{ textAlign: "center", fontSize: 12, color: "var(--text-muted)", marginTop: 12 }}>
            🔒 Secure checkout — No payment info required
          </p>
        </div>
      </div>
    </div>
  );
}
\n```\n\n\n### File: src\app\contact\page.tsx\n\n```tsx\n"use client";
import { useState } from "react";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { showToast } from "@/components/ui/Toaster";

export default function ContactPage() {
  const [loading, setLoading] = useState(false);
  const inputClass = "input";

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      showToast({ type: "success", title: "Message Sent!", message: "We'll get back to you within 24 hours." });
      (e.target as HTMLFormElement).reset();
    }, 1200);
  };

  return (
    <div className="container section">
      <div style={{ textAlign: "center", maxWidth: 600, margin: "0 auto 60px" }}>
        <h1 className="font-display" style={{ fontSize: "clamp(40px, 6vw, 56px)", marginBottom: 16 }}>Contact Us</h1>
        <p style={{ fontSize: 18, color: "var(--text-secondary)" }}>
          Have a question about an order, a product, or just want to say hi? We'd love to hear from you.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: 60, alignItems: "start" }}>
        {/* Contact Info */}
        <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
          <div className="card" style={{ padding: 32 }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 24 }}>Get in Touch</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div style={{ display: "flex", gap: 16 }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(0,230,118,0.1)", color: "var(--neon-green)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Mail size={18} />
                </div>
                <div>
                  <p style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>Email Support</p>
                  <p style={{ fontWeight: 600, fontSize: 15 }}>support@sportsstore.in</p>
                </div>
              </div>
              <div style={{ display: "flex", gap: 16 }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(0,230,118,0.1)", color: "var(--neon-green)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Phone size={18} />
                </div>
                <div>
                  <p style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>Phone Support</p>
                  <p style={{ fontWeight: 600, fontSize: 15 }}>1800-00-1234</p>
                  <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 2 }}>Mon-Sat, 9AM to 6PM</p>
                </div>
              </div>
              <div style={{ display: "flex", gap: 16 }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(0,230,118,0.1)", color: "var(--neon-green)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <MapPin size={18} />
                </div>
                <div>
                  <p style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>Headquarters</p>
                  <p style={{ fontWeight: 600, fontSize: 15, lineHeight: 1.5 }}>123 Sports Avenue,<br />Tech Park, Sector 45,<br />Gurugram, Haryana 122003</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="card" style={{ padding: 40 }}>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24 }}>Send a Message</h2>
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div>
                <label className="label" htmlFor="name">Full Name *</label>
                <input id="name" required className={inputClass} placeholder="John Doe" />
              </div>
              <div>
                <label className="label" htmlFor="email">Email Address *</label>
                <input id="email" type="email" required className={inputClass} placeholder="john@example.com" />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="subject">Subject *</label>
              <select id="subject" required className={inputClass}>
                <option value="">Select a subject...</option>
                <option value="order">Order Inquiry</option>
                <option value="product">Product Question</option>
                <option value="return">Returns & Exchanges</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="message">Message *</label>
              <textarea id="message" required className={inputClass} rows={5} placeholder="How can we help you today?" style={{ resize: "vertical" }} />
            </div>
            <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ marginTop: 10 }}>
              {loading ? "Sending..." : <><Send size={18} /> Send Message</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
\n```\n\n\n### File: src\app\dashboard\page.tsx\n\n```tsx\nimport { auth } from "@/lib/auth";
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
\n```\n\n\n### File: src\app\globals.css\n\n```css\n@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Barlow+Condensed:wght@400;500;600;700;800;900&display=swap');
@import "tailwindcss";


/* =============================================
   SPORTS STORE – STADIUM DARK THEME
   ============================================= */
:root {
  /* Brand Colors */
  --neon-green: #00E676;
  --neon-green-dim: #00C853;
  --electric-blue: #2979FF;
  --stadium-gold: #FFD600;
  
  /* Background Scale (Dark by default) */
  --bg-primary: #080C14;
  --bg-secondary: #0D1321;
  --bg-card: #111827;
  --bg-elevated: #1A2236;
  --bg-overlay: rgba(8, 12, 20, 0.85);
  
  /* Text Scale */
  --text-primary: #F8FAFC;
  --text-secondary: #94A3B8;
  --text-muted: #475569;
  --text-accent: #00E676;
  
  /* Border */
  --border-subtle: rgba(255,255,255,0.06);
  --border-default: rgba(255,255,255,0.1);
  --border-emphasis: rgba(0,230,118,0.3);
  
  /* Gradients */
  --gradient-hero: linear-gradient(135deg, #080C14 0%, #0D1F3C 50%, #091A0F 100%);
  --gradient-card: linear-gradient(145deg, #111827, #1A2236);
  --gradient-neon: linear-gradient(135deg, #00E676, #00B0FF);
  --gradient-gold: linear-gradient(135deg, #FFD600, #FF6D00);
  
  /* Shadows */
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.5);
  --shadow-md: 0 4px 20px rgba(0,0,0,0.4);
  --shadow-lg: 0 8px 40px rgba(0,0,0,0.6);
  --shadow-glow: 0 0 30px rgba(0,230,118,0.2);
  --shadow-glow-blue: 0 0 30px rgba(41,121,255,0.3);
  
  /* Radius */
  --radius-sm: 6px;
  --radius-md: 12px;
  --radius-lg: 20px;
  --radius-xl: 28px;
  
  /* Transitions */
  --transition-fast: 150ms ease;
  --transition-default: 250ms ease;
  --transition-slow: 400ms ease;
}

/* =============================================
   BASE STYLES
   ============================================= */
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  scroll-behavior: smooth;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  background-color: var(--bg-primary);
  color: var(--text-primary);
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  font-size: 16px;
  line-height: 1.6;
  min-height: 100vh;
}

/* =============================================
   TYPOGRAPHY
   ============================================= */
.font-display {
  font-family: 'Barlow Condensed', sans-serif;
  font-weight: 700;
  letter-spacing: -0.02em;
}

h1, h2, h3, h4, h5, h6 {
  color: var(--text-primary);
  line-height: 1.2;
}

/* =============================================
   SCROLLBAR
   ============================================= */
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: var(--bg-secondary); }
::-webkit-scrollbar-thumb { background: var(--bg-elevated); border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: var(--text-muted); }

/* =============================================
   SELECTION
   ============================================= */
::selection {
  background: rgba(0, 230, 118, 0.25);
  color: var(--text-primary);
}

/* =============================================
   ANIMATIONS
   ============================================= */
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
}

@keyframes pulse-glow {
  0%, 100% { box-shadow: 0 0 10px rgba(0,230,118,0.3); }
  50% { box-shadow: 0 0 30px rgba(0,230,118,0.6); }
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes slideInRight {
  from { opacity: 0; transform: translateX(20px); }
  to { opacity: 1; transform: translateX(0); }
}

@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}

@keyframes spin-slow {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.animate-float { animation: float 3s ease-in-out infinite; }
.animate-pulse-glow { animation: pulse-glow 2s ease-in-out infinite; }
.animate-fade-in-up { animation: fadeInUp 0.5s ease forwards; }
.animate-slide-in-right { animation: slideInRight 0.4s ease forwards; }
.animate-scale-in { animation: scaleIn 0.3s ease forwards; }

/* =============================================
   SKELETON LOADER
   ============================================= */
.skeleton {
  background: linear-gradient(
    90deg,
    var(--bg-card) 25%,
    var(--bg-elevated) 50%,
    var(--bg-card) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s ease-in-out infinite;
  border-radius: var(--radius-md);
}

/* =============================================
   GLASS MORPHISM
   ============================================= */
.glass {
  background: rgba(17, 24, 39, 0.7);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid var(--border-default);
}

.glass-dark {
  background: rgba(8, 12, 20, 0.8);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid var(--border-subtle);
}

/* =============================================
   BUTTONS
   ============================================= */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-weight: 600;
  font-size: 14px;
  border-radius: var(--radius-md);
  border: none;
  cursor: pointer;
  transition: all var(--transition-default);
  white-space: nowrap;
  text-decoration: none;
  padding: 12px 24px;
  position: relative;
  overflow: hidden;
}

.btn::after {
  content: '';
  position: absolute;
  inset: 0;
  opacity: 0;
  background: white;
  transition: opacity var(--transition-fast);
}

.btn:hover::after { opacity: 0.07; }
.btn:active::after { opacity: 0.15; }
.btn:disabled { opacity: 0.4; cursor: not-allowed; }
.btn:disabled::after { display: none; }

.btn-primary {
  background: var(--neon-green);
  color: #000;
  box-shadow: 0 4px 20px rgba(0,230,118,0.35);
}

.btn-primary:hover {
  background: var(--neon-green-dim);
  box-shadow: 0 6px 30px rgba(0,230,118,0.5);
  transform: translateY(-1px);
}

.btn-secondary {
  background: var(--bg-elevated);
  color: var(--text-primary);
  border: 1px solid var(--border-default);
}

.btn-secondary:hover {
  background: var(--bg-card);
  border-color: var(--border-emphasis);
  transform: translateY(-1px);
}

.btn-outline {
  background: transparent;
  color: var(--neon-green);
  border: 1.5px solid var(--neon-green);
}

.btn-outline:hover {
  background: rgba(0,230,118,0.1);
  box-shadow: 0 0 20px rgba(0,230,118,0.2);
}

.btn-ghost {
  background: transparent;
  color: var(--text-secondary);
  padding: 8px 16px;
}

.btn-ghost:hover { color: var(--text-primary); background: var(--bg-elevated); }

.btn-lg { padding: 16px 32px; font-size: 16px; border-radius: var(--radius-lg); }
.btn-sm { padding: 8px 16px; font-size: 13px; border-radius: var(--radius-sm); }
.btn-icon { padding: 10px; aspect-ratio: 1; border-radius: var(--radius-md); }

/* =============================================
   CARDS
   ============================================= */
.card {
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  overflow: hidden;
  transition: all var(--transition-default);
}

.card:hover {
  border-color: var(--border-default);
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.card-elevated {
  background: var(--bg-elevated);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
}

/* =============================================
   PRODUCT CARD
   ============================================= */
.product-card {
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  overflow: hidden;
  transition: all var(--transition-default);
  cursor: pointer;
  position: relative;
}

.product-card:hover {
  border-color: rgba(0,230,118,0.2);
  transform: translateY(-4px);
  box-shadow: 0 20px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(0,230,118,0.1);
}

.product-card .discount-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  background: var(--gradient-neon);
  color: #000;
  font-size: 12px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 20px;
  z-index: 2;
}

.product-card .wishlist-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(8,12,20,0.8);
  backdrop-filter: blur(8px);
  border: 1px solid var(--border-default);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--transition-default);
  z-index: 2;
}

.product-card .wishlist-btn:hover {
  background: rgba(255,100,100,0.2);
  border-color: #FF5252;
}

/* =============================================
   FORMS
   ============================================= */
.input {
  width: 100%;
  padding: 12px 16px;
  background: var(--bg-secondary);
  border: 1.5px solid var(--border-default);
  border-radius: var(--radius-md);
  color: var(--text-primary);
  font-size: 14px;
  font-family: inherit;
  transition: all var(--transition-fast);
  outline: none;
}

.input::placeholder { color: var(--text-muted); }
.input:focus { border-color: var(--neon-green); box-shadow: 0 0 0 3px rgba(0,230,118,0.1); }
.input:disabled { opacity: 0.5; cursor: not-allowed; }

.label {
  display: block;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: 6px;
}

/* =============================================
   BADGE
   ============================================= */
.badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 20px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.badge-green { background: rgba(0,230,118,0.15); color: var(--neon-green); border: 1px solid rgba(0,230,118,0.2); }
.badge-blue { background: rgba(41,121,255,0.15); color: #64B5F6; border: 1px solid rgba(41,121,255,0.2); }
.badge-gold { background: rgba(255,214,0,0.15); color: var(--stadium-gold); border: 1px solid rgba(255,214,0,0.2); }
.badge-red { background: rgba(255,82,82,0.15); color: #FF5252; border: 1px solid rgba(255,82,82,0.2); }
.badge-gray { background: var(--bg-elevated); color: var(--text-secondary); border: 1px solid var(--border-default); }

/* =============================================
   NAVIGATION
   ============================================= */
.nav-link {
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  padding: 8px 12px;
  border-radius: var(--radius-sm);
  transition: all var(--transition-fast);
}

.nav-link:hover { color: var(--text-primary); background: var(--bg-elevated); }
.nav-link.active { color: var(--neon-green); }

/* =============================================
   PRICE STYLES
   ============================================= */
.price-current {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
}

.price-original {
  font-size: 14px;
  color: var(--text-muted);
  text-decoration: line-through;
}

.price-discount {
  font-size: 13px;
  color: var(--neon-green);
  font-weight: 600;
}

/* =============================================
   DIVIDERS
   ============================================= */
.divider {
  height: 1px;
  background: var(--border-subtle);
  border: none;
}

/* =============================================
   SCROLL FADE
   ============================================= */
.fade-in-view {
  opacity: 0;
  transform: translateY(20px);
  transition: opacity 0.6s ease, transform 0.6s ease;
}

.fade-in-view.visible {
  opacity: 1;
  transform: translateY(0);
}

/* =============================================
   CONTAINER
   ============================================= */
.container {
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px;
}

@media (max-width: 768px) {
  .container { padding: 0 16px; }
}

/* =============================================
   SECTION SPACING
   ============================================= */
.section { padding: 80px 0; }
.section-sm { padding: 48px 0; }

@media (max-width: 768px) {
  .section { padding: 48px 0; }
  .section-sm { padding: 32px 0; }
}

/* =============================================
   GRID LAYOUTS
   ============================================= */
.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 24px;
}

@media (max-width: 640px) {
  .products-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
}

/* =============================================
   PROGRESS BAR
   ============================================= */
.progress-track {
  height: 4px;
  background: var(--bg-elevated);
  border-radius: 2px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--gradient-neon);
  border-radius: 2px;
  transition: width 0.6s ease;
}

/* =============================================
   STAR RATING
   ============================================= */
.stars {
  display: flex;
  gap: 2px;
  color: var(--stadium-gold);
}

/* =============================================
   NEON GLOW EFFECT
   ============================================= */
.glow-green { text-shadow: 0 0 20px rgba(0,230,118,0.7); }
.glow-box-green { box-shadow: 0 0 30px rgba(0,230,118,0.25); }

/* =============================================
   TOAST / NOTIFICATION
   ============================================= */
.toast {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 9999;
  background: var(--bg-elevated);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  padding: 16px 20px;
  box-shadow: var(--shadow-lg);
  animation: slideInRight 0.3s ease;
  max-width: 360px;
}

/* =============================================
   RESPONSIVE UTILITIES
   ============================================= */
@media (max-width: 768px) {
  .hide-mobile { display: none !important; }
}

@media (min-width: 769px) {
  .hide-desktop { display: none !important; }
}
\n```\n\n\n### File: src\app\layout.tsx\n\n```tsx\nimport type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Providers } from "@/components/Providers";
import { Toaster } from "@/components/ui/Toaster";

export const metadata: Metadata = {
  title: {
    default: "Sports Store – Premium Sports Equipment",
    template: "%s | Sports Store",
  },
  description:
    "India's premier sports equipment marketplace. Cricket, Football, Tennis, Basketball, Running gear — all from top brands, delivered to your door.",
  keywords: ["sports store", "cricket equipment", "football boots", "sports gear india", "buy sports equipment online"],
  openGraph: {
    title: "Sports Store – Premium Sports Equipment",
    description: "Shop top-quality sports equipment from leading brands.",
    type: "website",
    locale: "en_IN",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body>
        <Providers>
          <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
            <Header />
            <main style={{ flex: 1 }}>{children}</main>
            <Footer />
          </div>
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
\n```\n\n\n### File: src\app\page.tsx\n\n```tsx\nimport Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/products/ProductCard";
import { Zap, Shield, Truck, RefreshCw, ArrowRight, ChevronRight } from "lucide-react";
import { formatPrice } from "@/lib/utils";

const sports = [
  { name: "Cricket", slug: "cricket", emoji: "🏏", image: "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=600&auto=format&fit=crop&q=80" },
  { name: "Football", slug: "football", emoji: "⚽", image: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=600&auto=format&fit=crop&q=80" },
  { name: "Tennis", slug: "tennis", emoji: "🎾", image: "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=600&auto=format&fit=crop&q=80" },
  { name: "Basketball", slug: "basketball", emoji: "🏀", image: "https://images.unsplash.com/photo-1546519638405-a9f9ec1dca79?w=600&auto=format&fit=crop&q=80" },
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
\n```\n\n\n### File: src\app\product\[slug]\loading.tsx\n\n```tsx\nexport default function ProductDetailLoading() {
  return (
    <div className="container section">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "start" }}>
        {/* Image skeleton */}
        <div>
          <div className="skeleton" style={{ width: "100%", aspectRatio: "1", borderRadius: 24 }} />
          <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
            {[1,2,3,4].map((i) => (
              <div key={i} className="skeleton" style={{ width: 80, height: 80, borderRadius: 12, flexShrink: 0 }} />
            ))}
          </div>
        </div>
        {/* Info skeleton */}
        <div>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            {[1,2,3].map((i) => <div key={i} className="skeleton" style={{ width: 70, height: 24, borderRadius: 20 }} />)}
          </div>
          <div className="skeleton" style={{ width: "90%", height: 48, marginBottom: 8 }} />
          <div className="skeleton" style={{ width: "70%", height: 48, marginBottom: 20 }} />
          <div className="skeleton" style={{ width: "100%", height: 80, marginBottom: 24, borderRadius: 16 }} />
          <div className="skeleton" style={{ width: "100%", height: 80, marginBottom: 24 }} />
          <div className="skeleton" style={{ width: "100%", height: 80, marginBottom: 24 }} />
          <div style={{ display: "flex", gap: 12 }}>
            <div className="skeleton" style={{ flex: 1, height: 52, borderRadius: 12 }} />
            <div className="skeleton" style={{ flex: 1, height: 52, borderRadius: 12 }} />
          </div>
        </div>
      </div>
    </div>
  );
}
\n```\n\n\n### File: src\app\product\[slug]\page.tsx\n\n```tsx\nimport { notFound } from "next/navigation";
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
\n```\n\n\n### File: src\app\products\loading.tsx\n\n```tsx\nexport default function ProductsLoading() {
  return (
    <div className="container section">
      {/* Header skeleton */}
      <div style={{ marginBottom: 40 }}>
        <div className="skeleton" style={{ width: 60, height: 40, marginBottom: 12 }} />
        <div className="skeleton" style={{ width: 320, height: 48, marginBottom: 8 }} />
        <div className="skeleton" style={{ width: 240, height: 20 }} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 32 }}>
        {/* Filter sidebar skeleton */}
        <div className="card" style={{ padding: 20 }}>
          <div className="skeleton" style={{ width: "100%", height: 24, marginBottom: 20 }} />
          {[1,2,3,4].map((i) => (
            <div key={i} style={{ marginBottom: 20 }}>
              <div className="skeleton" style={{ width: "60%", height: 16, marginBottom: 12 }} />
              {[1,2,3].map((j) => (
                <div key={j} className="skeleton" style={{ width: "100%", height: 36, marginBottom: 8, borderRadius: 8 }} />
              ))}
            </div>
          ))}
        </div>

        {/* Products grid skeleton */}
        <div>
          <div className="skeleton" style={{ width: "100%", height: 48, marginBottom: 24, borderRadius: 12 }} />
          <div className="products-grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card" style={{ padding: 0, overflow: "hidden" }}>
                <div className="skeleton" style={{ width: "100%", aspectRatio: "4/3" }} />
                <div style={{ padding: "14px 16px 16px" }}>
                  <div className="skeleton" style={{ width: "40%", height: 12, marginBottom: 8 }} />
                  <div className="skeleton" style={{ width: "90%", height: 16, marginBottom: 6 }} />
                  <div className="skeleton" style={{ width: "70%", height: 16, marginBottom: 12 }} />
                  <div className="skeleton" style={{ width: "50%", height: 24 }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
\n```\n\n\n### File: src\app\products\page.tsx\n\n```tsx\nimport { prisma } from "@/lib/prisma";
import ProductCard from "@/components/products/ProductCard";
import FilterDrawer from "@/components/products/FilterDrawer";
import Link from "next/link";
import type { Metadata } from "next";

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
\n```\n\n\n### File: src\components\admin\AdminOrderActions.tsx\n\n```tsx\n"use client";
import { useState } from "react";
import { showToast } from "@/components/ui/Toaster";
import { useRouter } from "next/navigation";
import { CheckCircle, Truck, Package, XCircle, ChevronDown } from "lucide-react";

interface Props {
  orderId: string;
  currentStatus: string;
}

const statusFlow = [
  { value: "PROCESSING", label: "Processing", icon: Package, color: "#64B5F6" },
  { value: "PACKED", label: "Packed", icon: Package, color: "#FFD600" },
  { value: "IN_TRANSIT", label: "In Transit", icon: Truck, color: "#FF80AB" },
  { value: "OUT_FOR_DELIVERY", label: "Out for Delivery", icon: Truck, color: "#00E676" },
  { value: "DELIVERED", label: "Delivered", icon: CheckCircle, color: "#00E676" },
];

const dangerStatuses = [
  { value: "CANCELLED", label: "Cancel Order", color: "#FF5252" },
  { value: "RTO", label: "Mark as RTO", color: "#FF5252" },
];

export default function AdminOrderActions({ orderId, currentStatus }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(currentStatus);

  const isLocked = ["DELIVERED", "CANCELLED", "RTO"].includes(currentStatus);

  const updateStatus = async (newStatus: string) => {
    if (newStatus === currentStatus) return;
    if (isLocked) {
      showToast({ type: "error", title: `Cannot change a ${currentStatus} order` });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update");
      setSelected(newStatus);
      showToast({ type: "success", title: "Order updated!", message: `Status → ${newStatus.replace("_", " ")}` });
      router.refresh();
    } catch (err: any) {
      showToast({ type: "error", title: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
      <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
        Update Status:
      </span>

      {/* Progress statuses */}
      {statusFlow.map(({ value, label, icon: Icon, color }) => (
        <button
          key={value}
          onClick={() => updateStatus(value)}
          disabled={loading || isLocked}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "7px 14px",
            borderRadius: 20,
            border: `1.5px solid ${selected === value ? color : "var(--border-default)"}`,
            background: selected === value ? `${color}15` : "var(--bg-elevated)",
            color: selected === value ? color : "var(--text-secondary)",
            cursor: isLocked ? "not-allowed" : "pointer",
            fontWeight: 600,
            fontSize: 12,
            transition: "all 0.2s",
            opacity: loading ? 0.6 : 1,
          }}
        >
          <Icon size={13} />
          {label}
        </button>
      ))}

      {/* Divider */}
      <div style={{ width: 1, height: 24, background: "var(--border-subtle)" }} />

      {/* Danger statuses */}
      {dangerStatuses.map(({ value, label, color }) => (
        <button
          key={value}
          onClick={() => updateStatus(value)}
          disabled={loading || isLocked}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "7px 14px",
            borderRadius: 20,
            border: `1.5px solid ${selected === value ? color : "rgba(255,82,82,0.2)"}`,
            background: selected === value ? `${color}15` : "transparent",
            color: color,
            cursor: isLocked ? "not-allowed" : "pointer",
            fontWeight: 600,
            fontSize: 12,
            opacity: loading || isLocked ? 0.5 : 1,
            transition: "all 0.2s",
          }}
        >
          <XCircle size={13} />
          {label}
        </button>
      ))}

      {loading && (
        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Updating...</span>
      )}
      {isLocked && (
        <span style={{ fontSize: 12, color: "var(--text-muted)", fontStyle: "italic" }}>
          🔒 Order is {currentStatus.toLowerCase()} — no further changes allowed.
        </span>
      )}
    </div>
  );
}
\n```\n\n\n### File: src\components\admin\AdminOrdersTable.tsx\n\n```tsx\n// Placeholder exports for admin components used in admin/page.tsx
export default function AdminOrdersTable({ orders }: { orders: any[] }) { return null; }
\n```\n\n\n### File: src\components\admin\AdminStatsCards.tsx\n\n```tsx\nexport default function AdminStatsCards({ stats }: { stats: any }) { return null; }
\n```\n\n\n### File: src\components\admin\SalesChart.tsx\n\n```tsx\n"use client";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { formatPrice } from "@/lib/utils";

interface SalesChartProps {
  data: any[];
}

export default function SalesChart({ data }: SalesChartProps) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
        <XAxis dataKey="date" tick={{ fill: "var(--text-muted)", fontSize: 12 }} axisLine={false} />
        <YAxis tick={{ fill: "var(--text-muted)", fontSize: 12 }} axisLine={false} tickFormatter={(v) => `₹${v >= 1000 ? (v/1000).toFixed(0)+"k" : v}`} />
        <Tooltip contentStyle={{ background: "var(--bg-elevated)", border: "1px solid var(--border-default)", borderRadius: 10, color: "var(--text-primary)" }} formatter={(v) => formatPrice(Number(v))} />
        <Bar dataKey="revenue" fill="var(--neon-green)" radius={[6,6,0,0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
\n```\n\n\n### File: src\components\auth\AuthModal.tsx\n\n```tsx\n"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { X, Mail, Lock, User, Eye, EyeOff } from "lucide-react";
import { showToast } from "@/components/ui/Toaster";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type Tab = "signin" | "signup";

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [tab, setTab] = useState<Tab>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  if (!isOpen) return null;

  const handleCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (tab === "signup") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Registration failed");
        showToast({ type: "success", title: "Account created! Signing you in..." });
      }
      const result = await signIn("credentials", { email, password, redirect: false });
      if (result?.error) throw new Error("Invalid email or password");
      showToast({ type: "success", title: "Welcome to Sports Store!" });
      onClose();
      router.refresh();
    } catch (err: any) {
      showToast({ type: "error", title: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = () => signIn("google", { callbackUrl: "/" });
  const handleApple = () => signIn("apple", { callbackUrl: "/" });

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", zIndex: 300, backdropFilter: "blur(8px)" }}
      />
      {/* Modal */}
      <div
        className="animate-scale-in"
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%,-50%)",
          zIndex: 400,
          width: "100%",
          maxWidth: 440,
          background: "var(--bg-card)",
          border: "1px solid var(--border-default)",
          borderRadius: 24,
          padding: "32px 32px",
          boxShadow: "0 40px 100px rgba(0,0,0,0.7)",
        }}
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="btn btn-ghost btn-icon"
          style={{ position: "absolute", top: 16, right: 16 }}
        >
          <X size={20} />
        </button>

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ width: 52, height: 52, background: "var(--gradient-neon)", borderRadius: 16, display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: "Barlow Condensed, sans-serif", fontWeight: 900, fontSize: 24, color: "#000", marginBottom: 12 }}>SS</div>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>
            {tab === "signin" ? "Welcome back" : "Create account"}
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
            {tab === "signin" ? "Sign in to access your Sports Locker" : "Join Sports Store – Gear up for greatness"}
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", background: "var(--bg-secondary)", borderRadius: 12, padding: 4, marginBottom: 24 }}>
          {(["signin", "signup"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                flex: 1,
                padding: "8px 0",
                borderRadius: 10,
                fontSize: 14,
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
                transition: "all 0.2s",
                background: tab === t ? "var(--bg-card)" : "transparent",
                color: tab === t ? "var(--text-primary)" : "var(--text-secondary)",
                boxShadow: tab === t ? "var(--shadow-sm)" : "none",
              }}
            >
              {t === "signin" ? "Sign In" : "Register"}
            </button>
          ))}
        </div>

        {/* Social Auth */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
          <button className="btn btn-secondary" onClick={handleGoogle} style={{ width: "100%", fontSize: 14 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            Continue with Google
          </button>
          <button className="btn btn-secondary" onClick={handleApple} style={{ width: "100%", fontSize: 14 }}>
            <svg width="18" height="18" viewBox="0 0 814 1000" fill="currentColor"><path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-161-39.5c-73.9 0-101.1 40.8-165.5 40.8s-111-37.4-155.5-99.8c-51.2-73.3-88.9-184.5-88.9-290.6 0-140.3 91.5-214.3 181.7-214.3 66.9 0 115.8 43.9 156.3 43.9 38.8 0 96.6-46.1 171.3-46.1 27.7 0 104.7 2.4 156.3 73.4zM360.8 42.9c29.8-35.9 52.4-85.8 52.4-135.7 0-6.5-.6-13-1.9-18.4-49.7 1.9-108.9 32.8-145.6 75.3-26.5 29.8-53 79.7-53 130.3 0 7.1 1.3 14.2 1.9 16.5 3.2.6 8.4 1.3 13.6 1.3 44.9 0 101.1-29.1 132.6-69.3z"/></svg>
            Continue with Apple
          </button>
        </div>

        {/* Divider */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
          <div className="divider" style={{ flex: 1 }} />
          <span style={{ color: "var(--text-muted)", fontSize: 13 }}>or email</span>
          <div className="divider" style={{ flex: 1 }} />
        </div>

        {/* Form */}
        <form onSubmit={handleCredentials} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {tab === "signup" && (
            <div>
              <label className="label" htmlFor="auth-name">Full Name</label>
              <div style={{ position: "relative" }}>
                <User size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                <input id="auth-name" type="text" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Pankaj Jangra" required style={{ paddingLeft: 44 }} />
              </div>
            </div>
          )}

          <div>
            <label className="label" htmlFor="auth-email">Email</label>
            <div style={{ position: "relative" }}>
              <Mail size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
              <input id="auth-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required style={{ paddingLeft: 44 }} />
            </div>
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <label className="label" htmlFor="auth-password">Password</label>
              {tab === "signin" && <a href="#" style={{ fontSize: 12, color: "var(--neon-green)", textDecoration: "none" }}>Forgot password?</a>}
            </div>
            <div style={{ position: "relative" }}>
              <Lock size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
              <input
                id="auth-password"
                type={showPw ? "text" : "password"}
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={8}
                style={{ paddingLeft: 44, paddingRight: 44 }}
              />
              <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: "100%", marginTop: 4 }} disabled={loading}>
            {loading ? "Please wait..." : tab === "signin" ? "Sign In" : "Create Account"}
          </button>
        </form>

        <p style={{ textAlign: "center", fontSize: 12, color: "var(--text-muted)", marginTop: 16 }}>
          By continuing, you agree to our{" "}
          <a href="/terms" style={{ color: "var(--neon-green)" }}>Terms</a> &{" "}
          <a href="/privacy" style={{ color: "var(--neon-green)" }}>Privacy Policy</a>
        </p>
      </div>
    </>
  );
}
\n```\n\n\n### File: src\components\cart\CartDrawer.tsx\n\n```tsx\n"use client";
import Link from "next/link";
import Image from "next/image";
import { useCartStore } from "@/store/cart-store";
import { useSession } from "next-auth/react";
import { X, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { showToast } from "@/components/ui/Toaster";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthRequired: () => void;
}

export default function CartDrawer({ isOpen, onClose, onAuthRequired }: CartDrawerProps) {
  const { data: session } = useSession();
  const { items, removeItem, updateQuantity, totalPrice } = useCartStore();

  if (!isOpen) return null;

  const handleCheckout = () => {
    if (!session) {
      onAuthRequired();
      showToast({ type: "info", title: "Sign in to checkout", message: "Create an account to complete your purchase" });
      return;
    }
    onClose();
    window.location.href = "/checkout";
  };

  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 300, backdropFilter: "blur(4px)" }} />
      <div
        className="animate-slide-in-right"
        style={{
          position: "fixed",
          right: 0,
          top: 0,
          bottom: 0,
          width: 420,
          maxWidth: "100vw",
          background: "var(--bg-secondary)",
          borderLeft: "1px solid var(--border-default)",
          zIndex: 400,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px", borderBottom: "1px solid var(--border-subtle)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <ShoppingBag size={22} />
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>Your Cart</h2>
            {items.length > 0 && (
              <span className="badge badge-green">{items.length} item{items.length !== 1 ? "s" : ""}</span>
            )}
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={20} /></button>
        </div>

        {/* Items */}
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
          {items.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px" }}>
              <ShoppingBag size={56} style={{ color: "var(--text-muted)", marginBottom: 16 }} />
              <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Your cart is empty</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 24 }}>Browse our sports equipment and add items to get started.</p>
              <Link href="/products" className="btn btn-primary" onClick={onClose}>Shop Now</Link>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="card" style={{ padding: "14px", display: "flex", gap: 14 }}>
                {/* Image */}
                <div style={{ width: 80, height: 80, borderRadius: 10, overflow: "hidden", flexShrink: 0, background: "var(--bg-elevated)", position: "relative" }}>
                  <Image src={item.image} alt={item.name} fill style={{ objectFit: "cover" }} />
                </div>
                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name}</p>
                  {item.variant?.size && <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 8 }}>Size: {item.variant.size}</p>}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span style={{ fontWeight: 700, color: "var(--neon-green)" }}>{formatPrice(item.price)}</span>
                    {/* Quantity */}
                    <div style={{ display: "flex", alignItems: "center", gap: 8, background: "var(--bg-secondary)", borderRadius: 8, padding: "4px 8px" }}>
                      <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} style={{ background: "none", border: "none", color: "var(--text-primary)", cursor: "pointer", display: "flex" }}>
                        <Minus size={14} />
                      </button>
                      <span style={{ fontSize: 14, fontWeight: 600, minWidth: 20, textAlign: "center" }}>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} style={{ background: "none", border: "none", color: "var(--text-primary)", cursor: "pointer", display: "flex" }}>
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
                {/* Remove */}
                <button onClick={() => removeItem(item.productId, item.variant)} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", alignSelf: "flex-start", padding: 4 }}>
                  <X size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div style={{ padding: "20px 24px", borderTop: "1px solid var(--border-subtle)" }}>
            {/* Subtotal */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span style={{ color: "var(--text-secondary)", fontSize: 14 }}>Subtotal</span>
              <span style={{ fontSize: 22, fontWeight: 800 }}>{formatPrice(totalPrice())}</span>
            </div>
            <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 16 }}>Shipping & taxes calculated at checkout</p>

            {/* Auth wall info */}
            {!session && (
              <div style={{ background: "rgba(0,230,118,0.08)", border: "1px solid rgba(0,230,118,0.2)", borderRadius: 10, padding: "10px 14px", marginBottom: 14, fontSize: 13, color: "var(--text-secondary)" }}>
                🔒 Sign in to complete your purchase
              </div>
            )}

            <button className="btn btn-primary btn-lg" style={{ width: "100%" }} onClick={handleCheckout}>
              {session ? "Proceed to Checkout" : "Sign In to Checkout"}
              <ArrowRight size={18} />
            </button>

            <Link href="/products" className="btn btn-ghost" style={{ width: "100%", marginTop: 10, textAlign: "center" }} onClick={onClose}>
              Continue Shopping
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
\n```\n\n\n### File: src\components\layout\Footer.tsx\n\n```tsx\nimport Link from "next/link";
import { Share2, MessageCircle, Play, Mail, Phone } from "lucide-react";

const sports = ["Cricket", "Football", "Tennis", "Basketball", "Running"];
const company = [
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Careers", href: "/careers" },
  { label: "Blog", href: "/blog" },
];
const support = [
  { label: "FAQs", href: "/faqs" },
  { label: "Return Policy", href: "/returns" },
  { label: "Shipping Info", href: "/shipping" },
  { label: "Track Order", href: "/dashboard" },
];

export default function Footer() {
  return (
    <footer style={{ background: "var(--bg-secondary)", borderTop: "1px solid var(--border-subtle)", marginTop: 80 }}>
      <div className="container section-sm">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 48 }}>
          {/* Brand */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <div style={{ width: 40, height: 40, background: "var(--gradient-neon)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Barlow Condensed, sans-serif", fontWeight: 900, fontSize: 20, color: "#000" }}>SS</div>
              <span style={{ fontFamily: "Barlow Condensed, sans-serif", fontWeight: 800, fontSize: 24, color: "var(--text-primary)" }}>Sports Store</span>
            </div>
            <p style={{ color: "var(--text-secondary)", fontSize: 14, lineHeight: 1.7, marginBottom: 20 }}>
              India's premier sports equipment marketplace. Gear up for greatness.
            </p>
            <div style={{ display: "flex", gap: 12 }}>
              {[Share2, MessageCircle, Play].map((Icon, i) => (
                <a key={i} href="#" className="btn btn-ghost btn-icon" style={{ width: 36, height: 36, padding: 0 }}>
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Sports */}
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", marginBottom: 16, textTransform: "uppercase", letterSpacing: "0.08em" }}>Sports</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {sports.map((s) => (
                <Link key={s} href={`/category/${s.toLowerCase()}`} className="nav-link" style={{ padding: 0, fontSize: 14 }}>
                  {s}
                </Link>
              ))}
            </div>
          </div>

          {/* Company */}
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", marginBottom: 16, textTransform: "uppercase", letterSpacing: "0.08em" }}>Company</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {company.map((item) => (
                <Link key={item.href} href={item.href} className="nav-link" style={{ padding: 0, fontSize: 14 }}>
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Support */}
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", marginBottom: 16, textTransform: "uppercase", letterSpacing: "0.08em" }}>Support</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {support.map((item) => (
                <Link key={item.href} href={item.href} className="nav-link" style={{ padding: 0, fontSize: 14 }}>
                  {item.label}
                </Link>
              ))}
            </div>
            <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 8 }}>
              <a href="mailto:support@sportsstore.in" style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-secondary)", fontSize: 13, textDecoration: "none" }}>
                <Mail size={14} /> support@sportsstore.in
              </a>
              <a href="tel:+911800001234" style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-secondary)", fontSize: 13, textDecoration: "none" }}>
                <Phone size={14} /> 1800-00-1234 (Free)
              </a>
            </div>
          </div>
        </div>

        <hr className="divider" style={{ margin: "40px 0 24px" }} />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <p style={{ color: "var(--text-muted)", fontSize: 13 }}>© 2026 Sports Store. All rights reserved.</p>
          <div style={{ display: "flex", gap: 20 }}>
            {["Privacy Policy", "Terms of Service", "Cookie Policy"].map((item) => (
              <a key={item} href="#" style={{ color: "var(--text-muted)", fontSize: 13, textDecoration: "none" }}>{item}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
\n```\n\n\n### File: src\components\layout\Header.tsx\n\n```tsx\n"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useCartStore } from "@/store/cart-store";
import { ShoppingCart, Search, Menu, X, User, Heart, LogOut, LayoutDashboard, Shield, ChevronDown } from "lucide-react";
import AuthModal from "@/components/auth/AuthModal";
import CartDrawer from "@/components/cart/CartDrawer";
import MobileMenu from "@/components/layout/MobileMenu";

const sports = ["Cricket", "Football", "Tennis", "Basketball", "Running"];

export default function Header() {
  const { data: session } = useSession();
  const totalItems = useCartStore((s) => s.totalItems);
  const [scrolled, setScrolled] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isAdmin = (session?.user as any)?.role === "ADMIN";
  const count = totalItems();

  return (
    <>
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          background: scrolled
            ? "rgba(8,12,20,0.95)"
            : "rgba(8,12,20,0.7)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderBottom: scrolled
            ? "1px solid rgba(255,255,255,0.08)"
            : "1px solid transparent",
          transition: "all 0.3s ease",
        }}
      >
        {/* Top bar */}
        <div className="container" style={{ display: "flex", alignItems: "center", height: 64, gap: 16 }}>
          {/* Logo */}
          <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
            <div
              style={{
                width: 36,
                height: 36,
                background: "var(--gradient-neon)",
                borderRadius: 10,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "Barlow Condensed, sans-serif",
                fontWeight: 900,
                fontSize: 18,
                color: "#000",
              }}
            >
              SS
            </div>
            <span
              style={{
                fontFamily: "Barlow Condensed, sans-serif",
                fontWeight: 800,
                fontSize: 22,
                color: "var(--text-primary)",
                letterSpacing: "-0.02em",
              }}
              className="hide-mobile"
            >
              Sports Store
            </span>
          </Link>

          {/* Search */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (searchQuery.trim()) window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`;
            }}
            style={{ flex: 1, position: "relative", maxWidth: 560 }}
          >
            <input
              id="header-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cricket bats, football boots, running shoes..."
              className="input"
              style={{ paddingLeft: 44, paddingRight: 48, height: 44, borderRadius: 24 }}
            />
            <Search
              size={18}
              style={{
                position: "absolute",
                left: 14,
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--text-muted)",
              }}
            />
            <button
              type="submit"
              style={{
                position: "absolute",
                right: 8,
                top: "50%",
                transform: "translateY(-50%)",
                background: "var(--neon-green)",
                border: "none",
                borderRadius: 16,
                padding: "6px 14px",
                fontSize: 12,
                fontWeight: 700,
                color: "#000",
                cursor: "pointer",
              }}
            >
              Go
            </button>
          </form>

          {/* Actions */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
            {/* Wishlist */}
            {session && (
              <Link href="/dashboard/wishlist" className="btn btn-ghost btn-icon hide-mobile" title="Wishlist">
                <Heart size={20} />
              </Link>
            )}

            {/* Cart */}
            <button
              id="cart-button"
              className="btn btn-ghost btn-icon"
              onClick={() => setCartOpen(true)}
              title="Cart"
              style={{ position: "relative" }}
            >
              <ShoppingCart size={20} />
              {count > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: 4,
                    right: 4,
                    width: 18,
                    height: 18,
                    background: "var(--neon-green)",
                    borderRadius: "50%",
                    fontSize: 11,
                    fontWeight: 700,
                    color: "#000",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </button>

            {/* Auth */}
            {session ? (
              <div style={{ position: "relative" }} className="hide-mobile">
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  style={{ gap: 8 }}
                >
                  <User size={16} />
                  <span style={{ maxWidth: 100, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {session.user?.name?.split(" ")[0] || "Account"}
                  </span>
                  <ChevronDown size={14} />
                </button>
                {userMenuOpen && (
                  <div
                    className="card"
                    style={{
                      position: "absolute",
                      right: 0,
                      top: "calc(100% + 8px)",
                      width: 200,
                      padding: 8,
                      zIndex: 200,
                      animation: "scaleIn 0.15s ease",
                    }}
                    onMouseLeave={() => setUserMenuOpen(false)}
                  >
                    <Link href="/dashboard" className="nav-link" style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8, width: "100%" }}>
                      <LayoutDashboard size={16} /> My Locker
                    </Link>
                    {isAdmin && (
                      <Link href="/admin" className="nav-link" style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8, color: "var(--neon-green)", width: "100%" }}>
                        <Shield size={16} /> Admin Panel
                      </Link>
                    )}
                    <hr className="divider" style={{ margin: "8px 0" }} />
                    <button
                      className="btn btn-ghost"
                      onClick={() => signOut()}
                      style={{ width: "100%", justifyContent: "flex-start", gap: 10, padding: "10px 12px" }}
                    >
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                id="signin-button"
                className="btn btn-primary btn-sm hide-mobile"
                onClick={() => setAuthOpen(true)}
              >
                Sign In
              </button>
            )}

            {/* Mobile menu toggle */}
            <button
              className="btn btn-ghost btn-icon hide-desktop"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>

        {/* Category Nav */}
        <div className="hide-mobile" style={{ borderTop: "1px solid var(--border-subtle)" }}>
          <div className="container" style={{ display: "flex", gap: 4, paddingTop: 8, paddingBottom: 8, overflowX: "auto" }}>
            <Link href="/products" className="nav-link" style={{ fontSize: 13, whiteSpace: "nowrap" }}>🏆 All Sports</Link>
            {sports.map((s) => (
              <Link key={s} href={`/category/${s.toLowerCase()}`} className="nav-link" style={{ fontSize: 13, whiteSpace: "nowrap" }}>
                {s}
              </Link>
            ))}
            <Link href="/products?featured=true" className="nav-link" style={{ fontSize: 13, whiteSpace: "nowrap", color: "var(--stadium-gold)" }}>
              ⚡ Deals
            </Link>
          </div>
        </div>
      </header>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} onAuthRequired={() => { setCartOpen(false); setAuthOpen(true); }} />
      <MobileMenu isOpen={mobileOpen} onClose={() => setMobileOpen(false)} onAuthClick={() => { setMobileOpen(false); setAuthOpen(true); }} />
    </>
  );
}
\n```\n\n\n### File: src\components\layout\MobileMenu.tsx\n\n```tsx\n"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { X, Home, ShoppingBag, Heart, LayoutDashboard, Shield, LogOut, User } from "lucide-react";

const sports = ["Cricket", "Football", "Tennis", "Basketball", "Running"];

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthClick: () => void;
}

export default function MobileMenu({ isOpen, onClose, onAuthClick }: MobileMenuProps) {
  const { data: session } = useSession();
  const isAdmin = (session?.user as any)?.role === "ADMIN";

  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 150, backdropFilter: "blur(4px)" }}
      />
      {/* Drawer */}
      <div
        style={{
          position: "fixed",
          left: 0,
          top: 0,
          bottom: 0,
          width: 300,
          background: "var(--bg-secondary)",
          borderRight: "1px solid var(--border-default)",
          zIndex: 200,
          display: "flex",
          flexDirection: "column",
          animation: "slideInRight 0.3s ease",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 20px", borderBottom: "1px solid var(--border-subtle)" }}>
          <span style={{ fontFamily: "Barlow Condensed, sans-serif", fontWeight: 800, fontSize: 22 }}>Menu</span>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={20} /></button>
        </div>

        {/* User Status */}
        <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border-subtle)" }}>
          {session ? (
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: "50%", background: "var(--gradient-neon)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "#000", fontSize: 18 }}>
                {(session.user?.name || "U")[0].toUpperCase()}
              </div>
              <div>
                <p style={{ fontWeight: 600, fontSize: 15 }}>{session.user?.name || "User"}</p>
                <p style={{ color: "var(--text-muted)", fontSize: 12 }}>{session.user?.email}</p>
              </div>
            </div>
          ) : (
            <button className="btn btn-primary" style={{ width: "100%" }} onClick={onAuthClick}>
              <User size={16} /> Sign In / Register
            </button>
          )}
        </div>

        {/* Nav Links */}
        <nav style={{ flex: 1, padding: 12, overflowY: "auto" }}>
          <Link href="/" className="nav-link" style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 10, width: "100%" }} onClick={onClose}>
            <Home size={18} /> Home
          </Link>
          <Link href="/products" className="nav-link" style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 10, width: "100%" }} onClick={onClose}>
            <ShoppingBag size={18} /> All Products
          </Link>

          <p style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em", padding: "16px 16px 8px" }}>Sports</p>
          {sports.map((s) => (
            <Link key={s} href={`/category/${s.toLowerCase()}`} className="nav-link" style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 16px", borderRadius: 10, width: "100%" }} onClick={onClose}>
              {s}
            </Link>
          ))}

          {session && (
            <>
              <hr className="divider" style={{ margin: "12px 0" }} />
              <Link href="/dashboard" className="nav-link" style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 10, width: "100%" }} onClick={onClose}>
                <LayoutDashboard size={18} /> My Locker
              </Link>
              <Link href="/dashboard/wishlist" className="nav-link" style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 10, width: "100%" }} onClick={onClose}>
                <Heart size={18} /> Wishlist
              </Link>
              {isAdmin && (
                <Link href="/admin" className="nav-link" style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 10, color: "var(--neon-green)", width: "100%" }} onClick={onClose}>
                  <Shield size={18} /> Admin Panel
                </Link>
              )}
            </>
          )}
        </nav>

        {/* Sign Out */}
        {session && (
          <div style={{ padding: 12, borderTop: "1px solid var(--border-subtle)" }}>
            <button
              className="btn btn-secondary"
              style={{ width: "100%" }}
              onClick={() => { signOut(); onClose(); }}
            >
              <LogOut size={16} /> Sign Out
            </button>
          </div>
        )}
      </div>
    </>
  );
}
\n```\n\n\n### File: src\components\products\AddToCartButton.tsx\n\n```tsx\n"use client";
import { useState } from "react";
import { useCartStore } from "@/store/cart-store";
import { showToast } from "@/components/ui/Toaster";
import { ShoppingCart, Zap } from "lucide-react";

interface Variant { size?: string; color?: string; stock?: number }
interface Props {
  product: { id: string; name: string; price: number; mrp: number; image: string; variants: Variant[] };
  stock: number;
}

export default function AddToCartButton({ product, stock }: Props) {
  const addItem = useCartStore((s) => s.addItem);
  const [selectedVariant, setSelectedVariant] = useState<Variant | undefined>(undefined);
  const [qty, setQty] = useState(1);

  const handleAdd = () => {
    addItem({
      id: `${product.id}-${Date.now()}`,
      productId: product.id,
      name: product.name,
      price: product.price,
      mrp: product.mrp,
      image: product.image,
      quantity: qty,
      variant: selectedVariant,
    });
    showToast({ type: "success", title: "Added to cart!", message: product.name });
  };

  const sizes = product.variants.filter((v) => v.size).map((v) => v.size!);

  return (
    <div>
      {sizes.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 10, color: "var(--text-secondary)" }}>Select Size</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {sizes.map((size) => (
              <button
                key={size}
                onClick={() => setSelectedVariant({ size })}
                style={{
                  padding: "8px 16px",
                  borderRadius: 8,
                  border: `1.5px solid ${selectedVariant?.size === size ? "var(--neon-green)" : "var(--border-default)"}`,
                  background: selectedVariant?.size === size ? "rgba(0,230,118,0.1)" : "var(--bg-elevated)",
                  color: selectedVariant?.size === size ? "var(--neon-green)" : "var(--text-primary)",
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: 14,
                  transition: "all 0.2s",
                }}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: "var(--bg-elevated)", borderRadius: 10, padding: "6px 12px", border: "1px solid var(--border-default)" }}>
          <button onClick={() => setQty(Math.max(1, qty - 1))} style={{ background: "none", border: "none", color: "var(--text-primary)", cursor: "pointer", fontSize: 18, lineHeight: 1, padding: "0 4px" }}>-</button>
          <span style={{ fontWeight: 700, fontSize: 16, minWidth: 28, textAlign: "center" }}>{qty}</span>
          <button onClick={() => setQty(Math.min(stock, qty + 1))} style={{ background: "none", border: "none", color: "var(--text-primary)", cursor: "pointer", fontSize: 18, lineHeight: 1, padding: "0 4px" }}>+</button>
        </div>
        <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{stock} available</span>
      </div>

      <div style={{ display: "flex", gap: 12 }}>
        <button
          className="btn btn-primary btn-lg"
          style={{ flex: 1 }}
          onClick={handleAdd}
          disabled={stock === 0}
          id="add-to-cart-btn"
        >
          <ShoppingCart size={18} />
          {stock === 0 ? "Out of Stock" : "Add to Cart"}
        </button>
        <button
          className="btn btn-secondary btn-lg"
          onClick={() => { handleAdd(); window.location.href = "/checkout"; }}
          disabled={stock === 0}
          style={{ flex: 1 }}
          id="buy-now-btn"
        >
          <Zap size={18} /> Buy Now
        </button>
      </div>
    </div>
  );
}
\n```\n\n\n### File: src\components\products\FilterDrawer.tsx\n\n```tsx\n"use client";
import { useState, useTransition } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { SlidersHorizontal, X, ChevronDown, ChevronUp } from "lucide-react";

interface FilterDrawerProps {
  sport: string;
  brands: string[];
  totalCount: number;
}

const skillLevels = ["BEGINNER", "INTERMEDIATE", "PRO"];
const discountOptions = [
  { label: "10% or more", value: "10" },
  { label: "25% or more", value: "25" },
  { label: "40% or more", value: "40" },
  { label: "Clearance 50%+", value: "50" },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ borderBottom: "1px solid var(--border-subtle)", paddingBottom: 16, marginBottom: 16 }}>
      <button
        onClick={() => setOpen(!open)}
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", background: "none", border: "none", color: "var(--text-primary)", cursor: "pointer", paddingBottom: 12, fontWeight: 600, fontSize: 14 }}
      >
        {title}
        {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      {open && children}
    </div>
  );
}

export default function FilterDrawer({ sport, brands, totalCount }: FilterDrawerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    searchParams.get("skill")?.split(",") || []
  );
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    searchParams.get("brand")?.split(",") || []
  );
  const [selectedDiscount, setSelectedDiscount] = useState(searchParams.get("minDiscount") || "");
  const [brandSearch, setBrandSearch] = useState("");

  const applyFilters = () => {
    const params = new URLSearchParams();
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (selectedSkills.length) params.set("skill", selectedSkills.join(","));
    if (selectedBrands.length) params.set("brand", selectedBrands.join(","));
    if (selectedDiscount) params.set("minDiscount", selectedDiscount);
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  const clearFilters = () => {
    setMinPrice(""); setMaxPrice("");
    setSelectedSkills([]); setSelectedBrands([]);
    setSelectedDiscount("");
    startTransition(() => { router.push(pathname); });
  };

  const toggleSkill = (skill: string) =>
    setSelectedSkills((prev) => prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]);
  const toggleBrand = (brand: string) =>
    setSelectedBrands((prev) => prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]);

  const filteredBrands = brands.filter((b) =>
    b.toLowerCase().includes(brandSearch.toLowerCase())
  );

  const hasFilters = minPrice || maxPrice || selectedSkills.length || selectedBrands.length || selectedDiscount;

  return (
    <div className="card" style={{ padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <SlidersHorizontal size={18} style={{ color: "var(--neon-green)" }} />
          <span style={{ fontWeight: 700, fontSize: 16 }}>Filters</span>
        </div>
        {hasFilters && (
          <button onClick={clearFilters} className="btn btn-ghost btn-sm" style={{ color: "var(--neon-green)", fontSize: 12 }}>
            Clear All
          </button>
        )}
      </div>

      {/* Price Range */}
      <Section title="Price Range">
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input className="input" placeholder="Min ₹" type="number" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} style={{ padding: "8px 10px", fontSize: 13 }} />
          <span style={{ color: "var(--text-muted)" }}>–</span>
          <input className="input" placeholder="Max ₹" type="number" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} style={{ padding: "8px 10px", fontSize: 13 }} />
        </div>
      </Section>

      {/* Skill Level */}
      <Section title="Skill Level">
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {skillLevels.map((skill) => (
            <label key={skill} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={selectedSkills.includes(skill)}
                onChange={() => toggleSkill(skill)}
                style={{ width: 16, height: 16, accentColor: "var(--neon-green)", cursor: "pointer" }}
              />
              <span style={{ fontSize: 14 }}>
                {skill === "BEGINNER" ? "🟦 Beginner" : skill === "INTERMEDIATE" ? "🟨 Intermediate" : "🟩 Pro / Elite"}
              </span>
            </label>
          ))}
        </div>
      </Section>

      {/* Brand */}
      {brands.length > 0 && (
        <Section title="Brand">
          <input
            className="input"
            placeholder="Search brands..."
            value={brandSearch}
            onChange={(e) => setBrandSearch(e.target.value)}
            style={{ marginBottom: 10, padding: "6px 12px", fontSize: 13 }}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 200, overflowY: "auto" }}>
            {filteredBrands.map((brand) => (
              <label key={brand} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand)}
                  onChange={() => toggleBrand(brand)}
                  style={{ width: 16, height: 16, accentColor: "var(--neon-green)", cursor: "pointer" }}
                />
                <span style={{ fontSize: 14 }}>{brand}</span>
              </label>
            ))}
          </div>
        </Section>
      )}

      {/* Discount */}
      <Section title="Discount">
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {discountOptions.map((opt) => (
            <label key={opt.value} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
              <input
                type="radio"
                name="discount"
                checked={selectedDiscount === opt.value}
                onChange={() => setSelectedDiscount(opt.value)}
                style={{ width: 16, height: 16, accentColor: "var(--neon-green)", cursor: "pointer" }}
              />
              <span style={{ fontSize: 14 }}>{opt.label}</span>
            </label>
          ))}
        </div>
      </Section>

      {/* Apply Button */}
      <button
        className="btn btn-primary"
        style={{ width: "100%", marginTop: 8 }}
        onClick={applyFilters}
        disabled={isPending}
      >
        {isPending ? "Applying..." : `Show ${totalCount} Results`}
      </button>
    </div>
  );
}
\n```\n\n\n### File: src\components\products\ProductCard.tsx\n\n```tsx\n"use client";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { useCartStore } from "@/store/cart-store";
import { formatPrice, calculateDiscount } from "@/lib/utils";
import { showToast } from "@/components/ui/Toaster";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    brand: string;
    price: number;
    mrp: number;
    images: string[];
    skillLevel: string;
    sport: string;
    stock: number;
    isFeatured?: boolean;
  };
}

const skillColors: Record<string, string> = {
  BEGINNER: "badge-blue",
  INTERMEDIATE: "badge-gold",
  PRO: "badge-green",
};

export default function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const discount = calculateDiscount(product.mrp, product.price);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      id: `${product.id}-${Date.now()}`,
      productId: product.id,
      name: product.name,
      price: product.price,
      mrp: product.mrp,
      image: product.images[0],
      quantity: 1,
    });
    showToast({ type: "success", title: "Added to cart!", message: product.name });
  };

  return (
    <Link href={`/product/${product.slug}`} className="product-card" style={{ display: "block", textDecoration: "none" }}>
      {/* Image */}
      <div style={{ position: "relative", aspectRatio: "4/3", overflow: "hidden", background: "var(--bg-elevated)" }}>
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          style={{ objectFit: "cover", transition: "transform 0.4s ease" }}
          onMouseOver={(e) => (e.currentTarget.style.transform = "scale(1.06)")}
          onMouseOut={(e) => (e.currentTarget.style.transform = "scale(1)")}
        />

        {/* Discount badge */}
        {discount > 0 && (
          <div className="discount-badge">{discount}% OFF</div>
        )}

        {/* Out of stock */}
        {product.stock === 0 && (
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span className="badge badge-red">Out of Stock</span>
          </div>
        )}

        {/* Wishlist */}
        <button
          className="wishlist-btn"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            showToast({ type: "info", title: "Added to wishlist" });
          }}
        >
          <Heart size={16} style={{ color: "var(--text-secondary)" }} />
        </button>

        {/* Quick Add */}
        {product.stock > 0 && (
          <button
            onClick={handleAddToCart}
            style={{
              position: "absolute",
              bottom: 12,
              left: "50%",
              transform: "translateX(-50%)",
              background: "var(--neon-green)",
              border: "none",
              borderRadius: 20,
              padding: "8px 18px",
              fontSize: 13,
              fontWeight: 700,
              color: "#000",
              cursor: "pointer",
              opacity: 0,
              transition: "opacity 0.2s",
              whiteSpace: "nowrap",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
            className="quick-add-btn"
            id={`add-cart-${product.id}`}
          >
            <ShoppingCart size={14} /> Add to Cart
          </button>
        )}
      </div>

      {/* Info */}
      <div style={{ padding: "14px 16px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>{product.brand}</span>
          <span className={`badge ${skillColors[product.skillLevel] || "badge-gray"}`} style={{ fontSize: 10 }}>{product.skillLevel}</span>
        </div>
        <h3 style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)", marginBottom: 10, lineHeight: 1.4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {product.name}
        </h3>

        {/* Ratings placeholder */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
          <div className="stars">
            {[1,2,3,4,5].map((i) => <Star key={i} size={12} fill={i <= 4 ? "currentColor" : "none"} />)}
          </div>
          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>(42)</span>
        </div>

        {/* Price */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span className="price-current">{formatPrice(product.price)}</span>
          {product.mrp > product.price && (
            <span className="price-original">{formatPrice(product.mrp)}</span>
          )}
          {discount > 0 && (
            <span className="price-discount">{discount}% off</span>
          )}
        </div>
      </div>
    </Link>
  );
}
\n```\n\n\n### File: src\components\Providers.tsx\n\n```tsx\n"use client";
import { SessionProvider } from "next-auth/react";
import { CartProvider } from "@/store/cart-store";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <CartProvider>{children}</CartProvider>
    </SessionProvider>
  );
}
\n```\n\n\n### File: src\components\ui\Toaster.tsx\n\n```tsx\n"use client";
import { useState, useCallback } from "react";
import { createContext, useContext } from "react";
import { CheckCircle, XCircle, Info, AlertTriangle, X } from "lucide-react";

type ToastType = "success" | "error" | "info" | "warning";

interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
}

interface ToastContextValue {
  toast: (opts: { type: ToastType; title: string; message?: string }) => void;
}

const ToastContext = createContext<ToastContextValue>({ toast: () => {} });
export const useToast = () => useContext(ToastContext);

const icons = {
  success: CheckCircle,
  error: XCircle,
  info: Info,
  warning: AlertTriangle,
};

const colors: Record<ToastType, string> = {
  success: "var(--neon-green)",
  error: "#FF5252",
  info: "#64B5F6",
  warning: "var(--stadium-gold)",
};

let _toast: ToastContextValue["toast"] = () => {};
export const showToast = (opts: Parameters<typeof _toast>[0]) => _toast(opts);

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const toast = useCallback(({ type, title, message }: { type: ToastType; title: string; message?: string }) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, type, title, message }]);
    setTimeout(() => dismiss(id), 4000);
  }, [dismiss]);

  _toast = toast;

  return (
    <ToastContext.Provider value={{ toast }}>
      <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 9999, display: "flex", flexDirection: "column", gap: 10, maxWidth: 360 }}>
        {toasts.map((t) => {
          const Icon = icons[t.type];
          return (
            <div
              key={t.id}
              className="animate-slide-in-right"
              style={{
                background: "var(--bg-elevated)",
                border: `1px solid ${colors[t.type]}30`,
                borderLeft: `4px solid ${colors[t.type]}`,
                borderRadius: 12,
                padding: "14px 16px",
                boxShadow: "var(--shadow-lg)",
                display: "flex",
                alignItems: "flex-start",
                gap: 12,
              }}
            >
              <Icon size={20} style={{ color: colors[t.type], flexShrink: 0, marginTop: 1 }} />
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600, fontSize: 14 }}>{t.title}</p>
                {t.message && <p style={{ color: "var(--text-secondary)", fontSize: 13, marginTop: 2 }}>{t.message}</p>}
              </div>
              <button
                onClick={() => dismiss(t.id)}
                style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: 2 }}
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
\n```\n\n\n### File: src\lib\auth.ts\n\n```ts\nimport NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Apple from "next-auth/providers/apple";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    Apple({
      clientId: process.env.APPLE_ID!,
      clientSecret: process.env.APPLE_SECRET!,
    }),
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = credentials.email as string;
        const password = credentials.password as string;

        // Check for admin login
        if (
          email === process.env.ADMIN_EMAIL &&
          process.env.ADMIN_PASSWORD_HASH
        ) {
          const isValid = await bcrypt.compare(
            password,
            process.env.ADMIN_PASSWORD_HASH
          );
          if (isValid) {
            // Ensure admin user exists in DB
            let adminUser = await prisma.user.findUnique({ where: { email } });
            if (!adminUser) {
              adminUser = await prisma.user.create({
                data: {
                  email,
                  name: "Admin",
                  role: "ADMIN",
                  password: process.env.ADMIN_PASSWORD_HASH,
                },
              });
            }
            return adminUser;
          }
        }

        // Regular user login
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.password) return null;

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) return null;

        return user;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role;
        (session.user as any).id = token.id;
      }
      return session;
    },
  },
});
\n```\n\n\n### File: src\lib\extended-seed-data.ts\n\n```ts\nexport const extendedProducts = [
  {
    "name": "Nike Performance Official Ball",
    "slug": "nike-performance-official-ball-0",
    "description": "High-quality official ball from Nike. Designed for optimal performance in basketball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Basketball",
    "brand": "Nike",
    "price": 7250,
    "mrp": 10237,
    "stock": 50,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1546519638405-a9f9ec1dca79?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "basketball",
      "nike",
      "official"
    ],
    "isFeatured": false,
    "categorySlug": "basketball"
  },
  {
    "name": "Head Speed Racket",
    "slug": "head-speed-racket-1",
    "description": "High-quality racket from Head. Designed for optimal performance in tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Tennis",
    "brand": "Head",
    "price": 7499,
    "mrp": 8386,
    "stock": 12,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "tennis",
      "head",
      "racket"
    ],
    "isFeatured": false,
    "categorySlug": "tennis"
  },
  {
    "name": "Stiga Advanced Table Net",
    "slug": "stiga-advanced-table-net-2",
    "description": "High-quality table net from Stiga. Designed for optimal performance in table tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Table Tennis",
    "brand": "Stiga",
    "price": 9476,
    "mrp": 12926,
    "stock": 44,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "table tennis",
      "stiga",
      "table"
    ],
    "isFeatured": false,
    "categorySlug": "table tennis"
  },
  {
    "name": "SG Power Bat",
    "slug": "sg-power-bat-3",
    "description": "High-quality bat from SG. Designed for optimal performance in cricket. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cricket",
    "brand": "SG",
    "price": 6033,
    "mrp": 8338,
    "stock": 30,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cricket",
      "sg",
      "bat"
    ],
    "isFeatured": true,
    "categorySlug": "cricket"
  },
  {
    "name": "Joola Power Balls (6-Pack)",
    "slug": "joola-power-balls-6-pack--4",
    "description": "High-quality balls (6-pack) from Joola. Designed for optimal performance in table tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Table Tennis",
    "brand": "Joola",
    "price": 5061,
    "mrp": 7418,
    "stock": 9,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "table tennis",
      "joola",
      "balls"
    ],
    "isFeatured": false,
    "categorySlug": "table tennis"
  },
  {
    "name": "Brooks Ultra Moisture-Wicking Shirt",
    "slug": "brooks-ultra-moisture-wicking-shirt-5",
    "description": "High-quality moisture-wicking shirt from Brooks. Designed for optimal performance in running. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Running",
    "brand": "Brooks",
    "price": 11353,
    "mrp": 14643,
    "stock": 11,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "running",
      "brooks",
      "moisture-wicking"
    ],
    "isFeatured": false,
    "categorySlug": "running"
  },
  {
    "name": "Trek Aero Road Bike",
    "slug": "trek-aero-road-bike-6",
    "description": "High-quality road bike from Trek. Designed for optimal performance in cycling. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cycling",
    "brand": "Trek",
    "price": 6076,
    "mrp": 7269,
    "stock": 28,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cycling",
      "trek",
      "road"
    ],
    "isFeatured": true,
    "categorySlug": "cycling"
  },
  {
    "name": "New Balance Pro Moisture-Wicking Shirt",
    "slug": "new-balance-pro-moisture-wicking-shirt-7",
    "description": "High-quality moisture-wicking shirt from New Balance. Designed for optimal performance in running. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Running",
    "brand": "New Balance",
    "price": 4592,
    "mrp": 5733,
    "stock": 48,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "running",
      "new balance",
      "moisture-wicking"
    ],
    "isFeatured": false,
    "categorySlug": "running"
  },
  {
    "name": "SG Aero Bat",
    "slug": "sg-aero-bat-8",
    "description": "High-quality bat from SG. Designed for optimal performance in cricket. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cricket",
    "brand": "SG",
    "price": 10306,
    "mrp": 14665,
    "stock": 28,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cricket",
      "sg",
      "bat"
    ],
    "isFeatured": false,
    "categorySlug": "cricket"
  },
  {
    "name": "Brooks Performance Shoes",
    "slug": "brooks-performance-shoes-9",
    "description": "High-quality shoes from Brooks. Designed for optimal performance in running. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Running",
    "brand": "Brooks",
    "price": 6218,
    "mrp": 9452,
    "stock": 21,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "running",
      "brooks",
      "shoes"
    ],
    "isFeatured": true,
    "categorySlug": "running"
  },
  {
    "name": "SG Max Bat",
    "slug": "sg-max-bat-10",
    "description": "High-quality bat from SG. Designed for optimal performance in cricket. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cricket",
    "brand": "SG",
    "price": 1255,
    "mrp": 1427,
    "stock": 10,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cricket",
      "sg",
      "bat"
    ],
    "isFeatured": true,
    "categorySlug": "cricket"
  },
  {
    "name": "Butterfly Ultra Balls (6-Pack)",
    "slug": "butterfly-ultra-balls-6-pack--11",
    "description": "High-quality balls (6-pack) from Butterfly. Designed for optimal performance in table tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Table Tennis",
    "brand": "Butterfly",
    "price": 1492,
    "mrp": 1892,
    "stock": 36,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "table tennis",
      "butterfly",
      "balls"
    ],
    "isFeatured": false,
    "categorySlug": "table tennis"
  },
  {
    "name": "Jordan Elite Official Ball",
    "slug": "jordan-elite-official-ball-12",
    "description": "High-quality official ball from Jordan. Designed for optimal performance in basketball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Basketball",
    "brand": "Jordan",
    "price": 4853,
    "mrp": 5252,
    "stock": 11,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1546519638405-a9f9ec1dca79?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "basketball",
      "jordan",
      "official"
    ],
    "isFeatured": false,
    "categorySlug": "basketball"
  },
  {
    "name": "Cannondale Aero Road Bike",
    "slug": "cannondale-aero-road-bike-13",
    "description": "High-quality road bike from Cannondale. Designed for optimal performance in cycling. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cycling",
    "brand": "Cannondale",
    "price": 8175,
    "mrp": 13507,
    "stock": 37,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cycling",
      "cannondale",
      "road"
    ],
    "isFeatured": false,
    "categorySlug": "cycling"
  },
  {
    "name": "Mikasa Aero Match Ball",
    "slug": "mikasa-aero-match-ball-14",
    "description": "High-quality match ball from Mikasa. Designed for optimal performance in volleyball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Volleyball",
    "brand": "Mikasa",
    "price": 8594,
    "mrp": 12843,
    "stock": 22,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "volleyball",
      "mikasa",
      "match"
    ],
    "isFeatured": true,
    "categorySlug": "volleyball"
  },
  {
    "name": "Yonex Elite Grip Tape",
    "slug": "yonex-elite-grip-tape-15",
    "description": "High-quality grip tape from Yonex. Designed for optimal performance in tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Tennis",
    "brand": "Yonex",
    "price": 4166,
    "mrp": 4302,
    "stock": 10,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "tennis",
      "yonex",
      "grip"
    ],
    "isFeatured": false,
    "categorySlug": "tennis"
  },
  {
    "name": "Specialized Speed Bib Shorts",
    "slug": "specialized-speed-bib-shorts-16",
    "description": "High-quality bib shorts from Specialized. Designed for optimal performance in cycling. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cycling",
    "brand": "Specialized",
    "price": 9469,
    "mrp": 14108,
    "stock": 27,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cycling",
      "specialized",
      "bib"
    ],
    "isFeatured": true,
    "categorySlug": "cycling"
  },
  {
    "name": "JadeYoga Premium Foam Block",
    "slug": "jadeyoga-premium-foam-block-17",
    "description": "High-quality foam block from JadeYoga. Designed for optimal performance in yoga. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Yoga",
    "brand": "JadeYoga",
    "price": 7186,
    "mrp": 8223,
    "stock": 13,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "yoga",
      "jadeyoga",
      "foam"
    ],
    "isFeatured": true,
    "categorySlug": "yoga"
  },
  {
    "name": "Easton Speed Metal Bat",
    "slug": "easton-speed-metal-bat-18",
    "description": "High-quality metal bat from Easton. Designed for optimal performance in baseball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Baseball",
    "brand": "Easton",
    "price": 1510,
    "mrp": 2116,
    "stock": 43,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1508344928928-7137b67de092?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "baseball",
      "easton",
      "metal"
    ],
    "isFeatured": true,
    "categorySlug": "baseball"
  },
  {
    "name": "Trek Pro Helmet",
    "slug": "trek-pro-helmet-19",
    "description": "High-quality helmet from Trek. Designed for optimal performance in cycling. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cycling",
    "brand": "Trek",
    "price": 6074,
    "mrp": 7842,
    "stock": 32,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cycling",
      "trek",
      "helmet"
    ],
    "isFeatured": false,
    "categorySlug": "cycling"
  },
  {
    "name": "Callaway Aero Driver",
    "slug": "callaway-aero-driver-20",
    "description": "High-quality driver from Callaway. Designed for optimal performance in golf. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Golf",
    "brand": "Callaway",
    "price": 8642,
    "mrp": 9654,
    "stock": 34,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "golf",
      "callaway",
      "driver"
    ],
    "isFeatured": false,
    "categorySlug": "golf"
  },
  {
    "name": "Asics Elite Shoes",
    "slug": "asics-elite-shoes-21",
    "description": "High-quality shoes from Asics. Designed for optimal performance in running. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Running",
    "brand": "Asics",
    "price": 4998,
    "mrp": 5404,
    "stock": 15,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "running",
      "asics",
      "shoes"
    ],
    "isFeatured": true,
    "categorySlug": "running"
  },
  {
    "name": "Wilson Power Official Ball",
    "slug": "wilson-power-official-ball-22",
    "description": "High-quality official ball from Wilson. Designed for optimal performance in basketball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Basketball",
    "brand": "Wilson",
    "price": 10266,
    "mrp": 14155,
    "stock": 27,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1546519638405-a9f9ec1dca79?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "basketball",
      "wilson",
      "official"
    ],
    "isFeatured": false,
    "categorySlug": "basketball"
  },
  {
    "name": "TaylorMade Performance Driver",
    "slug": "taylormade-performance-driver-23",
    "description": "High-quality driver from TaylorMade. Designed for optimal performance in golf. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Golf",
    "brand": "TaylorMade",
    "price": 3271,
    "mrp": 4915,
    "stock": 46,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "golf",
      "taylormade",
      "driver"
    ],
    "isFeatured": false,
    "categorySlug": "golf"
  },
  {
    "name": "DHS Pro Balls (6-Pack)",
    "slug": "dhs-pro-balls-6-pack--24",
    "description": "High-quality balls (6-pack) from DHS. Designed for optimal performance in table tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Table Tennis",
    "brand": "DHS",
    "price": 12511,
    "mrp": 14274,
    "stock": 30,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "table tennis",
      "dhs",
      "balls"
    ],
    "isFeatured": false,
    "categorySlug": "table tennis"
  },
  {
    "name": "Under Armour Classic Boots",
    "slug": "under-armour-classic-boots-25",
    "description": "High-quality boots from Under Armour. Designed for optimal performance in football. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Football",
    "brand": "Under Armour",
    "price": 2080,
    "mrp": 3213,
    "stock": 13,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "football",
      "under armour",
      "boots"
    ],
    "isFeatured": true,
    "categorySlug": "football"
  },
  {
    "name": "Spalding Advanced Hoop Net",
    "slug": "spalding-advanced-hoop-net-26",
    "description": "High-quality hoop net from Spalding. Designed for optimal performance in basketball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Basketball",
    "brand": "Spalding",
    "price": 10683,
    "mrp": 14581,
    "stock": 21,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1546519638405-a9f9ec1dca79?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "basketball",
      "spalding",
      "hoop"
    ],
    "isFeatured": false,
    "categorySlug": "basketball"
  },
  {
    "name": "SS Performance Batting Gloves",
    "slug": "ss-performance-batting-gloves-27",
    "description": "High-quality batting gloves from SS. Designed for optimal performance in cricket. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cricket",
    "brand": "SS",
    "price": 4903,
    "mrp": 5166,
    "stock": 37,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cricket",
      "ss",
      "batting"
    ],
    "isFeatured": false,
    "categorySlug": "cricket"
  },
  {
    "name": "Joola Elite Shoe",
    "slug": "joola-elite-shoe-28",
    "description": "High-quality shoe from Joola. Designed for optimal performance in table tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Table Tennis",
    "brand": "Joola",
    "price": 7316,
    "mrp": 11882,
    "stock": 12,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "table tennis",
      "joola",
      "shoe"
    ],
    "isFeatured": false,
    "categorySlug": "table tennis"
  },
  {
    "name": "Arena Premium Goggles",
    "slug": "arena-premium-goggles-29",
    "description": "High-quality goggles from Arena. Designed for optimal performance in swimming. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Swimming",
    "brand": "Arena",
    "price": 10815,
    "mrp": 14358,
    "stock": 6,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "swimming",
      "arena",
      "goggles"
    ],
    "isFeatured": true,
    "categorySlug": "swimming"
  },
  {
    "name": "Mikasa Elite Knee Pads",
    "slug": "mikasa-elite-knee-pads-30",
    "description": "High-quality knee pads from Mikasa. Designed for optimal performance in volleyball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Volleyball",
    "brand": "Mikasa",
    "price": 9336,
    "mrp": 12293,
    "stock": 46,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "volleyball",
      "mikasa",
      "knee"
    ],
    "isFeatured": false,
    "categorySlug": "volleyball"
  },
  {
    "name": "Title Premium Training Gloves",
    "slug": "title-premium-training-gloves-31",
    "description": "High-quality training gloves from Title. Designed for optimal performance in boxing. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Boxing",
    "brand": "Title",
    "price": 7307,
    "mrp": 10958,
    "stock": 53,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "boxing",
      "title",
      "training"
    ],
    "isFeatured": false,
    "categorySlug": "boxing"
  },
  {
    "name": "Mikasa Classic Ankle Braces",
    "slug": "mikasa-classic-ankle-braces-32",
    "description": "High-quality ankle braces from Mikasa. Designed for optimal performance in volleyball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Volleyball",
    "brand": "Mikasa",
    "price": 7831,
    "mrp": 10386,
    "stock": 19,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "volleyball",
      "mikasa",
      "ankle"
    ],
    "isFeatured": false,
    "categorySlug": "volleyball"
  },
  {
    "name": "Cobra Ultra Putter",
    "slug": "cobra-ultra-putter-33",
    "description": "High-quality putter from Cobra. Designed for optimal performance in golf. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Golf",
    "brand": "Cobra",
    "price": 9635,
    "mrp": 9976,
    "stock": 43,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "golf",
      "cobra",
      "putter"
    ],
    "isFeatured": false,
    "categorySlug": "golf"
  },
  {
    "name": "Marucci Power Glove",
    "slug": "marucci-power-glove-34",
    "description": "High-quality glove from Marucci. Designed for optimal performance in baseball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Baseball",
    "brand": "Marucci",
    "price": 4184,
    "mrp": 5158,
    "stock": 51,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1508344928928-7137b67de092?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "baseball",
      "marucci",
      "glove"
    ],
    "isFeatured": true,
    "categorySlug": "baseball"
  },
  {
    "name": "JadeYoga Performance Yoga Mat",
    "slug": "jadeyoga-performance-yoga-mat-35",
    "description": "High-quality yoga mat from JadeYoga. Designed for optimal performance in yoga. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Yoga",
    "brand": "JadeYoga",
    "price": 4473,
    "mrp": 6028,
    "stock": 19,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "yoga",
      "jadeyoga",
      "yoga"
    ],
    "isFeatured": true,
    "categorySlug": "yoga"
  },
  {
    "name": "Asics Advanced Court Shoes",
    "slug": "asics-advanced-court-shoes-36",
    "description": "High-quality court shoes from Asics. Designed for optimal performance in volleyball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Volleyball",
    "brand": "Asics",
    "price": 8159,
    "mrp": 10898,
    "stock": 10,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "volleyball",
      "asics",
      "court"
    ],
    "isFeatured": false,
    "categorySlug": "volleyball"
  },
  {
    "name": "Alo Max Yoga Pants",
    "slug": "alo-max-yoga-pants-37",
    "description": "High-quality yoga pants from Alo. Designed for optimal performance in yoga. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Yoga",
    "brand": "Alo",
    "price": 3608,
    "mrp": 3697,
    "stock": 27,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "yoga",
      "alo",
      "yoga"
    ],
    "isFeatured": false,
    "categorySlug": "yoga"
  },
  {
    "name": "MRF Power Helmet",
    "slug": "mrf-power-helmet-38",
    "description": "High-quality helmet from MRF. Designed for optimal performance in cricket. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cricket",
    "brand": "MRF",
    "price": 1001,
    "mrp": 1178,
    "stock": 42,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cricket",
      "mrf",
      "helmet"
    ],
    "isFeatured": false,
    "categorySlug": "cricket"
  },
  {
    "name": "Mizuno Power Shin Guards",
    "slug": "mizuno-power-shin-guards-39",
    "description": "High-quality shin guards from Mizuno. Designed for optimal performance in football. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Football",
    "brand": "Mizuno",
    "price": 2078,
    "mrp": 3112,
    "stock": 30,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "football",
      "mizuno",
      "shin"
    ],
    "isFeatured": false,
    "categorySlug": "football"
  },
  {
    "name": "Title Ultra Training Gloves",
    "slug": "title-ultra-training-gloves-40",
    "description": "High-quality training gloves from Title. Designed for optimal performance in boxing. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Boxing",
    "brand": "Title",
    "price": 13428,
    "mrp": 15534,
    "stock": 13,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "boxing",
      "title",
      "training"
    ],
    "isFeatured": false,
    "categorySlug": "boxing"
  },
  {
    "name": "New Balance Performance Running Socks",
    "slug": "new-balance-performance-running-socks-41",
    "description": "High-quality running socks from New Balance. Designed for optimal performance in running. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Running",
    "brand": "New Balance",
    "price": 8047,
    "mrp": 10291,
    "stock": 11,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "running",
      "new balance",
      "running"
    ],
    "isFeatured": false,
    "categorySlug": "running"
  },
  {
    "name": "Gaiam Pro Stretching Strap",
    "slug": "gaiam-pro-stretching-strap-42",
    "description": "High-quality stretching strap from Gaiam. Designed for optimal performance in yoga. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Yoga",
    "brand": "Gaiam",
    "price": 742,
    "mrp": 1118,
    "stock": 5,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "yoga",
      "gaiam",
      "stretching"
    ],
    "isFeatured": false,
    "categorySlug": "yoga"
  },
  {
    "name": "Nike Ultra Official Ball",
    "slug": "nike-ultra-official-ball-43",
    "description": "High-quality official ball from Nike. Designed for optimal performance in basketball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Basketball",
    "brand": "Nike",
    "price": 3703,
    "mrp": 5545,
    "stock": 16,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1546519638405-a9f9ec1dca79?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "basketball",
      "nike",
      "official"
    ],
    "isFeatured": false,
    "categorySlug": "basketball"
  },
  {
    "name": "Cleto Reyes Performance Training Gloves",
    "slug": "cleto-reyes-performance-training-gloves-44",
    "description": "High-quality training gloves from Cleto Reyes. Designed for optimal performance in boxing. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Boxing",
    "brand": "Cleto Reyes",
    "price": 3681,
    "mrp": 4198,
    "stock": 30,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "boxing",
      "cleto reyes",
      "training"
    ],
    "isFeatured": false,
    "categorySlug": "boxing"
  },
  {
    "name": "Easton Advanced Wood Bat",
    "slug": "easton-advanced-wood-bat-45",
    "description": "High-quality wood bat from Easton. Designed for optimal performance in baseball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Baseball",
    "brand": "Easton",
    "price": 2985,
    "mrp": 3588,
    "stock": 28,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1508344928928-7137b67de092?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "baseball",
      "easton",
      "wood"
    ],
    "isFeatured": false,
    "categorySlug": "baseball"
  },
  {
    "name": "Saucony Max Shorts",
    "slug": "saucony-max-shorts-46",
    "description": "High-quality shorts from Saucony. Designed for optimal performance in running. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Running",
    "brand": "Saucony",
    "price": 2227,
    "mrp": 2512,
    "stock": 10,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "running",
      "saucony",
      "shorts"
    ],
    "isFeatured": false,
    "categorySlug": "running"
  },
  {
    "name": "Dunlop Pro Tennis Balls (3-Pack)",
    "slug": "dunlop-pro-tennis-balls-3-pack--47",
    "description": "High-quality tennis balls (3-pack) from Dunlop. Designed for optimal performance in tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Tennis",
    "brand": "Dunlop",
    "price": 2422,
    "mrp": 2540,
    "stock": 36,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "tennis",
      "dunlop",
      "tennis"
    ],
    "isFeatured": false,
    "categorySlug": "tennis"
  },
  {
    "name": "Under Armour Premium Hoop Net",
    "slug": "under-armour-premium-hoop-net-48",
    "description": "High-quality hoop net from Under Armour. Designed for optimal performance in basketball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Basketball",
    "brand": "Under Armour",
    "price": 1240,
    "mrp": 1726,
    "stock": 13,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1546519638405-a9f9ec1dca79?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "basketball",
      "under armour",
      "hoop"
    ],
    "isFeatured": false,
    "categorySlug": "basketball"
  },
  {
    "name": "Donic Performance Robot Server",
    "slug": "donic-performance-robot-server-49",
    "description": "High-quality robot server from Donic. Designed for optimal performance in table tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Table Tennis",
    "brand": "Donic",
    "price": 8716,
    "mrp": 11110,
    "stock": 18,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "table tennis",
      "donic",
      "robot"
    ],
    "isFeatured": true,
    "categorySlug": "table tennis"
  },
  {
    "name": "Titleist Classic Iron Set",
    "slug": "titleist-classic-iron-set-50",
    "description": "High-quality iron set from Titleist. Designed for optimal performance in golf. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Golf",
    "brand": "Titleist",
    "price": 1884,
    "mrp": 2468,
    "stock": 7,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "golf",
      "titleist",
      "iron"
    ],
    "isFeatured": true,
    "categorySlug": "golf"
  },
  {
    "name": "TaylorMade Speed Golf Glove",
    "slug": "taylormade-speed-golf-glove-51",
    "description": "High-quality golf glove from TaylorMade. Designed for optimal performance in golf. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Golf",
    "brand": "TaylorMade",
    "price": 10891,
    "mrp": 12264,
    "stock": 23,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "golf",
      "taylormade",
      "golf"
    ],
    "isFeatured": false,
    "categorySlug": "golf"
  },
  {
    "name": "Molten Pro Ankle Braces",
    "slug": "molten-pro-ankle-braces-52",
    "description": "High-quality ankle braces from Molten. Designed for optimal performance in volleyball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Volleyball",
    "brand": "Molten",
    "price": 2661,
    "mrp": 3023,
    "stock": 34,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "volleyball",
      "molten",
      "ankle"
    ],
    "isFeatured": false,
    "categorySlug": "volleyball"
  },
  {
    "name": "Manduka Speed Yoga Pants",
    "slug": "manduka-speed-yoga-pants-53",
    "description": "High-quality yoga pants from Manduka. Designed for optimal performance in yoga. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Yoga",
    "brand": "Manduka",
    "price": 2981,
    "mrp": 4917,
    "stock": 7,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "yoga",
      "manduka",
      "yoga"
    ],
    "isFeatured": false,
    "categorySlug": "yoga"
  },
  {
    "name": "Under Armour Pro Training Top",
    "slug": "under-armour-pro-training-top-54",
    "description": "High-quality training top from Under Armour. Designed for optimal performance in football. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Football",
    "brand": "Under Armour",
    "price": 1364,
    "mrp": 2018,
    "stock": 10,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "football",
      "under armour",
      "training"
    ],
    "isFeatured": false,
    "categorySlug": "football"
  },
  {
    "name": "Titleist Speed Driver",
    "slug": "titleist-speed-driver-55",
    "description": "High-quality driver from Titleist. Designed for optimal performance in golf. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Golf",
    "brand": "Titleist",
    "price": 5714,
    "mrp": 7252,
    "stock": 37,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "golf",
      "titleist",
      "driver"
    ],
    "isFeatured": false,
    "categorySlug": "golf"
  },
  {
    "name": "Carlton Speed Grip Tape",
    "slug": "carlton-speed-grip-tape-56",
    "description": "High-quality grip tape from Carlton. Designed for optimal performance in badminton. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Badminton",
    "brand": "Carlton",
    "price": 10493,
    "mrp": 15926,
    "stock": 14,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "badminton",
      "carlton",
      "grip"
    ],
    "isFeatured": false,
    "categorySlug": "badminton"
  },
  {
    "name": "Puma Advanced Training Top",
    "slug": "puma-advanced-training-top-57",
    "description": "High-quality training top from Puma. Designed for optimal performance in football. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Football",
    "brand": "Puma",
    "price": 2623,
    "mrp": 3663,
    "stock": 46,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "football",
      "puma",
      "training"
    ],
    "isFeatured": false,
    "categorySlug": "football"
  },
  {
    "name": "Easton Performance Metal Bat",
    "slug": "easton-performance-metal-bat-58",
    "description": "High-quality metal bat from Easton. Designed for optimal performance in baseball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Baseball",
    "brand": "Easton",
    "price": 13777,
    "mrp": 15323,
    "stock": 28,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1508344928928-7137b67de092?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "baseball",
      "easton",
      "metal"
    ],
    "isFeatured": false,
    "categorySlug": "baseball"
  },
  {
    "name": "Wilson Aero Batting Helmet",
    "slug": "wilson-aero-batting-helmet-59",
    "description": "High-quality batting helmet from Wilson. Designed for optimal performance in baseball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Baseball",
    "brand": "Wilson",
    "price": 2822,
    "mrp": 4069,
    "stock": 41,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1508344928928-7137b67de092?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "baseball",
      "wilson",
      "batting"
    ],
    "isFeatured": false,
    "categorySlug": "baseball"
  },
  {
    "name": "Dunlop Power Racket",
    "slug": "dunlop-power-racket-60",
    "description": "High-quality racket from Dunlop. Designed for optimal performance in tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Tennis",
    "brand": "Dunlop",
    "price": 4853,
    "mrp": 7915,
    "stock": 15,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "tennis",
      "dunlop",
      "racket"
    ],
    "isFeatured": false,
    "categorySlug": "tennis"
  },
  {
    "name": "Carlton Advanced String",
    "slug": "carlton-advanced-string-61",
    "description": "High-quality string from Carlton. Designed for optimal performance in badminton. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Badminton",
    "brand": "Carlton",
    "price": 2670,
    "mrp": 3304,
    "stock": 21,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "badminton",
      "carlton",
      "string"
    ],
    "isFeatured": false,
    "categorySlug": "badminton"
  },
  {
    "name": "Easton Pro Cleats",
    "slug": "easton-pro-cleats-62",
    "description": "High-quality cleats from Easton. Designed for optimal performance in baseball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Baseball",
    "brand": "Easton",
    "price": 4544,
    "mrp": 6839,
    "stock": 35,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1508344928928-7137b67de092?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "baseball",
      "easton",
      "cleats"
    ],
    "isFeatured": false,
    "categorySlug": "baseball"
  },
  {
    "name": "Under Armour Speed Goalkeeper Gloves",
    "slug": "under-armour-speed-goalkeeper-gloves-63",
    "description": "High-quality goalkeeper gloves from Under Armour. Designed for optimal performance in football. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Football",
    "brand": "Under Armour",
    "price": 8624,
    "mrp": 9031,
    "stock": 22,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "football",
      "under armour",
      "goalkeeper"
    ],
    "isFeatured": false,
    "categorySlug": "football"
  },
  {
    "name": "Brooks Advanced Shorts",
    "slug": "brooks-advanced-shorts-64",
    "description": "High-quality shorts from Brooks. Designed for optimal performance in running. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Running",
    "brand": "Brooks",
    "price": 10626,
    "mrp": 11514,
    "stock": 19,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "running",
      "brooks",
      "shorts"
    ],
    "isFeatured": false,
    "categorySlug": "running"
  },
  {
    "name": "SS Max Kit Bag",
    "slug": "ss-max-kit-bag-65",
    "description": "High-quality kit bag from SS. Designed for optimal performance in cricket. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cricket",
    "brand": "SS",
    "price": 8223,
    "mrp": 10633,
    "stock": 40,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cricket",
      "ss",
      "kit"
    ],
    "isFeatured": false,
    "categorySlug": "cricket"
  },
  {
    "name": "Cleto Reyes Elite Headgear",
    "slug": "cleto-reyes-elite-headgear-66",
    "description": "High-quality headgear from Cleto Reyes. Designed for optimal performance in boxing. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Boxing",
    "brand": "Cleto Reyes",
    "price": 2263,
    "mrp": 3760,
    "stock": 15,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "boxing",
      "cleto reyes",
      "headgear"
    ],
    "isFeatured": false,
    "categorySlug": "boxing"
  },
  {
    "name": "Nike Classic Running Socks",
    "slug": "nike-classic-running-socks-67",
    "description": "High-quality running socks from Nike. Designed for optimal performance in running. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Running",
    "brand": "Nike",
    "price": 6082,
    "mrp": 6264,
    "stock": 36,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "running",
      "nike",
      "running"
    ],
    "isFeatured": false,
    "categorySlug": "running"
  },
  {
    "name": "Venum Max Heavy Bag",
    "slug": "venum-max-heavy-bag-68",
    "description": "High-quality heavy bag from Venum. Designed for optimal performance in boxing. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Boxing",
    "brand": "Venum",
    "price": 11153,
    "mrp": 14474,
    "stock": 28,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "boxing",
      "venum",
      "heavy"
    ],
    "isFeatured": false,
    "categorySlug": "boxing"
  },
  {
    "name": "Apacs Ultra Racket",
    "slug": "apacs-ultra-racket-69",
    "description": "High-quality racket from Apacs. Designed for optimal performance in badminton. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Badminton",
    "brand": "Apacs",
    "price": 3756,
    "mrp": 5689,
    "stock": 6,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "badminton",
      "apacs",
      "racket"
    ],
    "isFeatured": false,
    "categorySlug": "badminton"
  },
  {
    "name": "Donic Premium Shoe",
    "slug": "donic-premium-shoe-70",
    "description": "High-quality shoe from Donic. Designed for optimal performance in table tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Table Tennis",
    "brand": "Donic",
    "price": 6615,
    "mrp": 9334,
    "stock": 28,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "table tennis",
      "donic",
      "shoe"
    ],
    "isFeatured": false,
    "categorySlug": "table tennis"
  },
  {
    "name": "Head Aero Vibration Dampener",
    "slug": "head-aero-vibration-dampener-71",
    "description": "High-quality vibration dampener from Head. Designed for optimal performance in tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Tennis",
    "brand": "Head",
    "price": 5290,
    "mrp": 5796,
    "stock": 37,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "tennis",
      "head",
      "vibration"
    ],
    "isFeatured": false,
    "categorySlug": "tennis"
  },
  {
    "name": "Manduka Elite Bolster Cushion",
    "slug": "manduka-elite-bolster-cushion-72",
    "description": "High-quality bolster cushion from Manduka. Designed for optimal performance in yoga. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Yoga",
    "brand": "Manduka",
    "price": 8807,
    "mrp": 9188,
    "stock": 54,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "yoga",
      "manduka",
      "bolster"
    ],
    "isFeatured": false,
    "categorySlug": "yoga"
  },
  {
    "name": "Tachikara Advanced Ankle Braces",
    "slug": "tachikara-advanced-ankle-braces-73",
    "description": "High-quality ankle braces from Tachikara. Designed for optimal performance in volleyball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Volleyball",
    "brand": "Tachikara",
    "price": 10133,
    "mrp": 10369,
    "stock": 29,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "volleyball",
      "tachikara",
      "ankle"
    ],
    "isFeatured": false,
    "categorySlug": "volleyball"
  },
  {
    "name": "Rawlings Classic Wood Bat",
    "slug": "rawlings-classic-wood-bat-74",
    "description": "High-quality wood bat from Rawlings. Designed for optimal performance in baseball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Baseball",
    "brand": "Rawlings",
    "price": 8955,
    "mrp": 10058,
    "stock": 48,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1508344928928-7137b67de092?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "baseball",
      "rawlings",
      "wood"
    ],
    "isFeatured": false,
    "categorySlug": "baseball"
  },
  {
    "name": "Stiga Advanced Robot Server",
    "slug": "stiga-advanced-robot-server-75",
    "description": "High-quality robot server from Stiga. Designed for optimal performance in table tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Table Tennis",
    "brand": "Stiga",
    "price": 9048,
    "mrp": 11281,
    "stock": 27,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "table tennis",
      "stiga",
      "robot"
    ],
    "isFeatured": false,
    "categorySlug": "table tennis"
  },
  {
    "name": "Apacs Aero Shuttlecocks (Dozen)",
    "slug": "apacs-aero-shuttlecocks-dozen--76",
    "description": "High-quality shuttlecocks (dozen) from Apacs. Designed for optimal performance in badminton. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Badminton",
    "brand": "Apacs",
    "price": 4253,
    "mrp": 6291,
    "stock": 50,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "badminton",
      "apacs",
      "shuttlecocks"
    ],
    "isFeatured": false,
    "categorySlug": "badminton"
  },
  {
    "name": "Alo Power Yoga Mat",
    "slug": "alo-power-yoga-mat-77",
    "description": "High-quality yoga mat from Alo. Designed for optimal performance in yoga. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Yoga",
    "brand": "Alo",
    "price": 7268,
    "mrp": 9537,
    "stock": 42,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "yoga",
      "alo",
      "yoga"
    ],
    "isFeatured": false,
    "categorySlug": "yoga"
  },
  {
    "name": "Specialized Aero Bib Shorts",
    "slug": "specialized-aero-bib-shorts-78",
    "description": "High-quality bib shorts from Specialized. Designed for optimal performance in cycling. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cycling",
    "brand": "Specialized",
    "price": 10559,
    "mrp": 11252,
    "stock": 49,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cycling",
      "specialized",
      "bib"
    ],
    "isFeatured": false,
    "categorySlug": "cycling"
  },
  {
    "name": "Spartan Speed Bat",
    "slug": "spartan-speed-bat-79",
    "description": "High-quality bat from Spartan. Designed for optimal performance in cricket. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cricket",
    "brand": "Spartan",
    "price": 12085,
    "mrp": 15025,
    "stock": 35,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cricket",
      "spartan",
      "bat"
    ],
    "isFeatured": false,
    "categorySlug": "cricket"
  },
  {
    "name": "Kookaburra Performance Bat",
    "slug": "kookaburra-performance-bat-80",
    "description": "High-quality bat from Kookaburra. Designed for optimal performance in cricket. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cricket",
    "brand": "Kookaburra",
    "price": 5608,
    "mrp": 6966,
    "stock": 19,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cricket",
      "kookaburra",
      "bat"
    ],
    "isFeatured": true,
    "categorySlug": "cricket"
  },
  {
    "name": "Speedo Performance Racing Jammer",
    "slug": "speedo-performance-racing-jammer-81",
    "description": "High-quality racing jammer from Speedo. Designed for optimal performance in swimming. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Swimming",
    "brand": "Speedo",
    "price": 7150,
    "mrp": 7156,
    "stock": 10,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "swimming",
      "speedo",
      "racing"
    ],
    "isFeatured": false,
    "categorySlug": "swimming"
  },
  {
    "name": "FINA Premium Racing Jammer",
    "slug": "fina-premium-racing-jammer-82",
    "description": "High-quality racing jammer from FINA. Designed for optimal performance in swimming. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Swimming",
    "brand": "FINA",
    "price": 9816,
    "mrp": 12579,
    "stock": 50,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "swimming",
      "fina",
      "racing"
    ],
    "isFeatured": false,
    "categorySlug": "swimming"
  },
  {
    "name": "Carlton Premium Racket",
    "slug": "carlton-premium-racket-83",
    "description": "High-quality racket from Carlton. Designed for optimal performance in badminton. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Badminton",
    "brand": "Carlton",
    "price": 6029,
    "mrp": 7228,
    "stock": 29,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "badminton",
      "carlton",
      "racket"
    ],
    "isFeatured": false,
    "categorySlug": "badminton"
  },
  {
    "name": "Mikasa Elite Court Shoes",
    "slug": "mikasa-elite-court-shoes-84",
    "description": "High-quality court shoes from Mikasa. Designed for optimal performance in volleyball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Volleyball",
    "brand": "Mikasa",
    "price": 5543,
    "mrp": 8092,
    "stock": 6,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "volleyball",
      "mikasa",
      "court"
    ],
    "isFeatured": false,
    "categorySlug": "volleyball"
  },
  {
    "name": "Specialized Advanced Bib Shorts",
    "slug": "specialized-advanced-bib-shorts-85",
    "description": "High-quality bib shorts from Specialized. Designed for optimal performance in cycling. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cycling",
    "brand": "Specialized",
    "price": 9012,
    "mrp": 13924,
    "stock": 54,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cycling",
      "specialized",
      "bib"
    ],
    "isFeatured": false,
    "categorySlug": "cycling"
  },
  {
    "name": "Mizuno Speed Glove",
    "slug": "mizuno-speed-glove-86",
    "description": "High-quality glove from Mizuno. Designed for optimal performance in baseball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Baseball",
    "brand": "Mizuno",
    "price": 1224,
    "mrp": 1664,
    "stock": 18,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1508344928928-7137b67de092?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "baseball",
      "mizuno",
      "glove"
    ],
    "isFeatured": false,
    "categorySlug": "baseball"
  },
  {
    "name": "Babolat Aero Tennis Balls (3-Pack)",
    "slug": "babolat-aero-tennis-balls-3-pack--87",
    "description": "High-quality tennis balls (3-pack) from Babolat. Designed for optimal performance in tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Tennis",
    "brand": "Babolat",
    "price": 7033,
    "mrp": 11605,
    "stock": 23,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "tennis",
      "babolat",
      "tennis"
    ],
    "isFeatured": false,
    "categorySlug": "tennis"
  },
  {
    "name": "MRF Aero Bat",
    "slug": "mrf-aero-bat-88",
    "description": "High-quality bat from MRF. Designed for optimal performance in cricket. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cricket",
    "brand": "MRF",
    "price": 11229,
    "mrp": 12009,
    "stock": 33,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cricket",
      "mrf",
      "bat"
    ],
    "isFeatured": false,
    "categorySlug": "cricket"
  },
  {
    "name": "Kookaburra Aero Bat",
    "slug": "kookaburra-aero-bat-89",
    "description": "High-quality bat from Kookaburra. Designed for optimal performance in cricket. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cricket",
    "brand": "Kookaburra",
    "price": 11331,
    "mrp": 13119,
    "stock": 21,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cricket",
      "kookaburra",
      "bat"
    ],
    "isFeatured": false,
    "categorySlug": "cricket"
  },
  {
    "name": "Gaiam Performance Bolster Cushion",
    "slug": "gaiam-performance-bolster-cushion-90",
    "description": "High-quality bolster cushion from Gaiam. Designed for optimal performance in yoga. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Yoga",
    "brand": "Gaiam",
    "price": 8183,
    "mrp": 11907,
    "stock": 21,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "yoga",
      "gaiam",
      "bolster"
    ],
    "isFeatured": false,
    "categorySlug": "yoga"
  },
  {
    "name": "Arena Aero Training Fins",
    "slug": "arena-aero-training-fins-91",
    "description": "High-quality training fins from Arena. Designed for optimal performance in swimming. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Swimming",
    "brand": "Arena",
    "price": 10740,
    "mrp": 15223,
    "stock": 11,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "swimming",
      "arena",
      "training"
    ],
    "isFeatured": false,
    "categorySlug": "swimming"
  },
  {
    "name": "Nike Premium Training Top",
    "slug": "nike-premium-training-top-92",
    "description": "High-quality training top from Nike. Designed for optimal performance in football. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Football",
    "brand": "Nike",
    "price": 1863,
    "mrp": 2342,
    "stock": 52,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "football",
      "nike",
      "training"
    ],
    "isFeatured": false,
    "categorySlug": "football"
  },
  {
    "name": "Trek Max Helmet",
    "slug": "trek-max-helmet-93",
    "description": "High-quality helmet from Trek. Designed for optimal performance in cycling. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cycling",
    "brand": "Trek",
    "price": 11330,
    "mrp": 12445,
    "stock": 36,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cycling",
      "trek",
      "helmet"
    ],
    "isFeatured": false,
    "categorySlug": "cycling"
  },
  {
    "name": "Dunlop Classic Racket",
    "slug": "dunlop-classic-racket-94",
    "description": "High-quality racket from Dunlop. Designed for optimal performance in tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Tennis",
    "brand": "Dunlop",
    "price": 1042,
    "mrp": 1115,
    "stock": 25,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "tennis",
      "dunlop",
      "racket"
    ],
    "isFeatured": true,
    "categorySlug": "tennis"
  },
  {
    "name": "Adidas Max Shin Guards",
    "slug": "adidas-max-shin-guards-95",
    "description": "High-quality shin guards from Adidas. Designed for optimal performance in football. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Football",
    "brand": "Adidas",
    "price": 10467,
    "mrp": 14093,
    "stock": 34,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "football",
      "adidas",
      "shin"
    ],
    "isFeatured": false,
    "categorySlug": "football"
  },
  {
    "name": "Alo Advanced Stretching Strap",
    "slug": "alo-advanced-stretching-strap-96",
    "description": "High-quality stretching strap from Alo. Designed for optimal performance in yoga. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Yoga",
    "brand": "Alo",
    "price": 9320,
    "mrp": 9369,
    "stock": 26,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "yoga",
      "alo",
      "stretching"
    ],
    "isFeatured": false,
    "categorySlug": "yoga"
  },
  {
    "name": "Tachikara Max Court Shoes",
    "slug": "tachikara-max-court-shoes-97",
    "description": "High-quality court shoes from Tachikara. Designed for optimal performance in volleyball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Volleyball",
    "brand": "Tachikara",
    "price": 5663,
    "mrp": 9250,
    "stock": 34,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "volleyball",
      "tachikara",
      "court"
    ],
    "isFeatured": false,
    "categorySlug": "volleyball"
  },
  {
    "name": "Twins Special Ultra Mouthguard",
    "slug": "twins-special-ultra-mouthguard-98",
    "description": "High-quality mouthguard from Twins Special. Designed for optimal performance in boxing. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Boxing",
    "brand": "Twins Special",
    "price": 5418,
    "mrp": 7735,
    "stock": 37,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "boxing",
      "twins special",
      "mouthguard"
    ],
    "isFeatured": true,
    "categorySlug": "boxing"
  },
  {
    "name": "Adidas Aero Shin Guards",
    "slug": "adidas-aero-shin-guards-99",
    "description": "High-quality shin guards from Adidas. Designed for optimal performance in football. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Football",
    "brand": "Adidas",
    "price": 5508,
    "mrp": 7661,
    "stock": 15,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "football",
      "adidas",
      "shin"
    ],
    "isFeatured": false,
    "categorySlug": "football"
  },
  {
    "name": "Manduka Power Foam Block",
    "slug": "manduka-power-foam-block-100",
    "description": "High-quality foam block from Manduka. Designed for optimal performance in yoga. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Yoga",
    "brand": "Manduka",
    "price": 8952,
    "mrp": 14068,
    "stock": 27,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "yoga",
      "manduka",
      "foam"
    ],
    "isFeatured": true,
    "categorySlug": "yoga"
  },
  {
    "name": "Joola Power Robot Server",
    "slug": "joola-power-robot-server-101",
    "description": "High-quality robot server from Joola. Designed for optimal performance in table tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Table Tennis",
    "brand": "Joola",
    "price": 4006,
    "mrp": 5590,
    "stock": 21,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "table tennis",
      "joola",
      "robot"
    ],
    "isFeatured": false,
    "categorySlug": "table tennis"
  },
  {
    "name": "Jordan Speed Compression Sleeve",
    "slug": "jordan-speed-compression-sleeve-102",
    "description": "High-quality compression sleeve from Jordan. Designed for optimal performance in basketball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Basketball",
    "brand": "Jordan",
    "price": 6571,
    "mrp": 10822,
    "stock": 35,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1546519638405-a9f9ec1dca79?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "basketball",
      "jordan",
      "compression"
    ],
    "isFeatured": false,
    "categorySlug": "basketball"
  },
  {
    "name": "Ping Max Putter",
    "slug": "ping-max-putter-103",
    "description": "High-quality putter from Ping. Designed for optimal performance in golf. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Golf",
    "brand": "Ping",
    "price": 1583,
    "mrp": 2627,
    "stock": 29,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "golf",
      "ping",
      "putter"
    ],
    "isFeatured": false,
    "categorySlug": "golf"
  },
  {
    "name": "Lululemon Max Yoga Pants",
    "slug": "lululemon-max-yoga-pants-104",
    "description": "High-quality yoga pants from Lululemon. Designed for optimal performance in yoga. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Yoga",
    "brand": "Lululemon",
    "price": 7632,
    "mrp": 9321,
    "stock": 26,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "yoga",
      "lululemon",
      "yoga"
    ],
    "isFeatured": false,
    "categorySlug": "yoga"
  },
  {
    "name": "Nike Max Hoop Net",
    "slug": "nike-max-hoop-net-105",
    "description": "High-quality hoop net from Nike. Designed for optimal performance in basketball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Basketball",
    "brand": "Nike",
    "price": 8965,
    "mrp": 9345,
    "stock": 11,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1546519638405-a9f9ec1dca79?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "basketball",
      "nike",
      "hoop"
    ],
    "isFeatured": false,
    "categorySlug": "basketball"
  },
  {
    "name": "Wilson Ultra Headband",
    "slug": "wilson-ultra-headband-106",
    "description": "High-quality headband from Wilson. Designed for optimal performance in basketball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Basketball",
    "brand": "Wilson",
    "price": 8518,
    "mrp": 12908,
    "stock": 19,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1546519638405-a9f9ec1dca79?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "basketball",
      "wilson",
      "headband"
    ],
    "isFeatured": true,
    "categorySlug": "basketball"
  },
  {
    "name": "Apacs Elite Grip Tape",
    "slug": "apacs-elite-grip-tape-107",
    "description": "High-quality grip tape from Apacs. Designed for optimal performance in badminton. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Badminton",
    "brand": "Apacs",
    "price": 4234,
    "mrp": 6582,
    "stock": 38,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "badminton",
      "apacs",
      "grip"
    ],
    "isFeatured": true,
    "categorySlug": "badminton"
  },
  {
    "name": "Apacs Classic Shuttlecocks (Dozen)",
    "slug": "apacs-classic-shuttlecocks-dozen--108",
    "description": "High-quality shuttlecocks (dozen) from Apacs. Designed for optimal performance in badminton. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Badminton",
    "brand": "Apacs",
    "price": 10444,
    "mrp": 11952,
    "stock": 19,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "badminton",
      "apacs",
      "shuttlecocks"
    ],
    "isFeatured": false,
    "categorySlug": "badminton"
  },
  {
    "name": "Lululemon Ultra Foam Block",
    "slug": "lululemon-ultra-foam-block-109",
    "description": "High-quality foam block from Lululemon. Designed for optimal performance in yoga. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Yoga",
    "brand": "Lululemon",
    "price": 10958,
    "mrp": 11562,
    "stock": 33,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "yoga",
      "lululemon",
      "foam"
    ],
    "isFeatured": false,
    "categorySlug": "yoga"
  },
  {
    "name": "Venum Performance Hand Wraps",
    "slug": "venum-performance-hand-wraps-110",
    "description": "High-quality hand wraps from Venum. Designed for optimal performance in boxing. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Boxing",
    "brand": "Venum",
    "price": 10652,
    "mrp": 14515,
    "stock": 34,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "boxing",
      "venum",
      "hand"
    ],
    "isFeatured": false,
    "categorySlug": "boxing"
  },
  {
    "name": "Mikasa Aero Match Ball",
    "slug": "mikasa-aero-match-ball-111",
    "description": "High-quality match ball from Mikasa. Designed for optimal performance in volleyball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Volleyball",
    "brand": "Mikasa",
    "price": 12580,
    "mrp": 13157,
    "stock": 17,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "volleyball",
      "mikasa",
      "match"
    ],
    "isFeatured": false,
    "categorySlug": "volleyball"
  },
  {
    "name": "Mizuno Premium Match Ball",
    "slug": "mizuno-premium-match-ball-112",
    "description": "High-quality match ball from Mizuno. Designed for optimal performance in volleyball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Volleyball",
    "brand": "Mizuno",
    "price": 7794,
    "mrp": 12574,
    "stock": 27,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "volleyball",
      "mizuno",
      "match"
    ],
    "isFeatured": false,
    "categorySlug": "volleyball"
  },
  {
    "name": "Mizuno Elite Training Net",
    "slug": "mizuno-elite-training-net-113",
    "description": "High-quality training net from Mizuno. Designed for optimal performance in volleyball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Volleyball",
    "brand": "Mizuno",
    "price": 7506,
    "mrp": 10020,
    "stock": 40,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "volleyball",
      "mizuno",
      "training"
    ],
    "isFeatured": false,
    "categorySlug": "volleyball"
  },
  {
    "name": "Cobra Classic Golf Glove",
    "slug": "cobra-classic-golf-glove-114",
    "description": "High-quality golf glove from Cobra. Designed for optimal performance in golf. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Golf",
    "brand": "Cobra",
    "price": 1671,
    "mrp": 2504,
    "stock": 48,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "golf",
      "cobra",
      "golf"
    ],
    "isFeatured": true,
    "categorySlug": "golf"
  },
  {
    "name": "Molten Performance Court Shoes",
    "slug": "molten-performance-court-shoes-115",
    "description": "High-quality court shoes from Molten. Designed for optimal performance in volleyball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Volleyball",
    "brand": "Molten",
    "price": 8227,
    "mrp": 9722,
    "stock": 10,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "volleyball",
      "molten",
      "court"
    ],
    "isFeatured": true,
    "categorySlug": "volleyball"
  },
  {
    "name": "Molten Ultra Court Shoes",
    "slug": "molten-ultra-court-shoes-116",
    "description": "High-quality court shoes from Molten. Designed for optimal performance in volleyball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Volleyball",
    "brand": "Molten",
    "price": 5613,
    "mrp": 6514,
    "stock": 6,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "volleyball",
      "molten",
      "court"
    ],
    "isFeatured": false,
    "categorySlug": "volleyball"
  },
  {
    "name": "Everlast Power Mouthguard",
    "slug": "everlast-power-mouthguard-117",
    "description": "High-quality mouthguard from Everlast. Designed for optimal performance in boxing. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Boxing",
    "brand": "Everlast",
    "price": 10939,
    "mrp": 12134,
    "stock": 10,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "boxing",
      "everlast",
      "mouthguard"
    ],
    "isFeatured": true,
    "categorySlug": "boxing"
  },
  {
    "name": "Dunlop Performance Tennis Balls (3-Pack)",
    "slug": "dunlop-performance-tennis-balls-3-pack--118",
    "description": "High-quality tennis balls (3-pack) from Dunlop. Designed for optimal performance in tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Tennis",
    "brand": "Dunlop",
    "price": 9234,
    "mrp": 9576,
    "stock": 40,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "tennis",
      "dunlop",
      "tennis"
    ],
    "isFeatured": false,
    "categorySlug": "tennis"
  },
  {
    "name": "Wilson Ultra Hoop Net",
    "slug": "wilson-ultra-hoop-net-119",
    "description": "High-quality hoop net from Wilson. Designed for optimal performance in basketball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Basketball",
    "brand": "Wilson",
    "price": 977,
    "mrp": 1498,
    "stock": 39,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1546519638405-a9f9ec1dca79?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "basketball",
      "wilson",
      "hoop"
    ],
    "isFeatured": false,
    "categorySlug": "basketball"
  },
  {
    "name": "New Balance Premium Shorts",
    "slug": "new-balance-premium-shorts-120",
    "description": "High-quality shorts from New Balance. Designed for optimal performance in running. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Running",
    "brand": "New Balance",
    "price": 3488,
    "mrp": 5272,
    "stock": 36,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "running",
      "new balance",
      "shorts"
    ],
    "isFeatured": false,
    "categorySlug": "running"
  },
  {
    "name": "Cleto Reyes Elite Training Gloves",
    "slug": "cleto-reyes-elite-training-gloves-121",
    "description": "High-quality training gloves from Cleto Reyes. Designed for optimal performance in boxing. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Boxing",
    "brand": "Cleto Reyes",
    "price": 8590,
    "mrp": 12793,
    "stock": 9,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "boxing",
      "cleto reyes",
      "training"
    ],
    "isFeatured": false,
    "categorySlug": "boxing"
  },
  {
    "name": "Mikasa Performance Court Shoes",
    "slug": "mikasa-performance-court-shoes-122",
    "description": "High-quality court shoes from Mikasa. Designed for optimal performance in volleyball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Volleyball",
    "brand": "Mikasa",
    "price": 5771,
    "mrp": 7644,
    "stock": 53,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "volleyball",
      "mikasa",
      "court"
    ],
    "isFeatured": true,
    "categorySlug": "volleyball"
  },
  {
    "name": "Everlast Performance Heavy Bag",
    "slug": "everlast-performance-heavy-bag-123",
    "description": "High-quality heavy bag from Everlast. Designed for optimal performance in boxing. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Boxing",
    "brand": "Everlast",
    "price": 6695,
    "mrp": 10486,
    "stock": 15,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "boxing",
      "everlast",
      "heavy"
    ],
    "isFeatured": false,
    "categorySlug": "boxing"
  },
  {
    "name": "Jordan Pro Hoop Net",
    "slug": "jordan-pro-hoop-net-124",
    "description": "High-quality hoop net from Jordan. Designed for optimal performance in basketball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Basketball",
    "brand": "Jordan",
    "price": 9116,
    "mrp": 9392,
    "stock": 18,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1546519638405-a9f9ec1dca79?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "basketball",
      "jordan",
      "hoop"
    ],
    "isFeatured": false,
    "categorySlug": "basketball"
  },
  {
    "name": "Yonex Aero Court Shoes",
    "slug": "yonex-aero-court-shoes-125",
    "description": "High-quality court shoes from Yonex. Designed for optimal performance in badminton. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Badminton",
    "brand": "Yonex",
    "price": 3045,
    "mrp": 3414,
    "stock": 53,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "badminton",
      "yonex",
      "court"
    ],
    "isFeatured": false,
    "categorySlug": "badminton"
  },
  {
    "name": "FINA Classic Goggles",
    "slug": "fina-classic-goggles-126",
    "description": "High-quality goggles from FINA. Designed for optimal performance in swimming. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Swimming",
    "brand": "FINA",
    "price": 9724,
    "mrp": 13350,
    "stock": 40,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "swimming",
      "fina",
      "goggles"
    ],
    "isFeatured": false,
    "categorySlug": "swimming"
  },
  {
    "name": "Wilson Classic Metal Bat",
    "slug": "wilson-classic-metal-bat-127",
    "description": "High-quality metal bat from Wilson. Designed for optimal performance in baseball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Baseball",
    "brand": "Wilson",
    "price": 14020,
    "mrp": 15443,
    "stock": 13,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1508344928928-7137b67de092?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "baseball",
      "wilson",
      "metal"
    ],
    "isFeatured": false,
    "categorySlug": "baseball"
  },
  {
    "name": "Molten Pro Court Shoes",
    "slug": "molten-pro-court-shoes-128",
    "description": "High-quality court shoes from Molten. Designed for optimal performance in volleyball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Volleyball",
    "brand": "Molten",
    "price": 5102,
    "mrp": 7996,
    "stock": 25,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "volleyball",
      "molten",
      "court"
    ],
    "isFeatured": false,
    "categorySlug": "volleyball"
  },
  {
    "name": "Mizuno Performance Metal Bat",
    "slug": "mizuno-performance-metal-bat-129",
    "description": "High-quality metal bat from Mizuno. Designed for optimal performance in baseball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Baseball",
    "brand": "Mizuno",
    "price": 10416,
    "mrp": 13936,
    "stock": 30,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1508344928928-7137b67de092?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "baseball",
      "mizuno",
      "metal"
    ],
    "isFeatured": false,
    "categorySlug": "baseball"
  },
  {
    "name": "Easton Advanced Cleats",
    "slug": "easton-advanced-cleats-130",
    "description": "High-quality cleats from Easton. Designed for optimal performance in baseball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Baseball",
    "brand": "Easton",
    "price": 9833,
    "mrp": 11082,
    "stock": 40,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1508344928928-7137b67de092?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "baseball",
      "easton",
      "cleats"
    ],
    "isFeatured": false,
    "categorySlug": "baseball"
  },
  {
    "name": "Adidas Ultra Shin Guards",
    "slug": "adidas-ultra-shin-guards-131",
    "description": "High-quality shin guards from Adidas. Designed for optimal performance in football. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Football",
    "brand": "Adidas",
    "price": 6128,
    "mrp": 6942,
    "stock": 51,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "football",
      "adidas",
      "shin"
    ],
    "isFeatured": false,
    "categorySlug": "football"
  },
  {
    "name": "Wilson Speed Glove",
    "slug": "wilson-speed-glove-132",
    "description": "High-quality glove from Wilson. Designed for optimal performance in baseball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Baseball",
    "brand": "Wilson",
    "price": 4826,
    "mrp": 5462,
    "stock": 49,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1508344928928-7137b67de092?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "baseball",
      "wilson",
      "glove"
    ],
    "isFeatured": false,
    "categorySlug": "baseball"
  },
  {
    "name": "Twins Special Performance Training Gloves",
    "slug": "twins-special-performance-training-gloves-133",
    "description": "High-quality training gloves from Twins Special. Designed for optimal performance in boxing. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Boxing",
    "brand": "Twins Special",
    "price": 10224,
    "mrp": 11729,
    "stock": 26,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "boxing",
      "twins special",
      "training"
    ],
    "isFeatured": false,
    "categorySlug": "boxing"
  },
  {
    "name": "Shimano Ultra Helmet",
    "slug": "shimano-ultra-helmet-134",
    "description": "High-quality helmet from Shimano. Designed for optimal performance in cycling. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cycling",
    "brand": "Shimano",
    "price": 2618,
    "mrp": 3337,
    "stock": 44,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cycling",
      "shimano",
      "helmet"
    ],
    "isFeatured": false,
    "categorySlug": "cycling"
  },
  {
    "name": "Hoka Ultra Shorts",
    "slug": "hoka-ultra-shorts-135",
    "description": "High-quality shorts from Hoka. Designed for optimal performance in running. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Running",
    "brand": "Hoka",
    "price": 6449,
    "mrp": 10672,
    "stock": 47,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "running",
      "hoka",
      "shorts"
    ],
    "isFeatured": false,
    "categorySlug": "running"
  },
  {
    "name": "Venum Advanced Hand Wraps",
    "slug": "venum-advanced-hand-wraps-136",
    "description": "High-quality hand wraps from Venum. Designed for optimal performance in boxing. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Boxing",
    "brand": "Venum",
    "price": 3355,
    "mrp": 4868,
    "stock": 31,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "boxing",
      "venum",
      "hand"
    ],
    "isFeatured": false,
    "categorySlug": "boxing"
  },
  {
    "name": "Arena Elite Kickboard",
    "slug": "arena-elite-kickboard-137",
    "description": "High-quality kickboard from Arena. Designed for optimal performance in swimming. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Swimming",
    "brand": "Arena",
    "price": 3022,
    "mrp": 3471,
    "stock": 13,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "swimming",
      "arena",
      "kickboard"
    ],
    "isFeatured": false,
    "categorySlug": "swimming"
  },
  {
    "name": "Gaiam Power Yoga Pants",
    "slug": "gaiam-power-yoga-pants-138",
    "description": "High-quality yoga pants from Gaiam. Designed for optimal performance in yoga. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Yoga",
    "brand": "Gaiam",
    "price": 12656,
    "mrp": 13874,
    "stock": 54,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "yoga",
      "gaiam",
      "yoga"
    ],
    "isFeatured": false,
    "categorySlug": "yoga"
  },
  {
    "name": "Spartan Elite Leg Guards",
    "slug": "spartan-elite-leg-guards-139",
    "description": "High-quality leg guards from Spartan. Designed for optimal performance in cricket. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cricket",
    "brand": "Spartan",
    "price": 3539,
    "mrp": 4591,
    "stock": 52,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cricket",
      "spartan",
      "leg"
    ],
    "isFeatured": false,
    "categorySlug": "cricket"
  },
  {
    "name": "Tachikara Advanced Training Net",
    "slug": "tachikara-advanced-training-net-140",
    "description": "High-quality training net from Tachikara. Designed for optimal performance in volleyball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Volleyball",
    "brand": "Tachikara",
    "price": 6772,
    "mrp": 6843,
    "stock": 40,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "volleyball",
      "tachikara",
      "training"
    ],
    "isFeatured": false,
    "categorySlug": "volleyball"
  },
  {
    "name": "Under Armour Performance Official Ball",
    "slug": "under-armour-performance-official-ball-141",
    "description": "High-quality official ball from Under Armour. Designed for optimal performance in basketball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Basketball",
    "brand": "Under Armour",
    "price": 4809,
    "mrp": 4885,
    "stock": 45,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1546519638405-a9f9ec1dca79?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "basketball",
      "under armour",
      "official"
    ],
    "isFeatured": false,
    "categorySlug": "basketball"
  },
  {
    "name": "Dunlop Power Racket",
    "slug": "dunlop-power-racket-142",
    "description": "High-quality racket from Dunlop. Designed for optimal performance in tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Tennis",
    "brand": "Dunlop",
    "price": 3900,
    "mrp": 4338,
    "stock": 12,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "tennis",
      "dunlop",
      "racket"
    ],
    "isFeatured": true,
    "categorySlug": "tennis"
  },
  {
    "name": "Head Premium Tennis Balls (3-Pack)",
    "slug": "head-premium-tennis-balls-3-pack--143",
    "description": "High-quality tennis balls (3-pack) from Head. Designed for optimal performance in tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Tennis",
    "brand": "Head",
    "price": 11420,
    "mrp": 12229,
    "stock": 50,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "tennis",
      "head",
      "tennis"
    ],
    "isFeatured": true,
    "categorySlug": "tennis"
  },
  {
    "name": "Puma Advanced Goalkeeper Gloves",
    "slug": "puma-advanced-goalkeeper-gloves-144",
    "description": "High-quality goalkeeper gloves from Puma. Designed for optimal performance in football. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Football",
    "brand": "Puma",
    "price": 7811,
    "mrp": 10600,
    "stock": 28,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "football",
      "puma",
      "goalkeeper"
    ],
    "isFeatured": false,
    "categorySlug": "football"
  },
  {
    "name": "Hoka Max Shoes",
    "slug": "hoka-max-shoes-145",
    "description": "High-quality shoes from Hoka. Designed for optimal performance in running. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Running",
    "brand": "Hoka",
    "price": 7238,
    "mrp": 10150,
    "stock": 31,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "running",
      "hoka",
      "shoes"
    ],
    "isFeatured": false,
    "categorySlug": "running"
  },
  {
    "name": "Victor Classic Court Shoes",
    "slug": "victor-classic-court-shoes-146",
    "description": "High-quality court shoes from Victor. Designed for optimal performance in badminton. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Badminton",
    "brand": "Victor",
    "price": 8528,
    "mrp": 11484,
    "stock": 14,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "badminton",
      "victor",
      "court"
    ],
    "isFeatured": true,
    "categorySlug": "badminton"
  },
  {
    "name": "Manduka Premium Yoga Pants",
    "slug": "manduka-premium-yoga-pants-147",
    "description": "High-quality yoga pants from Manduka. Designed for optimal performance in yoga. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Yoga",
    "brand": "Manduka",
    "price": 2899,
    "mrp": 3145,
    "stock": 7,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "yoga",
      "manduka",
      "yoga"
    ],
    "isFeatured": false,
    "categorySlug": "yoga"
  },
  {
    "name": "Twins Special Classic Hand Wraps",
    "slug": "twins-special-classic-hand-wraps-148",
    "description": "High-quality hand wraps from Twins Special. Designed for optimal performance in boxing. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Boxing",
    "brand": "Twins Special",
    "price": 11099,
    "mrp": 15491,
    "stock": 25,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "boxing",
      "twins special",
      "hand"
    ],
    "isFeatured": false,
    "categorySlug": "boxing"
  },
  {
    "name": "Wilson Aero Glove",
    "slug": "wilson-aero-glove-149",
    "description": "High-quality glove from Wilson. Designed for optimal performance in baseball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Baseball",
    "brand": "Wilson",
    "price": 3088,
    "mrp": 3450,
    "stock": 50,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1508344928928-7137b67de092?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "baseball",
      "wilson",
      "glove"
    ],
    "isFeatured": false,
    "categorySlug": "baseball"
  },
  {
    "name": "Rawlings Aero Cleats",
    "slug": "rawlings-aero-cleats-150",
    "description": "High-quality cleats from Rawlings. Designed for optimal performance in baseball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Baseball",
    "brand": "Rawlings",
    "price": 9669,
    "mrp": 13612,
    "stock": 37,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1508344928928-7137b67de092?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "baseball",
      "rawlings",
      "cleats"
    ],
    "isFeatured": false,
    "categorySlug": "baseball"
  },
  {
    "name": "Ping Aero Golf Glove",
    "slug": "ping-aero-golf-glove-151",
    "description": "High-quality golf glove from Ping. Designed for optimal performance in golf. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Golf",
    "brand": "Ping",
    "price": 10758,
    "mrp": 14079,
    "stock": 50,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "golf",
      "ping",
      "golf"
    ],
    "isFeatured": false,
    "categorySlug": "golf"
  },
  {
    "name": "Cobra Elite Putter",
    "slug": "cobra-elite-putter-152",
    "description": "High-quality putter from Cobra. Designed for optimal performance in golf. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Golf",
    "brand": "Cobra",
    "price": 1402,
    "mrp": 2212,
    "stock": 7,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "golf",
      "cobra",
      "putter"
    ],
    "isFeatured": false,
    "categorySlug": "golf"
  },
  {
    "name": "SG Aero Leg Guards",
    "slug": "sg-aero-leg-guards-153",
    "description": "High-quality leg guards from SG. Designed for optimal performance in cricket. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cricket",
    "brand": "SG",
    "price": 6772,
    "mrp": 9100,
    "stock": 43,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cricket",
      "sg",
      "leg"
    ],
    "isFeatured": false,
    "categorySlug": "cricket"
  },
  {
    "name": "Head Max Tennis Balls (3-Pack)",
    "slug": "head-max-tennis-balls-3-pack--154",
    "description": "High-quality tennis balls (3-pack) from Head. Designed for optimal performance in tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Tennis",
    "brand": "Head",
    "price": 7153,
    "mrp": 8359,
    "stock": 6,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "tennis",
      "head",
      "tennis"
    ],
    "isFeatured": false,
    "categorySlug": "tennis"
  },
  {
    "name": "Butterfly Elite Table Net",
    "slug": "butterfly-elite-table-net-155",
    "description": "High-quality table net from Butterfly. Designed for optimal performance in table tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Table Tennis",
    "brand": "Butterfly",
    "price": 4322,
    "mrp": 7165,
    "stock": 11,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "table tennis",
      "butterfly",
      "table"
    ],
    "isFeatured": false,
    "categorySlug": "table tennis"
  },
  {
    "name": "Mikasa Max Training Net",
    "slug": "mikasa-max-training-net-156",
    "description": "High-quality training net from Mikasa. Designed for optimal performance in volleyball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Volleyball",
    "brand": "Mikasa",
    "price": 1041,
    "mrp": 1498,
    "stock": 38,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "volleyball",
      "mikasa",
      "training"
    ],
    "isFeatured": false,
    "categorySlug": "volleyball"
  },
  {
    "name": "Title Max Training Gloves",
    "slug": "title-max-training-gloves-157",
    "description": "High-quality training gloves from Title. Designed for optimal performance in boxing. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Boxing",
    "brand": "Title",
    "price": 6544,
    "mrp": 7191,
    "stock": 26,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "boxing",
      "title",
      "training"
    ],
    "isFeatured": true,
    "categorySlug": "boxing"
  },
  {
    "name": "Shimano Max Cleats",
    "slug": "shimano-max-cleats-158",
    "description": "High-quality cleats from Shimano. Designed for optimal performance in cycling. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cycling",
    "brand": "Shimano",
    "price": 3199,
    "mrp": 3762,
    "stock": 50,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cycling",
      "shimano",
      "cleats"
    ],
    "isFeatured": false,
    "categorySlug": "cycling"
  },
  {
    "name": "Nike Pro Basketball Shoes",
    "slug": "nike-pro-basketball-shoes-159",
    "description": "High-quality basketball shoes from Nike. Designed for optimal performance in basketball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Basketball",
    "brand": "Nike",
    "price": 1254,
    "mrp": 1328,
    "stock": 53,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1546519638405-a9f9ec1dca79?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "basketball",
      "nike",
      "basketball"
    ],
    "isFeatured": false,
    "categorySlug": "basketball"
  },
  {
    "name": "Cobra Classic Golf Balls",
    "slug": "cobra-classic-golf-balls-160",
    "description": "High-quality golf balls from Cobra. Designed for optimal performance in golf. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Golf",
    "brand": "Cobra",
    "price": 11821,
    "mrp": 14587,
    "stock": 13,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "golf",
      "cobra",
      "golf"
    ],
    "isFeatured": false,
    "categorySlug": "golf"
  },
  {
    "name": "JadeYoga Classic Bolster Cushion",
    "slug": "jadeyoga-classic-bolster-cushion-161",
    "description": "High-quality bolster cushion from JadeYoga. Designed for optimal performance in yoga. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Yoga",
    "brand": "JadeYoga",
    "price": 12689,
    "mrp": 15122,
    "stock": 53,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "yoga",
      "jadeyoga",
      "bolster"
    ],
    "isFeatured": false,
    "categorySlug": "yoga"
  },
  {
    "name": "Title Power Training Gloves",
    "slug": "title-power-training-gloves-162",
    "description": "High-quality training gloves from Title. Designed for optimal performance in boxing. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Boxing",
    "brand": "Title",
    "price": 10791,
    "mrp": 12245,
    "stock": 7,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "boxing",
      "title",
      "training"
    ],
    "isFeatured": true,
    "categorySlug": "boxing"
  },
  {
    "name": "Mizuno Elite Knee Pads",
    "slug": "mizuno-elite-knee-pads-163",
    "description": "High-quality knee pads from Mizuno. Designed for optimal performance in volleyball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Volleyball",
    "brand": "Mizuno",
    "price": 3471,
    "mrp": 3855,
    "stock": 28,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "volleyball",
      "mizuno",
      "knee"
    ],
    "isFeatured": false,
    "categorySlug": "volleyball"
  },
  {
    "name": "TYR Max Training Fins",
    "slug": "tyr-max-training-fins-164",
    "description": "High-quality training fins from TYR. Designed for optimal performance in swimming. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Swimming",
    "brand": "TYR",
    "price": 5696,
    "mrp": 5740,
    "stock": 49,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "swimming",
      "tyr",
      "training"
    ],
    "isFeatured": false,
    "categorySlug": "swimming"
  },
  {
    "name": "Molten Pro Court Shoes",
    "slug": "molten-pro-court-shoes-165",
    "description": "High-quality court shoes from Molten. Designed for optimal performance in volleyball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Volleyball",
    "brand": "Molten",
    "price": 7178,
    "mrp": 8008,
    "stock": 14,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "volleyball",
      "molten",
      "court"
    ],
    "isFeatured": false,
    "categorySlug": "volleyball"
  },
  {
    "name": "Alo Power Bolster Cushion",
    "slug": "alo-power-bolster-cushion-166",
    "description": "High-quality bolster cushion from Alo. Designed for optimal performance in yoga. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Yoga",
    "brand": "Alo",
    "price": 5004,
    "mrp": 5818,
    "stock": 47,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "yoga",
      "alo",
      "bolster"
    ],
    "isFeatured": false,
    "categorySlug": "yoga"
  },
  {
    "name": "Butterfly Advanced Robot Server",
    "slug": "butterfly-advanced-robot-server-167",
    "description": "High-quality robot server from Butterfly. Designed for optimal performance in table tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Table Tennis",
    "brand": "Butterfly",
    "price": 4901,
    "mrp": 8057,
    "stock": 9,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "table tennis",
      "butterfly",
      "robot"
    ],
    "isFeatured": false,
    "categorySlug": "table tennis"
  },
  {
    "name": "Rawlings Pro Wood Bat",
    "slug": "rawlings-pro-wood-bat-168",
    "description": "High-quality wood bat from Rawlings. Designed for optimal performance in baseball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Baseball",
    "brand": "Rawlings",
    "price": 7866,
    "mrp": 9082,
    "stock": 46,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1508344928928-7137b67de092?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "baseball",
      "rawlings",
      "wood"
    ],
    "isFeatured": false,
    "categorySlug": "baseball"
  },
  {
    "name": "Donic Max Table Net",
    "slug": "donic-max-table-net-169",
    "description": "High-quality table net from Donic. Designed for optimal performance in table tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Table Tennis",
    "brand": "Donic",
    "price": 8465,
    "mrp": 11634,
    "stock": 52,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "table tennis",
      "donic",
      "table"
    ],
    "isFeatured": false,
    "categorySlug": "table tennis"
  },
  {
    "name": "DHS Power Shoe",
    "slug": "dhs-power-shoe-170",
    "description": "High-quality shoe from DHS. Designed for optimal performance in table tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Table Tennis",
    "brand": "DHS",
    "price": 4469,
    "mrp": 7280,
    "stock": 34,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "table tennis",
      "dhs",
      "shoe"
    ],
    "isFeatured": false,
    "categorySlug": "table tennis"
  },
  {
    "name": "DHS Classic Paddle",
    "slug": "dhs-classic-paddle-171",
    "description": "High-quality paddle from DHS. Designed for optimal performance in table tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Table Tennis",
    "brand": "DHS",
    "price": 7457,
    "mrp": 11625,
    "stock": 18,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "table tennis",
      "dhs",
      "paddle"
    ],
    "isFeatured": false,
    "categorySlug": "table tennis"
  },
  {
    "name": "Nike Pro Hoop Net",
    "slug": "nike-pro-hoop-net-172",
    "description": "High-quality hoop net from Nike. Designed for optimal performance in basketball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Basketball",
    "brand": "Nike",
    "price": 4834,
    "mrp": 6835,
    "stock": 54,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1546519638405-a9f9ec1dca79?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "basketball",
      "nike",
      "hoop"
    ],
    "isFeatured": true,
    "categorySlug": "basketball"
  },
  {
    "name": "Twins Special Power Mouthguard",
    "slug": "twins-special-power-mouthguard-173",
    "description": "High-quality mouthguard from Twins Special. Designed for optimal performance in boxing. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Boxing",
    "brand": "Twins Special",
    "price": 10578,
    "mrp": 12297,
    "stock": 49,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "boxing",
      "twins special",
      "mouthguard"
    ],
    "isFeatured": false,
    "categorySlug": "boxing"
  },
  {
    "name": "Zoggs Pro Racing Jammer",
    "slug": "zoggs-pro-racing-jammer-174",
    "description": "High-quality racing jammer from Zoggs. Designed for optimal performance in swimming. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Swimming",
    "brand": "Zoggs",
    "price": 6910,
    "mrp": 10418,
    "stock": 45,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "swimming",
      "zoggs",
      "racing"
    ],
    "isFeatured": false,
    "categorySlug": "swimming"
  },
  {
    "name": "Arena Performance Kickboard",
    "slug": "arena-performance-kickboard-175",
    "description": "High-quality kickboard from Arena. Designed for optimal performance in swimming. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Swimming",
    "brand": "Arena",
    "price": 2322,
    "mrp": 3747,
    "stock": 43,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "swimming",
      "arena",
      "kickboard"
    ],
    "isFeatured": false,
    "categorySlug": "swimming"
  },
  {
    "name": "Mizuno Aero Metal Bat",
    "slug": "mizuno-aero-metal-bat-176",
    "description": "High-quality metal bat from Mizuno. Designed for optimal performance in baseball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Baseball",
    "brand": "Mizuno",
    "price": 8668,
    "mrp": 11453,
    "stock": 45,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1508344928928-7137b67de092?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "baseball",
      "mizuno",
      "metal"
    ],
    "isFeatured": false,
    "categorySlug": "baseball"
  },
  {
    "name": "TYR Ultra Racing Jammer",
    "slug": "tyr-ultra-racing-jammer-177",
    "description": "High-quality racing jammer from TYR. Designed for optimal performance in swimming. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Swimming",
    "brand": "TYR",
    "price": 4618,
    "mrp": 6426,
    "stock": 47,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "swimming",
      "tyr",
      "racing"
    ],
    "isFeatured": false,
    "categorySlug": "swimming"
  },
  {
    "name": "Title Pro Headgear",
    "slug": "title-pro-headgear-178",
    "description": "High-quality headgear from Title. Designed for optimal performance in boxing. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Boxing",
    "brand": "Title",
    "price": 12305,
    "mrp": 15803,
    "stock": 34,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "boxing",
      "title",
      "headgear"
    ],
    "isFeatured": false,
    "categorySlug": "boxing"
  },
  {
    "name": "Nike Performance Boots",
    "slug": "nike-performance-boots-179",
    "description": "High-quality boots from Nike. Designed for optimal performance in football. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Football",
    "brand": "Nike",
    "price": 8210,
    "mrp": 11700,
    "stock": 38,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "football",
      "nike",
      "boots"
    ],
    "isFeatured": false,
    "categorySlug": "football"
  },
  {
    "name": "Under Armour Ultra Goalkeeper Gloves",
    "slug": "under-armour-ultra-goalkeeper-gloves-180",
    "description": "High-quality goalkeeper gloves from Under Armour. Designed for optimal performance in football. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Football",
    "brand": "Under Armour",
    "price": 2702,
    "mrp": 3483,
    "stock": 15,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "football",
      "under armour",
      "goalkeeper"
    ],
    "isFeatured": false,
    "categorySlug": "football"
  },
  {
    "name": "Wilson Ultra Compression Sleeve",
    "slug": "wilson-ultra-compression-sleeve-181",
    "description": "High-quality compression sleeve from Wilson. Designed for optimal performance in basketball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Basketball",
    "brand": "Wilson",
    "price": 10773,
    "mrp": 15672,
    "stock": 7,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1546519638405-a9f9ec1dca79?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "basketball",
      "wilson",
      "compression"
    ],
    "isFeatured": false,
    "categorySlug": "basketball"
  },
  {
    "name": "Asics Pro Ankle Braces",
    "slug": "asics-pro-ankle-braces-182",
    "description": "High-quality ankle braces from Asics. Designed for optimal performance in volleyball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Volleyball",
    "brand": "Asics",
    "price": 8572,
    "mrp": 10228,
    "stock": 12,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "volleyball",
      "asics",
      "ankle"
    ],
    "isFeatured": false,
    "categorySlug": "volleyball"
  },
  {
    "name": "JadeYoga Elite Yoga Pants",
    "slug": "jadeyoga-elite-yoga-pants-183",
    "description": "High-quality yoga pants from JadeYoga. Designed for optimal performance in yoga. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Yoga",
    "brand": "JadeYoga",
    "price": 4411,
    "mrp": 6837,
    "stock": 52,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "yoga",
      "jadeyoga",
      "yoga"
    ],
    "isFeatured": false,
    "categorySlug": "yoga"
  },
  {
    "name": "Asics Performance Knee Pads",
    "slug": "asics-performance-knee-pads-184",
    "description": "High-quality knee pads from Asics. Designed for optimal performance in volleyball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Volleyball",
    "brand": "Asics",
    "price": 10938,
    "mrp": 15712,
    "stock": 6,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "volleyball",
      "asics",
      "knee"
    ],
    "isFeatured": false,
    "categorySlug": "volleyball"
  },
  {
    "name": "Ping Pro Driver",
    "slug": "ping-pro-driver-185",
    "description": "High-quality driver from Ping. Designed for optimal performance in golf. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Golf",
    "brand": "Ping",
    "price": 3385,
    "mrp": 4274,
    "stock": 50,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "golf",
      "ping",
      "driver"
    ],
    "isFeatured": true,
    "categorySlug": "golf"
  },
  {
    "name": "Rawlings Performance Glove",
    "slug": "rawlings-performance-glove-186",
    "description": "High-quality glove from Rawlings. Designed for optimal performance in baseball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Baseball",
    "brand": "Rawlings",
    "price": 11149,
    "mrp": 11256,
    "stock": 46,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1508344928928-7137b67de092?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "baseball",
      "rawlings",
      "glove"
    ],
    "isFeatured": false,
    "categorySlug": "baseball"
  },
  {
    "name": "Arena Ultra Swim Cap",
    "slug": "arena-ultra-swim-cap-187",
    "description": "High-quality swim cap from Arena. Designed for optimal performance in swimming. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Swimming",
    "brand": "Arena",
    "price": 12361,
    "mrp": 14030,
    "stock": 35,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "swimming",
      "arena",
      "swim"
    ],
    "isFeatured": false,
    "categorySlug": "swimming"
  },
  {
    "name": "Title Advanced Training Gloves",
    "slug": "title-advanced-training-gloves-188",
    "description": "High-quality training gloves from Title. Designed for optimal performance in boxing. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Boxing",
    "brand": "Title",
    "price": 7566,
    "mrp": 8921,
    "stock": 20,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "boxing",
      "title",
      "training"
    ],
    "isFeatured": true,
    "categorySlug": "boxing"
  },
  {
    "name": "Kookaburra Advanced Batting Gloves",
    "slug": "kookaburra-advanced-batting-gloves-189",
    "description": "High-quality batting gloves from Kookaburra. Designed for optimal performance in cricket. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cricket",
    "brand": "Kookaburra",
    "price": 3487,
    "mrp": 4965,
    "stock": 11,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cricket",
      "kookaburra",
      "batting"
    ],
    "isFeatured": true,
    "categorySlug": "cricket"
  },
  {
    "name": "Title Ultra Training Gloves",
    "slug": "title-ultra-training-gloves-190",
    "description": "High-quality training gloves from Title. Designed for optimal performance in boxing. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Boxing",
    "brand": "Title",
    "price": 6434,
    "mrp": 8819,
    "stock": 8,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "boxing",
      "title",
      "training"
    ],
    "isFeatured": false,
    "categorySlug": "boxing"
  },
  {
    "name": "DHS Ultra Paddle",
    "slug": "dhs-ultra-paddle-191",
    "description": "High-quality paddle from DHS. Designed for optimal performance in table tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Table Tennis",
    "brand": "DHS",
    "price": 6894,
    "mrp": 7533,
    "stock": 23,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "table tennis",
      "dhs",
      "paddle"
    ],
    "isFeatured": false,
    "categorySlug": "table tennis"
  },
  {
    "name": "Babolat Elite Racket",
    "slug": "babolat-elite-racket-192",
    "description": "High-quality racket from Babolat. Designed for optimal performance in tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Tennis",
    "brand": "Babolat",
    "price": 2633,
    "mrp": 3026,
    "stock": 13,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "tennis",
      "babolat",
      "racket"
    ],
    "isFeatured": false,
    "categorySlug": "tennis"
  },
  {
    "name": "Ping Elite Driver",
    "slug": "ping-elite-driver-193",
    "description": "High-quality driver from Ping. Designed for optimal performance in golf. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Golf",
    "brand": "Ping",
    "price": 10552,
    "mrp": 12331,
    "stock": 10,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "golf",
      "ping",
      "driver"
    ],
    "isFeatured": false,
    "categorySlug": "golf"
  },
  {
    "name": "Gray-Nicolls Max Bat",
    "slug": "gray-nicolls-max-bat-194",
    "description": "High-quality bat from Gray-Nicolls. Designed for optimal performance in cricket. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Cricket",
    "brand": "Gray-Nicolls",
    "price": 8274,
    "mrp": 11433,
    "stock": 35,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "cricket",
      "gray-nicolls",
      "bat"
    ],
    "isFeatured": false,
    "categorySlug": "cricket"
  },
  {
    "name": "Wilson Advanced Official Ball",
    "slug": "wilson-advanced-official-ball-195",
    "description": "High-quality official ball from Wilson. Designed for optimal performance in basketball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Basketball",
    "brand": "Wilson",
    "price": 10567,
    "mrp": 13696,
    "stock": 17,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1546519638405-a9f9ec1dca79?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "basketball",
      "wilson",
      "official"
    ],
    "isFeatured": false,
    "categorySlug": "basketball"
  },
  {
    "name": "TYR Speed Training Fins",
    "slug": "tyr-speed-training-fins-196",
    "description": "High-quality training fins from TYR. Designed for optimal performance in swimming. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Swimming",
    "brand": "TYR",
    "price": 4937,
    "mrp": 7615,
    "stock": 11,
    "skillLevel": "PRO",
    "images": [
      "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "swimming",
      "tyr",
      "training"
    ],
    "isFeatured": false,
    "categorySlug": "swimming"
  },
  {
    "name": "Dunlop Aero Grip Tape",
    "slug": "dunlop-aero-grip-tape-197",
    "description": "High-quality grip tape from Dunlop. Designed for optimal performance in tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Tennis",
    "brand": "Dunlop",
    "price": 2929,
    "mrp": 3724,
    "stock": 22,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "tennis",
      "dunlop",
      "grip"
    ],
    "isFeatured": false,
    "categorySlug": "tennis"
  },
  {
    "name": "Babolat Classic Racket",
    "slug": "babolat-classic-racket-198",
    "description": "High-quality racket from Babolat. Designed for optimal performance in tennis. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Tennis",
    "brand": "Babolat",
    "price": 9013,
    "mrp": 9123,
    "stock": 24,
    "skillLevel": "INTERMEDIATE",
    "images": [
      "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "tennis",
      "babolat",
      "racket"
    ],
    "isFeatured": false,
    "categorySlug": "tennis"
  },
  {
    "name": "Wilson Power Hoop Net",
    "slug": "wilson-power-hoop-net-199",
    "description": "High-quality hoop net from Wilson. Designed for optimal performance in basketball. Features durable construction and ergonomic design for maximum comfort and efficiency on the field/court.",
    "sport": "Basketball",
    "brand": "Wilson",
    "price": 6291,
    "mrp": 10373,
    "stock": 41,
    "skillLevel": "BEGINNER",
    "images": [
      "https://images.unsplash.com/photo-1546519638405-a9f9ec1dca79?w=800&auto=format&fit=crop&q=80"
    ],
    "features": [
      "Durable Material",
      "Ergonomic Design",
      "Official Specifications"
    ],
    "tags": [
      "basketball",
      "wilson",
      "hoop"
    ],
    "isFeatured": false,
    "categorySlug": "basketball"
  }
];\n```\n\n\n### File: src\lib\notifications.ts\n\n```ts\n// Notification utility — mock SMS/Email triggers
// Replace console.log calls with real providers (Twilio, Nodemailer) in production

interface NotificationPayload {
  orderId: string;
  status: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  total: number;
  firstItem: string;
}

const statusMessages: Record<string, (p: NotificationPayload) => string> = {
  PROCESSING: (p) =>
    `Hi ${p.customerName}! Your Sports Store order #${p.orderId.slice(-8).toUpperCase()} for "${p.firstItem}" has been placed successfully. Total payable: ₹${p.total}. Payment: Cash on Delivery.`,
  PACKED: (p) =>
    `Your Sports Store order #${p.orderId.slice(-8).toUpperCase()} is packed and ready to ship! You will receive a tracking update soon.`,
  IN_TRANSIT: (p) =>
    `Your Sports Store order #${p.orderId.slice(-8).toUpperCase()} is on its way! Our courier is heading to your area.`,
  OUT_FOR_DELIVERY: (p) =>
    `🚚 Your order #${p.orderId.slice(-8).toUpperCase()} is OUT FOR DELIVERY today! Please keep ₹${p.total} cash ready. Thank you for shopping at Sports Store!`,
  DELIVERED: (p) =>
    `✅ Your order #${p.orderId.slice(-8).toUpperCase()} has been delivered! We hope you love your gear. Leave a review at sportsstore.in.`,
  CANCELLED: (p) =>
    `Your Sports Store order #${p.orderId.slice(-8).toUpperCase()} has been cancelled. If this was unexpected, please contact support@sportsstore.in.`,
  RTO: (p) =>
    `Your Sports Store order #${p.orderId.slice(-8).toUpperCase()} could not be delivered and is being returned. Please contact support to reschedule.`,
};

export function notifyOrderStatusChange(payload: NotificationPayload) {
  const message = statusMessages[payload.status]?.(payload);
  if (!message) return;

  // ─────────────────────────────────────────────
  // MOCK OUTPUT — Replace with real API calls:
  //   SMS:   Twilio / MSG91 / Fast2SMS
  //   Email: Nodemailer / SendGrid / Resend
  //   WhatsApp: Twilio WhatsApp API
  // ─────────────────────────────────────────────
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`📱 [MOCK SMS → ${payload.customerPhone || "N/A"}]`);
  console.log(`📧 [MOCK EMAIL → ${payload.customerEmail}]`);
  console.log(`📦 Order Status: ${payload.status}`);
  console.log(`💬 Message: ${message}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
}
\n```\n\n\n### File: src\lib\prisma.ts\n\n```ts\nimport { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error"] : [],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
\n```\n\n\n### File: src\lib\seed-data.ts\n\n```ts\n// Sports Store – Sample seed data for Cricket, Football, Tennis, Basketball, Running

export const categories = [
  { name: "Cricket", slug: "cricket", image: "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&auto=format&fit=crop&q=80" },
  { name: "Football", slug: "football", image: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=80" },
  { name: "Tennis", slug: "tennis", image: "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800&auto=format&fit=crop&q=80" },
  { name: "Basketball", slug: "basketball", image: "https://images.unsplash.com/photo-1546519638405-a9f9ec1dca79?w=800&auto=format&fit=crop&q=80" },
  { name: "Running", slug: "running", image: "https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=800&auto=format&fit=crop&q=80" },
  { name: "Badminton", slug: "badminton", image: "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&auto=format&fit=crop&q=80" },
  { name: "Baseball", slug: "baseball", image: "https://images.unsplash.com/photo-1508344928928-7137b67de092?w=800&auto=format&fit=crop&q=80" },
  { name: "Golf", slug: "golf", image: "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=800&auto=format&fit=crop&q=80" },
  { name: "Cycling", slug: "cycling", image: "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&auto=format&fit=crop&q=80" },
  { name: "Swimming", slug: "swimming", image: "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&auto=format&fit=crop&q=80" },
  { name: "Volleyball", slug: "volleyball", image: "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=80" },
  { name: "Boxing", slug: "boxing", image: "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80" },
  { name: "Table Tennis", slug: "table-tennis", image: "https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?w=800&auto=format&fit=crop&q=80" },
  { name: "Yoga", slug: "yoga", image: "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=800&auto=format&fit=crop&q=80" }
];

export const products = [
  {
    name: "SS Ton Master 5000 Cricket Bat",
    slug: "ss-ton-master-5000-cricket-bat",
    description: "Premium English Willow cricket bat with a thick spine and extended sweet spot. Ideal for hard pitches and aggressive batsmen. Hand-crafted by master artisans.",
    sport: "Cricket",
    brand: "SS",
    price: 4999,
    mrp: 7500,
    stock: 25,
    skillLevel: "PRO",
    images: [
      "https://images.unsplash.com/photo-1540747913346-19212a4f1a8a?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&auto=format&fit=crop&q=80",
    ],
    features: ["Grade 1 English Willow", "1200g Weight", "Full Scoop Profile", "Round Handle"],
    tags: ["cricket", "bat", "english willow", "pro"],
    isFeatured: true,
    categorySlug: "cricket",
  },
  {
    name: "Gray-Nicolls Predator Cricket Bat",
    slug: "gray-nicolls-predator-cricket-bat",
    description: "Kashmir Willow bat perfect for beginners and intermediate players. Great value for money with solid edge and excellent balance.",
    sport: "Cricket",
    brand: "Gray-Nicolls",
    price: 1999,
    mrp: 2999,
    stock: 40,
    skillLevel: "BEGINNER",
    images: [
      "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&auto=format&fit=crop&q=80",
    ],
    features: ["Kashmir Willow", "880g Weight", "Medium Scoop", "Cane Handle"],
    tags: ["cricket", "bat", "kashmir willow", "beginner"],
    isFeatured: false,
    categorySlug: "cricket",
  },
  {
    name: "Nike Phantom GT2 Football Boots",
    slug: "nike-phantom-gt2-football-boots",
    description: "Elite football boots engineered for speed and precision. Flyknit upper provides a sock-like fit for unparalleled ball touch.",
    sport: "Football",
    brand: "Nike",
    price: 8999,
    mrp: 12000,
    stock: 18,
    skillLevel: "PRO",
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&auto=format&fit=crop&q=80",
    ],
    features: ["Flyknit Upper", "Firm Ground Studs", "Nike React Cushioning", "Ankle Support"],
    tags: ["football", "boots", "spikes", "nike", "pro"],
    isFeatured: true,
    categorySlug: "football",
    variants: [
      { size: "UK 6", stock: 3 },
      { size: "UK 7", stock: 5 },
      { size: "UK 8", stock: 6 },
      { size: "UK 9", stock: 4 },
    ],
  },
  {
    name: "Adidas Predator Edge Football",
    slug: "adidas-predator-edge-football",
    description: "FIFA Quality Pro certified match ball. Thermally bonded panels for consistent flight and precision in all weather conditions.",
    sport: "Football",
    brand: "Adidas",
    price: 2499,
    mrp: 3500,
    stock: 60,
    skillLevel: "INTERMEDIATE",
    images: [
      "https://images.unsplash.com/photo-1587329310686-91414b8e3cb7?w=800&auto=format&fit=crop&q=80",
    ],
    features: ["FIFA Quality Pro", "Size 5", "Thermally Bonded", "Water Resistant"],
    tags: ["football", "ball", "adidas", "match ball"],
    isFeatured: true,
    categorySlug: "football",
  },
  {
    name: "Wilson Pro Staff RF 97 Tennis Racket",
    slug: "wilson-pro-staff-rf97-tennis-racket",
    description: "Roger Federer's signature racket. Braided graphite construction delivers unmatched control and feel for advanced players.",
    sport: "Tennis",
    brand: "Wilson",
    price: 14999,
    mrp: 19999,
    stock: 10,
    skillLevel: "PRO",
    images: [
      "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800&auto=format&fit=crop&q=80",
    ],
    features: ["340g Weight", "97 sq in Head", "Braided Graphite", "Grip Size 4 1/4"],
    tags: ["tennis", "racket", "wilson", "pro", "federer"],
    isFeatured: true,
    categorySlug: "tennis",
  },
  {
    name: "Head Ti.S6 Tennis Racket",
    slug: "head-ti-s6-tennis-racket",
    description: "Lightweight titanium racket perfect for beginners. Large head size maximizes sweet spot for confident strokes.",
    sport: "Tennis",
    brand: "Head",
    price: 2999,
    mrp: 4500,
    stock: 30,
    skillLevel: "BEGINNER",
    images: [
      "https://images.unsplash.com/photo-1671218660219-ba0e6bbcf8e3?w=800&auto=format&fit=crop&q=80",
    ],
    features: ["235g Weight", "115 sq in Head", "Titanium Frame", "Pre-strung"],
    tags: ["tennis", "racket", "head", "beginner", "lightweight"],
    isFeatured: false,
    categorySlug: "tennis",
  },
  {
    name: "Spalding NBA Official Basketball",
    slug: "spalding-nba-official-basketball",
    description: "The official game ball of the NBA. Full-grain leather construction for superior grip and feel on indoor courts.",
    sport: "Basketball",
    brand: "Spalding",
    price: 5999,
    mrp: 7999,
    stock: 20,
    skillLevel: "PRO",
    images: [
      "https://images.unsplash.com/photo-1546519638405-a9f9ec1dca79?w=800&auto=format&fit=crop&q=80",
    ],
    features: ["Full-Grain Leather", "Size 7", "Moisture Absorbing", "Deep Channel Design"],
    tags: ["basketball", "ball", "spalding", "nba", "pro"],
    isFeatured: true,
    categorySlug: "basketball",
  },
  {
    name: "Nike Air Zoom Pegasus 40 Running Shoes",
    slug: "nike-air-zoom-pegasus-40-running-shoes",
    description: "The workhorse of the Nike running line. React foam midsole delivers smooth, responsive cushioning for everyday training and marathons.",
    sport: "Running",
    brand: "Nike",
    price: 7999,
    mrp: 10995,
    stock: 35,
    skillLevel: "INTERMEDIATE",
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&auto=format&fit=crop&q=80",
    ],
    features: ["React Foam Midsole", "Zoom Air Unit", "Flyknit Upper", "Rubber Outsole"],
    tags: ["running", "shoes", "nike", "marathon", "training"],
    isFeatured: true,
    categorySlug: "running",
    variants: [
      { size: "UK 6", stock: 5 },
      { size: "UK 7", stock: 8 },
      { size: "UK 8", stock: 10 },
      { size: "UK 9", stock: 7 },
      { size: "UK 10", stock: 5 },
    ],
  },
  {
    name: "Cricket Starter Kit Bundle",
    slug: "cricket-starter-kit-bundle",
    description: "Everything a beginner needs to start playing cricket. Includes bat, pads, gloves, and helmet at a special bundled price.",
    sport: "Cricket",
    brand: "SG",
    price: 5999,
    mrp: 9000,
    stock: 15,
    skillLevel: "BEGINNER",
    images: [
      "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&auto=format&fit=crop&q=80",
    ],
    features: ["Kashmir Willow Bat", "Leg Guards", "Batting Gloves", "Safety Helmet"],
    tags: ["cricket", "kit", "bundle", "beginner", "starter"],
    isFeatured: true,
    categorySlug: "cricket",
  },
  {
    name: "Asics Gel-Kayano 30 Running Shoes",
    slug: "asics-gel-kayano-30-running-shoes",
    description: "Premium stability running shoe with GEL cushioning technology for long-distance comfort. Ideal for overpronators.",
    sport: "Running",
    brand: "Asics",
    price: 9999,
    mrp: 13999,
    stock: 22,
    skillLevel: "PRO",
    images: [
      "https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=800&auto=format&fit=crop&q=80",
    ],
    features: ["GEL Cushioning", "FlyteFoam Midsole", "Stability Frame", "Ortholite Sockliner"],
    tags: ["running", "shoes", "asics", "stability", "marathon", "pro"],
    isFeatured: false,
    categorySlug: "running",
    variants: [
      { size: "UK 7", stock: 5 },
      { size: "UK 8", stock: 8 },
      { size: "UK 9", stock: 5 },
      { size: "UK 10", stock: 4 },
    ],
  },
  {
    name: "Yonex Astrox 99 Pro Badminton Racket",
    slug: "yonex-astrox-99-pro-badminton-racket",
    description: "Designed for offensive players, the Astrox 99 Pro delivers steep smashes and overwhelming power. Used by top professionals worldwide.",
    sport: "Badminton",
    brand: "Yonex",
    price: 18999,
    mrp: 23999,
    stock: 12,
    skillLevel: "PRO",
    images: [
      "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&auto=format&fit=crop&q=80",
    ],
    features: ["Namd Graphite", "Rotational Generator System", "Energy Boost Cap Plus"],
    tags: ["badminton", "racket", "yonex", "pro", "astrox"],
    isFeatured: true,
    categorySlug: "badminton",
  },
  {
    name: "Rawlings Heart of the Hide Baseball Glove",
    slug: "rawlings-heart-of-the-hide-baseball-glove",
    description: "Crafted from the top 5% of steer hides, this glove offers unparalleled durability and performance for serious infielders.",
    sport: "Baseball",
    brand: "Rawlings",
    price: 12999,
    mrp: 15999,
    stock: 8,
    skillLevel: "PRO",
    images: [
      "https://images.unsplash.com/photo-1508344928928-7137b67de092?w=800&auto=format&fit=crop&q=80",
    ],
    features: ["Top 5% Steer Hide Leather", "Pro I Web", "Deer-tanned Cowhide Lining"],
    tags: ["baseball", "glove", "rawlings", "pro", "infield"],
    isFeatured: false,
    categorySlug: "baseball",
  },
  {
    name: "Babolat Pure Drive Tennis Racket",
    slug: "babolat-pure-drive-tennis-racket",
    description: "The benchmark for power. The Pure Drive offers the perfect balance of explosive power and feel, suitable for aggressive baseliners.",
    sport: "Tennis",
    brand: "Babolat",
    price: 13999,
    mrp: 17999,
    stock: 15,
    skillLevel: "INTERMEDIATE",
    images: [
      "https://images.unsplash.com/photo-1622279457486-62dcc4a631d1?w=800&auto=format&fit=crop&q=80",
    ],
    features: ["HTR System", "SWX Pure Feel", "100 sq in Head Size"],
    tags: ["tennis", "racket", "babolat", "power", "intermediate"],
    isFeatured: true,
    categorySlug: "tennis",
  },
];
\n```\n\n\n### File: src\lib\utils.ts\n\n```ts\nimport { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

export function calculateDiscount(mrp: number, price: number): number {
  return Math.round(((mrp - price) / mrp) * 100);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.slice(0, length) + "...";
}
\n```\n\n\n### File: src\proxy.ts\n\n```ts\nimport { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function proxy(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const { pathname } = req.nextUrl;

  // Protect /dashboard and /checkout routes — must be logged in
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/checkout")) {
    if (!token) {
      const url = req.nextUrl.clone();
      url.pathname = "/";
      url.searchParams.set("auth", "required");
      return NextResponse.redirect(url);
    }
  }

  // Protect /admin routes — must be ADMIN or STAFF
  if (pathname.startsWith("/admin")) {
    if (!token) {
      const url = req.nextUrl.clone();
      url.pathname = "/";
      url.searchParams.set("auth", "required");
      return NextResponse.redirect(url);
    }
    const role = (token as any).role;
    if (role !== "ADMIN" && role !== "STAFF") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/checkout/:path*", "/admin/:path*"],
};
\n```\n\n\n### File: src\store\cart-store.tsx\n\n```tsx\n"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { createContext, useContext } from "react";

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  mrp: number;
  image: string;
  quantity: number;
  variant?: { size?: string; color?: string };
}

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, variant?: object) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: () => number;
  totalPrice: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (newItem) => {
        set((state) => {
          const existing = state.items.find(
            (i) => i.productId === newItem.productId &&
              JSON.stringify(i.variant) === JSON.stringify(newItem.variant)
          );
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === newItem.productId
                  ? { ...i, quantity: i.quantity + 1 }
                  : i
              ),
            };
          }
          return { items: [...state.items, { ...newItem, quantity: 1 }] };
        });
      },
      removeItem: (productId, variant) => {
        set((state) => ({
          items: state.items.filter(
            (i) =>
              !(i.productId === productId &&
                JSON.stringify(i.variant) === JSON.stringify(variant))
          ),
        }));
      },
      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId ? { ...i, quantity } : i
          ),
        }));
      },
      clearCart: () => set({ items: [] }),
      totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
      totalPrice: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    { name: "sports-store-cart" }
  )
);

// Context for SSR-safe access
const CartContext = createContext<ReturnType<typeof useCartStore> | null>(null);
export function CartProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
\n```\n\n\n### File: prisma\schema.prisma\n\n```prisma\n// This is your Prisma schema file
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  CUSTOMER
  STAFF
  ADMIN
}

enum OrderStatus {
  PROCESSING
  PACKED
  IN_TRANSIT
  OUT_FOR_DELIVERY
  DELIVERED
  CANCELLED
  RTO
}

enum SkillLevel {
  BEGINNER
  INTERMEDIATE
  PRO
}

model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  emailVerified DateTime?
  image         String?
  password      String?
  role          Role      @default(CUSTOMER)
  phone         String?
  preferences   Json?     // { sport: string, position: string, size: string }
  totpSecret    String?   // For admin MFA
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  accounts   Account[]
  sessions   Session[]
  orders     Order[]
  cartItems  CartItem[]
  wishlist   Wishlist[]
  reviews    Review[]
  rtoFlags   RTOFlag[]
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
}

model Category {
  id       String    @id @default(cuid())
  name     String    @unique // e.g., "Cricket", "Football", "Tennis"
  slug     String    @unique
  image    String?
  products Product[]
}

model Product {
  id          String     @id @default(cuid())
  name        String
  slug        String     @unique
  description String     @db.Text
  sport       String
  brand       String
  price       Float
  mrp         Float
  stock       Int        @default(0)
  images      String[]
  video       String?
  skillLevel  SkillLevel @default(BEGINNER)
  variants    Json?      // [{ size: "L", color: "Red", stock: 10 }]
  features    String[]
  tags        String[]
  isFeatured  Boolean    @default(false)
  categoryId  String?
  bundleId    String?
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt

  category   Category?   @relation(fields: [categoryId], references: [id])
  bundle     Bundle?     @relation(fields: [bundleId], references: [id])
  cartItems  CartItem[]
  wishlist   Wishlist[]
  orderItems OrderItem[]
  reviews    Review[]
}

model Bundle {
  id          String    @id @default(cuid())
  name        String
  description String?
  discount    Float     @default(10) // % discount on bundle
  products    Product[]
  createdAt   DateTime  @default(now())
}

model CartItem {
  id        String   @id @default(cuid())
  userId    String?
  sessionId String?  // for guest carts
  productId String
  quantity  Int      @default(1)
  variant   Json?    // { size: "L", color: "Red" }
  createdAt DateTime @default(now())

  user    User?    @relation(fields: [userId], references: [id], onDelete: Cascade)
  product Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
}

model Wishlist {
  id        String   @id @default(cuid())
  userId    String
  productId String
  createdAt DateTime @default(now())

  user    User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  product Product @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@unique([userId, productId])
}

model Order {
  id        String      @id @default(cuid())
  userId    String
  status    OrderStatus @default(PROCESSING)
  total     Float
  address   Json        // { name, phone, line1, line2, city, state, pincode }
  notes     String?
  createdAt DateTime    @default(now())
  updatedAt DateTime    @updatedAt

  user       User        @relation(fields: [userId], references: [id])
  items      OrderItem[]
  rtoFlags   RTOFlag[]
}

model OrderItem {
  id        String  @id @default(cuid())
  orderId   String
  productId String
  quantity  Int
  price     Float   // price at time of order
  variant   Json?

  order   Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  product Product @relation(fields: [productId], references: [id])
}

model Review {
  id        String   @id @default(cuid())
  userId    String
  productId String
  rating    Int      // 1-5
  title     String?
  body      String   @db.Text
  createdAt DateTime @default(now())

  user    User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  product Product @relation(fields: [productId], references: [id], onDelete: Cascade)
}

model RTOFlag {
  id          String   @id @default(cuid())
  userId      String
  orderId     String
  reason      String?
  createdAt   DateTime @default(now())

  user  User  @relation(fields: [userId], references: [id], onDelete: Cascade)
  order Order @relation(fields: [orderId], references: [id], onDelete: Cascade)
}

model Banner {
  id       String  @id @default(cuid())
  title    String
  subtitle String?
  image    String
  link     String?
  isActive Boolean @default(true)
  order    Int     @default(0)
}
\n```\n