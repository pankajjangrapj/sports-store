"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { X, Mail, Lock, User, Eye, EyeOff } from "lucide-react";
import { showToast } from "@/components/ui/Toaster";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type Tab = "signin" | "signup";

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [tab, setTab] = useState<Tab>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  if (!isOpen) return null;

  const handleCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (tab === "signup") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Registration failed");
        showToast({ type: "success", title: "Account created! Signing you in..." });
      }
      const result = await signIn("credentials", { email, password, redirect: false });
      if (result?.error) throw new Error("Invalid email or password");
      showToast({ type: "success", title: "Welcome to Sports Store!" });
      onClose();
      router.refresh();
    } catch (err: any) {
      showToast({ type: "error", title: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = () => signIn("google", { callbackUrl: "/" });
  const handleApple = () => signIn("apple", { callbackUrl: "/" });

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", zIndex: 300, backdropFilter: "blur(8px)" }}
      />
      {/* Modal */}
      <div
        className="animate-scale-in"
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%,-50%)",
          zIndex: 400,
          width: "100%",
          maxWidth: 440,
          background: "var(--bg-card)",
          border: "1px solid var(--border-default)",
          borderRadius: 24,
          padding: "32px 32px",
          boxShadow: "0 40px 100px rgba(0,0,0,0.7)",
        }}
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="btn btn-ghost btn-icon"
          style={{ position: "absolute", top: 16, right: 16 }}
        >
          <X size={20} />
        </button>

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ width: 52, height: 52, background: "var(--gradient-neon)", borderRadius: 16, display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: "Barlow Condensed, sans-serif", fontWeight: 900, fontSize: 24, color: "#000", marginBottom: 12 }}>SS</div>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>
            {tab === "signin" ? "Welcome back" : "Create account"}
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
            {tab === "signin" ? "Sign in to access your Sports Locker" : "Join Sports Store – Gear up for greatness"}
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", background: "var(--bg-secondary)", borderRadius: 12, padding: 4, marginBottom: 24 }}>
          {(["signin", "signup"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                flex: 1,
                padding: "8px 0",
                borderRadius: 10,
                fontSize: 14,
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
                transition: "all 0.2s",
                background: tab === t ? "var(--bg-card)" : "transparent",
                color: tab === t ? "var(--text-primary)" : "var(--text-secondary)",
                boxShadow: tab === t ? "var(--shadow-sm)" : "none",
              }}
            >
              {t === "signin" ? "Sign In" : "Register"}
            </button>
          ))}
        </div>

        {/* Social Auth */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
          <button className="btn btn-secondary" onClick={handleGoogle} style={{ width: "100%", fontSize: 14 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            Continue with Google
          </button>
          <button className="btn btn-secondary" onClick={handleApple} style={{ width: "100%", fontSize: 14 }}>
            <svg width="18" height="18" viewBox="0 0 814 1000" fill="currentColor"><path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-161-39.5c-73.9 0-101.1 40.8-165.5 40.8s-111-37.4-155.5-99.8c-51.2-73.3-88.9-184.5-88.9-290.6 0-140.3 91.5-214.3 181.7-214.3 66.9 0 115.8 43.9 156.3 43.9 38.8 0 96.6-46.1 171.3-46.1 27.7 0 104.7 2.4 156.3 73.4zM360.8 42.9c29.8-35.9 52.4-85.8 52.4-135.7 0-6.5-.6-13-1.9-18.4-49.7 1.9-108.9 32.8-145.6 75.3-26.5 29.8-53 79.7-53 130.3 0 7.1 1.3 14.2 1.9 16.5 3.2.6 8.4 1.3 13.6 1.3 44.9 0 101.1-29.1 132.6-69.3z"/></svg>
            Continue with Apple
          </button>
        </div>

        {/* Divider */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
          <div className="divider" style={{ flex: 1 }} />
          <span style={{ color: "var(--text-muted)", fontSize: 13 }}>or email</span>
          <div className="divider" style={{ flex: 1 }} />
        </div>

        {/* Form */}
        <form onSubmit={handleCredentials} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {tab === "signup" && (
            <div>
              <label className="label" htmlFor="auth-name">Full Name</label>
              <div style={{ position: "relative" }}>
                <User size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                <input id="auth-name" type="text" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Pankaj Jangra" required style={{ paddingLeft: 44 }} />
              </div>
            </div>
          )}

          <div>
            <label className="label" htmlFor="auth-email">Email</label>
            <div style={{ position: "relative" }}>
              <Mail size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
              <input id="auth-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required style={{ paddingLeft: 44 }} />
            </div>
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <label className="label" htmlFor="auth-password">Password</label>
              {tab === "signin" && <a href="#" style={{ fontSize: 12, color: "var(--neon-green)", textDecoration: "none" }}>Forgot password?</a>}
            </div>
            <div style={{ position: "relative" }}>
              <Lock size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
              <input
                id="auth-password"
                type={showPw ? "text" : "password"}
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={8}
                style={{ paddingLeft: 44, paddingRight: 44 }}
              />
              <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: "100%", marginTop: 4 }} disabled={loading}>
            {loading ? "Please wait..." : tab === "signin" ? "Sign In" : "Create Account"}
          </button>
        </form>

        <p style={{ textAlign: "center", fontSize: 12, color: "var(--text-muted)", marginTop: 16 }}>
          By continuing, you agree to our{" "}
          <a href="/terms" style={{ color: "var(--neon-green)" }}>Terms</a> &{" "}
          <a href="/privacy" style={{ color: "var(--neon-green)" }}>Privacy Policy</a>
        </p>
      </div>
    </>
  );
}
