import Link from "next/link";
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
