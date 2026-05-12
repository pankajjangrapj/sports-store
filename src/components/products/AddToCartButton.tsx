"use client";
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
