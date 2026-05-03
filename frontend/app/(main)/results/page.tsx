"use client";

import { useState } from "react";
import { parseError } from "@/lib/api";

type MsgType = "success" | "error" | "info" | "";

interface StudentResult {
  student_paper_id: string;
  student_name: string;
  total_score: number;
  max_score: number;
  percentage: number;
  status: string;
  created_at: string;
}

const alertColors: Record<string, React.CSSProperties> = {
  success: { background: "rgba(16,185,129,0.1)",  border: "1px solid rgba(16,185,129,0.28)", color: "#6ee7b7" },
  error:   { background: "rgba(239,68,68,0.1)",   border: "1px solid rgba(239,68,68,0.28)",  color: "#fca5a5" },
  info:    { background: "rgba(99,102,241,0.1)",   border: "1px solid rgba(99,102,241,0.28)", color: "#a5b4fc" },
};

export default function ResultsPage() {
  const [answerKeyId, setAnswerKeyId] = useState("");
  const [results, setResults]         = useState<StudentResult[]>([]);
  const [loading, setLoading]         = useState(false);
  const [message, setMessage]         = useState("");
  const [msgType, setMsgType]         = useState<MsgType>("");
  const [exporting, setExporting]     = useState(false);

  const notify = (text: string, type: MsgType) => { setMessage(text); setMsgType(type); };

  const fetchResults = async () => {
    if (!answerKeyId.trim()) { notify("Please enter an Answer Key ID", "error"); return; }
    setLoading(true); notify("", "");
    try {
      const res = await fetch(`/api/exam/${answerKeyId}/results`);
      if (!res.ok) throw new Error(await parseError(res, "Failed to fetch results"));
      const data = await res.json();
      setResults(data);
      notify(data.length > 0 ? `Found ${data.length} evaluated student(s)` : "No evaluated students yet for this exam",
             data.length > 0 ? "success" : "info");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Unknown error", "error");
      setResults([]);
    } finally { setLoading(false); }
  };

  const handleExport = async () => {
    if (!answerKeyId.trim()) { notify("Please enter an Answer Key ID", "error"); return; }
    setExporting(true);
    try {
      const res = await fetch(`/api/exam/${answerKeyId}/export`);
      if (!res.ok) throw new Error(await parseError(res, "Export failed"));
      const blob = await res.blob();
      const url  = window.URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href = url; a.download = `results_${answerKeyId.substring(0, 8)}.csv`;
      document.body.appendChild(a); a.click();
      window.URL.revokeObjectURL(url); document.body.removeChild(a);
      notify("CSV exported successfully", "success");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Export failed", "error");
    } finally { setExporting(false); }
  };

  const avgPct = results.length > 0
    ? (results.reduce((s, r) => s + r.total_score, 0) / results.reduce((s, r) => s + r.max_score, 0)) * 100
    : 0;

  const stats: Array<{ label: string; value: string | number; color: string; icon: React.ReactNode }> = [
    {
      label: "Students", value: results.length, color: "#818cf8",
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
    },
    {
      label: "Average", value: `${avgPct.toFixed(1)}%`, color: "#6ee7b7",
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6ee7b7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>,
    },
    {
      label: "Highest", value: `${Math.max(...results.map(r => r.percentage)).toFixed(1)}%`, color: "#34d399",
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>,
    },
    {
      label: "Lowest", value: `${Math.min(...results.map(r => r.percentage)).toFixed(1)}%`, color: "#f87171",
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/></svg>,
    },
  ];

  return (
    <div style={{ maxWidth: "1140px", margin: "0 auto", padding: "52px 24px" }}>

      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "44px" }}>
        <div style={{
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          width: "60px", height: "60px", borderRadius: "16px", marginBottom: "16px",
          background: "linear-gradient(135deg, #f59e0b, #ec4899)",
          boxShadow: "0 6px 22px rgba(245,158,11,0.28)",
        }}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="20" x2="18" y2="10" />
            <line x1="12" y1="20" x2="12" y2="4" />
            <line x1="6" y1="20" x2="6" y2="14" />
            <line x1="2" y1="20" x2="22" y2="20" />
          </svg>
        </div>
        <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "var(--text-1)", letterSpacing: "-0.02em", marginBottom: "10px" }}>
          Exam Results
        </h1>
        <p style={{ color: "var(--text-2)", fontSize: "0.9rem" }}>
          View and download evaluation results for a specific exam
        </p>
      </div>

      {/* Search */}
      <div className="glass-card" style={{ padding: "28px 28px", marginBottom: "24px" }}>
        <label className="form-label">Answer Key ID</label>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <input
            className="form-input"
            type="text"
            placeholder="Paste the Answer Key ID here"
            value={answerKeyId}
            onChange={e => setAnswerKeyId(e.target.value)}
            onKeyDown={e => e.key === "Enter" && fetchResults()}
            style={{ flex: 1, minWidth: "200px", fontFamily: "monospace" }}
          />
          <button onClick={fetchResults} disabled={loading} className="btn-primary" style={{ whiteSpace: "nowrap" }}>
            {loading ? <><span className="spinner" />Searching…</> : "Search"}
          </button>
          {results.length > 0 && (
            <button onClick={handleExport} disabled={exporting} className="btn-success" style={{ whiteSpace: "nowrap" }}>
              {exporting ? <><span className="spinner" />Exporting…</> : "Export CSV"}
            </button>
          )}
        </div>
        {message && msgType && (
          <div style={{ ...alertColors[msgType], marginTop: "16px", padding: "12px 14px", borderRadius: "10px", fontSize: "0.875rem", lineHeight: 1.5, animation: "slideIn 0.25s ease" }}>
            {message}
          </div>
        )}
      </div>

      {/* Stats */}
      {results.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "16px", marginBottom: "24px" }} className="stats-grid">
          {stats.map(({ label, value, color, icon }) => (
            <div key={label} className="glass-card" style={{ padding: "20px", textAlign: "center", transition: "transform 0.2s" }}
              onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-2px)")}
              onMouseLeave={e => (e.currentTarget.style.transform = "translateY(0)")}
            >
              <div style={{ display: "flex", justifyContent: "center", marginBottom: "10px" }}>{icon}</div>
              <p style={{ fontSize: "0.68rem", color: "var(--text-2)", textTransform: "uppercase", letterSpacing: "0.07em", fontWeight: 600, marginBottom: "4px" }}>{label}</p>
              <p style={{ fontSize: "1.7rem", fontWeight: 800, color }}>{value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Table */}
      {results.length > 0 && (
        <div className="glass-card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "rgba(99,102,241,0.08)", borderBottom: "1px solid rgba(99,102,241,0.2)" }}>
                  {["Student Name", "Score", "Percentage", "Status", "Date"].map(h => (
                    <th key={h} style={{ padding: "14px 18px", textAlign: "left", fontSize: "0.68rem", fontWeight: 700, color: "var(--text-2)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {results.map((r, i) => {
                  const pct    = r.percentage;
                  const pctClr = pct >= 70 ? "#34d399" : pct >= 50 ? "#fbbf24" : "#f87171";
                  const pctBg  = pct >= 70 ? "rgba(52,211,153,0.12)" : pct >= 50 ? "rgba(251,191,36,0.12)" : "rgba(248,113,113,0.12)";
                  const pctBdr = pct >= 70 ? "rgba(52,211,153,0.3)"  : pct >= 50 ? "rgba(251,191,36,0.3)"  : "rgba(248,113,113,0.3)";
                  return (
                    <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)", transition: "background 0.15s" }}
                      onMouseEnter={e => (e.currentTarget.style.background = "rgba(99,102,241,0.06)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                    >
                      <td style={{ padding: "14px 18px", color: "var(--text-1)", fontWeight: 500, fontSize: "0.9rem" }}>{r.student_name}</td>
                      <td style={{ padding: "14px 18px" }}>
                        <span style={{ background: "rgba(99,102,241,0.1)", padding: "3px 10px", borderRadius: "5px", fontFamily: "monospace", fontWeight: 600, color: "#c4b5fd", fontSize: "0.85rem" }}>
                          {r.total_score.toFixed(2)} / {r.max_score}
                        </span>
                      </td>
                      <td style={{ padding: "14px 18px" }}>
                        <span style={{ display: "inline-block", padding: "5px 12px", borderRadius: "8px", fontSize: "0.82rem", fontWeight: 700, color: pctClr, background: pctBg, border: `1px solid ${pctBdr}` }}>
                          {pct.toFixed(1)}%
                        </span>
                      </td>
                      <td style={{ padding: "14px 18px" }}>
                        <span style={{ display: "inline-block", padding: "5px 12px", borderRadius: "8px", fontSize: "0.78rem", fontWeight: 600, color: "#a5b4fc", background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.25)", textTransform: "capitalize" }}>
                          {r.status}
                        </span>
                      </td>
                      <td style={{ padding: "14px 18px", color: "var(--text-3)", fontSize: "0.82rem" }}>
                        {new Date(r.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty states */}
      {!loading && results.length === 0 && (
        <div className="glass-card" style={{ padding: "56px 32px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "14px" }}>
          <div style={{ opacity: 0.18 }}>
            <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
          <p style={{ color: "var(--text-1)", fontSize: "1rem", fontWeight: 600 }}>
            {answerKeyId ? "No results found" : "Ready to view results?"}
          </p>
          <p style={{ color: "var(--text-3)", fontSize: "0.875rem" }}>
            {answerKeyId ? "Upload and evaluate student papers first." : "Enter an Answer Key ID above to search."}
          </p>
        </div>
      )}

      <style>{`
        @media (max-width: 900px)  { .stats-grid { grid-template-columns: repeat(2,1fr) !important; } }
        @media (max-width: 540px)  { .stats-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  );
}
