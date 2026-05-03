export default function Home() {
  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "72px 24px" }}>

      {/* Hero */}
      <div style={{ textAlign: "center", marginBottom: "80px" }}>
        <div style={{
          display: "inline-block", marginBottom: "18px",
          padding: "5px 14px", borderRadius: "20px", fontSize: "0.72rem",
          fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase",
          background: "rgba(99,102,241,0.12)", color: "#818cf8",
          border: "1px solid rgba(99,102,241,0.25)",
        }}>
          Powered by OCR + SBERT AI
        </div>

        <h1 style={{
          fontSize: "clamp(2.4rem, 5vw, 3.8rem)",
          fontWeight: 800, lineHeight: 1.1,
          letterSpacing: "-0.03em", marginBottom: "20px",
        }}>
          <span className="gradient-text">AI-Powered</span>
          <span style={{ color: "var(--text-1)" }}> Exam Evaluator</span>
        </h1>

        <p style={{
          fontSize: "1.05rem", color: "var(--text-2)",
          maxWidth: "540px", margin: "0 auto 32px", lineHeight: 1.7,
        }}>
          Automatically evaluate exam papers using Optical Character Recognition
          and AI semantic similarity scoring. Fast, accurate, and fair.
        </p>

        <a href="/login" className="btn-primary" style={{ fontSize: "0.95rem", padding: "13px 28px" }}>
          Get Started
        </a>
      </div>

      {/* Feature Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "20px", marginBottom: "64px" }}
        className="feature-grid">
        {[
          {
            icon: (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
            ),
            iconBg: "rgba(129,140,248,0.12)",
            title: "Upload Answer Key",
            titleColor: "#818cf8",
            desc: "Upload your answer key PDF or image with expected answers for automatic grading.",
            href: "/answer-key",
            btnClass: "btn-primary",
            btnLabel: "Get Started",
          },
          {
            icon: (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            ),
            iconBg: "rgba(52,211,153,0.12)",
            title: "Upload Student Papers",
            titleColor: "#34d399",
            desc: "Submit student answer sheets as PDFs or images for OCR extraction and AI evaluation.",
            href: "/student-paper",
            btnClass: "btn-success",
            btnLabel: "Upload Papers",
          },
          {
            icon: (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#c084fc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="20" x2="18" y2="10" />
                <line x1="12" y1="20" x2="12" y2="4" />
                <line x1="6" y1="20" x2="6" y2="14" />
                <line x1="2" y1="20" x2="22" y2="20" />
              </svg>
            ),
            iconBg: "rgba(192,132,252,0.12)",
            title: "View Results",
            titleColor: "#c084fc",
            desc: "See detailed evaluation results, per-question scores, and download CSV reports.",
            href: "/results",
            btnClass: undefined,
            btnLabel: "View Results",
          },
        ].map(({ icon, iconBg, title, titleColor, desc, href, btnClass, btnLabel }) => (
          <div key={title} className="glass-card feature-card" style={{ padding: "32px 28px", textAlign: "center" }}>
            <div style={{
              width: "56px", height: "56px", borderRadius: "14px",
              background: iconBg, display: "flex",
              alignItems: "center", justifyContent: "center",
              margin: "0 auto 20px",
            }}>
              {icon}
            </div>
            <h2 style={{ fontSize: "1.05rem", fontWeight: 700, color: titleColor, marginBottom: "12px" }}>
              {title}
            </h2>
            <p style={{ fontSize: "0.875rem", color: "var(--text-2)", lineHeight: 1.65, marginBottom: "24px" }}>
              {desc}
            </p>
            <a
              href={href}
              className={btnClass ?? undefined}
              style={!btnClass ? {
                display: "inline-flex", alignItems: "center", justifyContent: "center",
                padding: "10px 22px", borderRadius: "10px", fontSize: "0.875rem", fontWeight: 600,
                background: "linear-gradient(135deg, #ec4899, #8b5cf6)",
                color: "white", textDecoration: "none",
                boxShadow: "0 4px 16px rgba(236,72,153,0.3)",
              } : { fontSize: "0.875rem", padding: "10px 22px" }}
            >
              {btnLabel}
            </a>
          </div>
        ))}
      </div>

      {/* How It Works */}
      <div className="glass-card" style={{ padding: "48px 40px" }}>
        <h3 style={{ fontSize: "1.3rem", fontWeight: 700, textAlign: "center", marginBottom: "40px", color: "var(--text-1)" }}>
          How It Works
        </h3>
        <ol style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "24px", listStyle: "none" }}
          className="steps-grid">
          {[
            { n: "01", title: "Upload Answer Key", desc: "Upload expected answers and marks" },
            { n: "02", title: "Upload Papers", desc: "Submit student answer sheets" },
            { n: "03", title: "AI Evaluates", desc: "OCR extracts & AI scores semantically" },
            { n: "04", title: "View Reports", desc: "Download results as CSV" },
          ].map(({ n, title, desc }) => (
            <li key={n} style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
              <div style={{
                width: "48px", height: "48px", borderRadius: "50%",
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "0.85rem", fontWeight: 800, color: "white",
                marginBottom: "14px",
                boxShadow: "0 4px 14px rgba(99,102,241,0.35)",
              }}>
                {n}
              </div>
              <p style={{ fontWeight: 600, fontSize: "0.9rem", color: "var(--text-1)", marginBottom: "6px" }}>{title}</p>
              <p style={{ fontSize: "0.8rem", color: "var(--text-2)", lineHeight: 1.5 }}>{desc}</p>
            </li>
          ))}
        </ol>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .feature-grid { grid-template-columns: 1fr !important; }
          .steps-grid   { grid-template-columns: repeat(2,1fr) !important; }
        }
      `}</style>
    </div>
  );
}
