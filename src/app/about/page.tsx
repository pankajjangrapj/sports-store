import Image from "next/image";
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
