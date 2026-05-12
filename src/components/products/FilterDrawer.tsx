"use client";
import { useState, useTransition } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { SlidersHorizontal, X, ChevronDown, ChevronUp } from "lucide-react";

interface FilterDrawerProps {
  sport: string;
  brands: string[];
  totalCount: number;
}

const skillLevels = ["BEGINNER", "INTERMEDIATE", "PRO"];
const discountOptions = [
  { label: "10% or more", value: "10" },
  { label: "25% or more", value: "25" },
  { label: "40% or more", value: "40" },
  { label: "Clearance 50%+", value: "50" },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ borderBottom: "1px solid var(--border-subtle)", paddingBottom: 16, marginBottom: 16 }}>
      <button
        onClick={() => setOpen(!open)}
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", background: "none", border: "none", color: "var(--text-primary)", cursor: "pointer", paddingBottom: 12, fontWeight: 600, fontSize: 14 }}
      >
        {title}
        {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      {open && children}
    </div>
  );
}

export default function FilterDrawer({ sport, brands, totalCount }: FilterDrawerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    searchParams.get("skill")?.split(",") || []
  );
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    searchParams.get("brand")?.split(",") || []
  );
  const [selectedDiscount, setSelectedDiscount] = useState(searchParams.get("minDiscount") || "");
  const [brandSearch, setBrandSearch] = useState("");

  const applyFilters = () => {
    const params = new URLSearchParams();
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (selectedSkills.length) params.set("skill", selectedSkills.join(","));
    if (selectedBrands.length) params.set("brand", selectedBrands.join(","));
    if (selectedDiscount) params.set("minDiscount", selectedDiscount);
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  const clearFilters = () => {
    setMinPrice(""); setMaxPrice("");
    setSelectedSkills([]); setSelectedBrands([]);
    setSelectedDiscount("");
    startTransition(() => { router.push(pathname); });
  };

  const toggleSkill = (skill: string) =>
    setSelectedSkills((prev) => prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]);
  const toggleBrand = (brand: string) =>
    setSelectedBrands((prev) => prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]);

  const filteredBrands = brands.filter((b) =>
    b.toLowerCase().includes(brandSearch.toLowerCase())
  );

  const hasFilters = minPrice || maxPrice || selectedSkills.length || selectedBrands.length || selectedDiscount;

  return (
    <div className="card" style={{ padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <SlidersHorizontal size={18} style={{ color: "var(--neon-green)" }} />
          <span style={{ fontWeight: 700, fontSize: 16 }}>Filters</span>
        </div>
        {hasFilters && (
          <button onClick={clearFilters} className="btn btn-ghost btn-sm" style={{ color: "var(--neon-green)", fontSize: 12 }}>
            Clear All
          </button>
        )}
      </div>

      {/* Price Range */}
      <Section title="Price Range">
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input className="input" placeholder="Min ₹" type="number" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} style={{ padding: "8px 10px", fontSize: 13 }} />
          <span style={{ color: "var(--text-muted)" }}>–</span>
          <input className="input" placeholder="Max ₹" type="number" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} style={{ padding: "8px 10px", fontSize: 13 }} />
        </div>
      </Section>

      {/* Skill Level */}
      <Section title="Skill Level">
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {skillLevels.map((skill) => (
            <label key={skill} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={selectedSkills.includes(skill)}
                onChange={() => toggleSkill(skill)}
                style={{ width: 16, height: 16, accentColor: "var(--neon-green)", cursor: "pointer" }}
              />
              <span style={{ fontSize: 14 }}>
                {skill === "BEGINNER" ? "🟦 Beginner" : skill === "INTERMEDIATE" ? "🟨 Intermediate" : "🟩 Pro / Elite"}
              </span>
            </label>
          ))}
        </div>
      </Section>

      {/* Brand */}
      {brands.length > 0 && (
        <Section title="Brand">
          <input
            className="input"
            placeholder="Search brands..."
            value={brandSearch}
            onChange={(e) => setBrandSearch(e.target.value)}
            style={{ marginBottom: 10, padding: "6px 12px", fontSize: 13 }}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 200, overflowY: "auto" }}>
            {filteredBrands.map((brand) => (
              <label key={brand} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand)}
                  onChange={() => toggleBrand(brand)}
                  style={{ width: 16, height: 16, accentColor: "var(--neon-green)", cursor: "pointer" }}
                />
                <span style={{ fontSize: 14 }}>{brand}</span>
              </label>
            ))}
          </div>
        </Section>
      )}

      {/* Discount */}
      <Section title="Discount">
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {discountOptions.map((opt) => (
            <label key={opt.value} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
              <input
                type="radio"
                name="discount"
                checked={selectedDiscount === opt.value}
                onChange={() => setSelectedDiscount(opt.value)}
                style={{ width: 16, height: 16, accentColor: "var(--neon-green)", cursor: "pointer" }}
              />
              <span style={{ fontSize: 14 }}>{opt.label}</span>
            </label>
          ))}
        </div>
      </Section>

      {/* Apply Button */}
      <button
        className="btn btn-primary"
        style={{ width: "100%", marginTop: 8 }}
        onClick={applyFilters}
        disabled={isPending}
      >
        {isPending ? "Applying..." : `Show ${totalCount} Results`}
      </button>
    </div>
  );
}
