"use client";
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
