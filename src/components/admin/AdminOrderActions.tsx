"use client";
import { useState } from "react";
import { showToast } from "@/components/ui/Toaster";
import { useRouter } from "next/navigation";
import { CheckCircle, Truck, Package, XCircle, ChevronDown } from "lucide-react";

interface Props {
  orderId: string;
  currentStatus: string;
}

const statusFlow = [
  { value: "PROCESSING", label: "Processing", icon: Package, color: "#64B5F6" },
  { value: "PACKED", label: "Packed", icon: Package, color: "#FFD600" },
  { value: "IN_TRANSIT", label: "In Transit", icon: Truck, color: "#FF80AB" },
  { value: "OUT_FOR_DELIVERY", label: "Out for Delivery", icon: Truck, color: "#00E676" },
  { value: "DELIVERED", label: "Delivered", icon: CheckCircle, color: "#00E676" },
];

const dangerStatuses = [
  { value: "CANCELLED", label: "Cancel Order", color: "#FF5252" },
  { value: "RTO", label: "Mark as RTO", color: "#FF5252" },
];

export default function AdminOrderActions({ orderId, currentStatus }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(currentStatus);

  const isLocked = ["DELIVERED", "CANCELLED", "RTO"].includes(currentStatus);

  const updateStatus = async (newStatus: string) => {
    if (newStatus === currentStatus) return;
    if (isLocked) {
      showToast({ type: "error", title: `Cannot change a ${currentStatus} order` });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update");
      setSelected(newStatus);
      showToast({ type: "success", title: "Order updated!", message: `Status → ${newStatus.replace("_", " ")}` });
      router.refresh();
    } catch (err: any) {
      showToast({ type: "error", title: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
      <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
        Update Status:
      </span>

      {/* Progress statuses */}
      {statusFlow.map(({ value, label, icon: Icon, color }) => (
        <button
          key={value}
          onClick={() => updateStatus(value)}
          disabled={loading || isLocked}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "7px 14px",
            borderRadius: 20,
            border: `1.5px solid ${selected === value ? color : "var(--border-default)"}`,
            background: selected === value ? `${color}15` : "var(--bg-elevated)",
            color: selected === value ? color : "var(--text-secondary)",
            cursor: isLocked ? "not-allowed" : "pointer",
            fontWeight: 600,
            fontSize: 12,
            transition: "all 0.2s",
            opacity: loading ? 0.6 : 1,
          }}
        >
          <Icon size={13} />
          {label}
        </button>
      ))}

      {/* Divider */}
      <div style={{ width: 1, height: 24, background: "var(--border-subtle)" }} />

      {/* Danger statuses */}
      {dangerStatuses.map(({ value, label, color }) => (
        <button
          key={value}
          onClick={() => updateStatus(value)}
          disabled={loading || isLocked}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "7px 14px",
            borderRadius: 20,
            border: `1.5px solid ${selected === value ? color : "rgba(255,82,82,0.2)"}`,
            background: selected === value ? `${color}15` : "transparent",
            color: color,
            cursor: isLocked ? "not-allowed" : "pointer",
            fontWeight: 600,
            fontSize: 12,
            opacity: loading || isLocked ? 0.5 : 1,
            transition: "all 0.2s",
          }}
        >
          <XCircle size={13} />
          {label}
        </button>
      ))}

      {loading && (
        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Updating...</span>
      )}
      {isLocked && (
        <span style={{ fontSize: 12, color: "var(--text-muted)", fontStyle: "italic" }}>
          🔒 Order is {currentStatus.toLowerCase()} — no further changes allowed.
        </span>
      )}
    </div>
  );
}
