"use client";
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
