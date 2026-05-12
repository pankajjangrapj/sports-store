"use client";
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
