"use client";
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
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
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
              {mounted && count > 0 && (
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
