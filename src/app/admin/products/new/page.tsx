"use client";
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
