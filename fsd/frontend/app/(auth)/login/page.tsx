"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

type MsgType = "success" | "error" | "";

export default function LoginSignupPage() {
  const router = useRouter();
  const [tab, setTab]             = useState<"login" | "signup">("login");
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [signupData, setSignupData] = useState({ email: "", password: "", confirm: "" });
  const [loading, setLoading]     = useState(false);
  const [message, setMessage]     = useState("");
  const [msgType, setMsgType]     = useState<MsgType>("");

  const notify = (text: string, type: MsgType) => { setMessage(text); setMsgType(type); };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>, form: "login" | "signup") => {
    const { name, value } = e.target;
    if (form === "login") setLoginData(d => ({ ...d, [name]: value }));
    else                  setSignupData(d => ({ ...d, [name]: value }));
  };

  const safeJson = async (res: Response): Promise<Record<string, unknown>> => {
    const ct = res.headers.get("content-type") ?? "";
    if (ct.includes("application/json")) return res.json();
    const text = await res.text();
    if (!res.ok) throw new Error(text.slice(0, 200) || `Server error ${res.status}`);
    return {};
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    notify("", "");
    try {
      const res  = await fetch("/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginData),
      });
      const data = await safeJson(res);
      if (!res.ok) throw new Error((data.detail as string) || "Login failed");
      if (data.access_token) {
        localStorage.setItem("token", data.access_token as string);
        localStorage.setItem("user_email", loginData.email);
      }
      notify("Login successful! Redirecting…", "success");
      setTimeout(() => router.push("/"), 1400);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Login failed", "error");
    } finally { setLoading(false); }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    notify("", "");
    if (signupData.password !== signupData.confirm) {
      notify("Passwords do not match", "error");
      setLoading(false);
      return;
    }
    try {
      const res  = await fetch("/auth/signup", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: signupData.email, password: signupData.password }),
      });
      const data = await safeJson(res);
      if (!res.ok) throw new Error((data.detail as string) || "Signup failed");
      notify("Account created! Please log in.", "success");
      setTimeout(() => { setTab("login"); setSignupData({ email: "", password: "", confirm: "" }); }, 1400);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Signup failed", "error");
    } finally { setLoading(false); }
  };

  const msgStyle: React.CSSProperties = msgType ? {
    padding: "12px 14px", borderRadius: "10px", fontSize: "0.875rem",
    lineHeight: 1.5, animation: "slideIn 0.25s ease",
    background: msgType === "success" ? "rgba(16,185,129,0.1)"  : "rgba(239,68,68,0.1)",
    border:     `1px solid ${msgType === "success" ? "rgba(16,185,129,0.28)" : "rgba(239,68,68,0.28)"}`,
    color:      msgType === "success" ? "#6ee7b7" : "#fca5a5",
  } : {};

  return (
    <div style={{ minHeight: "85vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 16px" }}>
      <div className="glass-card" style={{ width: "100%", maxWidth: "420px", padding: "36px 32px" }}>

        {/* Title */}
        <h1 style={{ fontSize: "1.4rem", fontWeight: 700, color: "var(--text-1)", marginBottom: "6px", textAlign: "center" }}>
          {tab === "login" ? "Welcome back" : "Create account"}
        </h1>
        <p style={{ fontSize: "0.85rem", color: "var(--text-2)", textAlign: "center", marginBottom: "28px" }}>
          {tab === "login" ? "Sign in to your account" : "Sign up to get started"}
        </p>

        {/* Tabs */}
        <div style={{
          display: "flex", borderRadius: "10px", padding: "4px",
          background: "rgba(255,255,255,0.04)", border: "1px solid var(--border)",
          marginBottom: "28px",
        }}>
          {(["login", "signup"] as const).map(t => (
            <button key={t} type="button"
              onClick={() => { setTab(t); notify("", ""); }}
              style={{
                flex: 1, padding: "8px", borderRadius: "7px", border: "none",
                fontFamily: "inherit", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer",
                transition: "background 0.15s, color 0.15s",
                background: tab === t ? "linear-gradient(135deg, #6366f1, #8b5cf6)" : "transparent",
                color: tab === t ? "white" : "var(--text-2)",
                boxShadow: tab === t ? "0 2px 10px rgba(99,102,241,0.3)" : "none",
              }}
            >
              {t === "login" ? "Login" : "Sign Up"}
            </button>
          ))}
        </div>

        {tab === "login" ? (
          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div>
              <label className="form-label" htmlFor="l-email">Email</label>
              <input id="l-email" name="email" type="email" autoComplete="email" required
                className="form-input" placeholder="you@example.com"
                value={loginData.email} onChange={e => handleInput(e, "login")} />
            </div>
            <div>
              <label className="form-label" htmlFor="l-pass">Password</label>
              <input id="l-pass" name="password" type="password" autoComplete="current-password" required
                className="form-input" placeholder="••••••••"
                value={loginData.password} onChange={e => handleInput(e, "login")} />
            </div>
            {message && <div style={msgStyle}>{message}</div>}
            <button type="submit" disabled={loading} className="btn-primary" style={{ width: "100%", marginTop: "4px" }}>
              {loading ? <><span className="spinner" />Signing in…</> : "Sign in"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignup} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div>
              <label className="form-label" htmlFor="s-email">Email</label>
              <input id="s-email" name="email" type="email" autoComplete="email" required
                className="form-input" placeholder="you@example.com"
                value={signupData.email} onChange={e => handleInput(e, "signup")} />
            </div>
            <div>
              <label className="form-label" htmlFor="s-pass">Password</label>
              <input id="s-pass" name="password" type="password" autoComplete="new-password" required
                className="form-input" placeholder="••••••••"
                value={signupData.password} onChange={e => handleInput(e, "signup")} />
            </div>
            <div>
              <label className="form-label" htmlFor="s-confirm">Confirm Password</label>
              <input id="s-confirm" name="confirm" type="password" autoComplete="new-password" required
                className="form-input" placeholder="••••••••"
                value={signupData.confirm} onChange={e => handleInput(e, "signup")} />
            </div>
            {message && <div style={msgStyle}>{message}</div>}
            <button type="submit" disabled={loading} className="btn-primary" style={{ width: "100%", marginTop: "4px" }}>
              {loading ? <><span className="spinner" />Creating account…</> : "Create account"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
