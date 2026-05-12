"use client";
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
