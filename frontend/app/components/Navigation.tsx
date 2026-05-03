"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";

const links = [
  { href: "/",              label: "Home" },
  { href: "/answer-key",   label: "Answer Key" },
  { href: "/student-paper", label: "Upload Paper" },
  { href: "/results",      label: "Results" },
];

export default function Navigation() {
  const router   = useRouter();
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail]   = useState("");
  const [mounted, setMounted]       = useState(false);

  useEffect(() => {
    setMounted(true);
    const token = localStorage.getItem("token");
    const email = localStorage.getItem("user_email");
    if (token && email) { setIsLoggedIn(true); setUserEmail(email); }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user_email");
    setIsLoggedIn(false);
    setUserEmail("");
    router.push("/");
  };

  return (
    <header style={{
      position: "sticky", top: 0, zIndex: 50,
      background: "rgba(12, 12, 24, 0.82)",
      borderBottom: "1px solid rgba(255,255,255,0.07)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
    }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 24px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: "62px" }}>

          {/* Logo */}
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
            <div style={{
              width: "30px", height: "30px", borderRadius: "8px", flexShrink: 0,
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 2px 10px rgba(99,102,241,0.4)",
            }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
            </div>
            <span style={{ fontWeight: 700, fontSize: "0.95rem", color: "#e8e8ff", letterSpacing: "-0.01em" }}>
              Exam Evaluator
            </span>
          </Link>

          {/* Nav links */}
          <nav style={{ display: "flex", alignItems: "center", gap: "2px" }} className="hidden md:flex">
            {links.map(({ href, label }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  style={{
                    padding: "6px 13px",
                    borderRadius: "7px",
                    fontSize: "0.85rem",
                    fontWeight: active ? 600 : 500,
                    color: active ? "#e8e8ff" : "#8888aa",
                    background: active ? "rgba(99,102,241,0.14)" : "transparent",
                    textDecoration: "none",
                    transition: "color 0.15s, background 0.15s",
                  }}
                  onMouseEnter={(e) => {
                    if (!active) {
                      e.currentTarget.style.color = "#e8e8ff";
                      e.currentTarget.style.background = "rgba(255,255,255,0.06)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!active) {
                      e.currentTarget.style.color = "#8888aa";
                      e.currentTarget.style.background = "transparent";
                    }
                  }}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* Auth */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: "120px", justifyContent: "flex-end" }}>
            {mounted && (
              isLoggedIn ? (
                <>
                  <span style={{
                    fontSize: "0.78rem", color: "#8888aa",
                    maxWidth: "160px", overflow: "hidden",
                    textOverflow: "ellipsis", whiteSpace: "nowrap",
                  }}>
                    {userEmail}
                  </span>
                  <button
                    onClick={handleLogout}
                    style={{
                      padding: "6px 14px", borderRadius: "8px",
                      border: "1px solid rgba(255,255,255,0.12)",
                      background: "transparent", color: "#e8e8ff",
                      fontSize: "0.82rem", fontWeight: 500,
                      cursor: "pointer", fontFamily: "inherit",
                      transition: "border-color 0.15s, color 0.15s",
                      whiteSpace: "nowrap",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "rgba(239,68,68,0.5)";
                      e.currentTarget.style.color = "#f87171";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)";
                      e.currentTarget.style.color = "#e8e8ff";
                    }}
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  style={{
                    padding: "7px 16px", borderRadius: "8px",
                    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                    color: "white", fontSize: "0.82rem", fontWeight: 600,
                    textDecoration: "none",
                    boxShadow: "0 2px 12px rgba(99,102,241,0.3)",
                    transition: "opacity 0.15s",
                    whiteSpace: "nowrap",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")}
                  onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
                >
                  Sign in
                </Link>
              )
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
