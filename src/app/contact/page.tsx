"use client";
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
