"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { parseError } from "@/lib/api";

type MsgType = "success" | "error" | "";

interface Score {
  question_number: number;
  score: number;
  max_marks: number;
  expected_answer: string;
  student_answer: string;
}

interface EvalResult {
  student_name: string;
  total_score: number;
  max_score: number;
  percentage: number;
  scores: Score[];
}

const alertStyle = (type: MsgType): React.CSSProperties => type ? {
  padding: "12px 14px", borderRadius: "10px", fontSize: "0.875rem",
  lineHeight: 1.5, animation: "slideIn 0.25s ease",
  background: type === "success" ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)",
  border: `1px solid ${type === "success" ? "rgba(16,185,129,0.28)" : "rgba(239,68,68,0.28)"}`,
  color: type === "success" ? "#6ee7b7" : "#fca5a5",
} : {};

export default function StudentPaperPage() {
  const router = useRouter();
  useEffect(() => {
    if (!localStorage.getItem("token")) router.replace("/login");
  }, [router]);

  const [answerKeyId, setAnswerKeyId] = useState("");
  const [studentName, setStudentName] = useState("");
  const [file, setFile]               = useState<File | null>(null);
  const [loading, setLoading]         = useState(false);
  const [message, setMessage]         = useState("");
  const [msgType, setMsgType]         = useState<MsgType>("");
  const [paperId, setPaperId]         = useState("");
  const [evaluating, setEvaluating]   = useState(false);
  const [evalResult, setEvalResult]   = useState<EvalResult | null>(null);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerKeyId.trim() || !studentName.trim() || !file) {
      setMessage("Please fill in all fields and select a file"); setMsgType("error"); return;
    }
    setLoading(true); setMessage(""); setMsgType("");
    try {
      const fd = new FormData();
      fd.append("answer_key_id", answerKeyId);
      fd.append("student_name", studentName);
      fd.append("file", file);
      const res = await fetch("/api/exam/upload", { method: "POST", body: fd });
      if (!res.ok) throw new Error(await parseError(res, "Upload failed"));
      const data = await res.json();
      setPaperId(data.student_paper_id);
      setMessage(data.message); setMsgType("success");
      setFile(null);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Unknown error"); setMsgType("error");
    } finally { setLoading(false); }
  };

  const handleEvaluate = async () => {
    if (!paperId) { setMessage("Please upload a paper first"); setMsgType("error"); return; }
    setEvaluating(true); setMessage(""); setMsgType("");
    try {
      const res = await fetch(`/api/exam/${paperId}/evaluate`, { method: "POST" });
      if (!res.ok) throw new Error(await parseError(res, "Evaluation failed"));
      const data = await res.json();
      setEvalResult(data); setMessage("Evaluation complete"); setMsgType("success");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Unknown error"); setMsgType("error");
    } finally { setEvaluating(false); }
  };

  const pctBar = (pct: number) =>
    pct >= 70 ? "linear-gradient(90deg,#34d399,#10b981)"
    : pct >= 50 ? "linear-gradient(90deg,#fbbf24,#f59e0b)"
    : "linear-gradient(90deg,#f87171,#ef4444)";

  return (
    <div style={{ maxWidth: "1140px", margin: "0 auto", padding: "52px 24px" }}>

      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "44px" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "var(--text-1)", letterSpacing: "-0.02em", marginBottom: "10px" }}>
          Student Paper Evaluation
        </h1>
        <p style={{ color: "var(--text-2)", fontSize: "0.9rem", lineHeight: 1.6 }}>
          Upload a student answer sheet and evaluate it against the answer key
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }} className="sp-grid">

        {/* ── Upload ── */}
        <div className="glass-card" style={{ padding: "30px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "26px", paddingBottom: "20px", borderBottom: "1px solid var(--border)" }}>
            <div style={{
              width: "46px", height: "46px", borderRadius: "12px", flexShrink: 0,
              background: "linear-gradient(135deg, var(--green), var(--green-2))",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 4px 16px rgba(16,185,129,0.28)",
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </div>
            <div>
              <h2 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--text-1)", marginBottom: "2px" }}>Upload Student Paper</h2>
              <p style={{ fontSize: "0.78rem", color: "var(--text-2)" }}>PDF or image file</p>
            </div>
          </div>

          <form onSubmit={handleUpload} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div>
              <label className="form-label">Answer Key ID</label>
              <input className="form-input" type="text" placeholder="Paste the Answer Key ID"
                value={answerKeyId} onChange={e => setAnswerKeyId(e.target.value)} required
                style={{ fontFamily: "monospace" }} />
            </div>
            <div>
              <label className="form-label">Student Name</label>
              <input className="form-input" type="text" placeholder="e.g., John Doe"
                value={studentName} onChange={e => setStudentName(e.target.value)} required />
            </div>
            <div>
              <label className="form-label">Answer Sheet</label>
              <input className="form-input" type="file" accept=".pdf,.jpg,.jpeg,.png,.bmp,.tiff"
                onChange={e => setFile(e.target.files?.[0] || null)} required />
              <p style={{ marginTop: "8px", fontSize: "0.78rem", color: "var(--text-3)" }}>
                Supported: PDF, JPG, PNG, BMP, TIFF
              </p>
              {file && (
                <div style={{
                  marginTop: "10px", padding: "9px 13px", borderRadius: "9px",
                  background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.25)",
                  fontSize: "0.83rem", color: "#6ee7b7", fontWeight: 500,
                  display: "flex", alignItems: "center", gap: "8px",
                }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#6ee7b7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  {file.name}
                </div>
              )}
            </div>
            {message && <div style={alertStyle(msgType)}>{message}{paperId && (
              <div style={{ marginTop: "8px", fontFamily: "monospace", fontSize: "0.75rem", color: "#e0e0ff", wordBreak: "break-all", opacity: 0.7 }}>
                Paper ID: {paperId}
              </div>
            )}</div>}
            <button type="submit" disabled={loading} className="btn-success" style={{ width: "100%" }}>
              {loading ? <><span className="spinner" />Uploading…</> : "Upload Paper"}
            </button>
          </form>
        </div>

        {/* ── Evaluation ── */}
        <div className="glass-card" style={{ padding: "30px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "26px", paddingBottom: "20px", borderBottom: "1px solid var(--border)" }}>
            <div style={{
              width: "46px", height: "46px", borderRadius: "12px", flexShrink: 0,
              background: "linear-gradient(135deg, var(--accent), var(--accent-2))",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 4px 16px rgba(99,102,241,0.28)",
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
              </svg>
            </div>
            <div>
              <h2 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--text-1)", marginBottom: "2px" }}>Evaluation</h2>
              <p style={{ fontSize: "0.78rem", color: "var(--text-2)" }}>AI-powered semantic scoring</p>
            </div>
          </div>

          {paperId ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              {/* Paper ready badge */}
              <div style={{
                padding: "14px 16px", borderRadius: "10px",
                background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.22)",
                display: "flex", alignItems: "flex-start", gap: "10px",
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: "2px" }}>
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <div>
                  <p style={{ fontSize: "0.7rem", color: "var(--text-2)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "4px" }}>Paper Ready</p>
                  <p style={{ fontFamily: "monospace", fontSize: "0.78rem", color: "#c4b5fd", wordBreak: "break-all", lineHeight: 1.5 }}>{paperId}</p>
                </div>
              </div>

              <button onClick={handleEvaluate} disabled={evaluating} className="btn-primary" style={{ width: "100%" }}>
                {evaluating ? <><span className="spinner" />Evaluating…</> : "Evaluate Paper"}
              </button>

              {/* Result */}
              {evalResult && (
                <div style={{ borderRadius: "14px", overflow: "hidden", border: "1px solid rgba(16,185,129,0.25)", animation: "slideIn 0.35s ease" }}>
                  <div style={{ padding: "18px 22px", background: "rgba(16,185,129,0.08)", borderBottom: "1px solid rgba(16,185,129,0.18)" }}>
                    <p style={{ fontSize: "0.68rem", color: "#6ee7b7", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "4px" }}>
                      Evaluation Complete
                    </p>
                    <p style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--text-1)" }}>{evalResult.student_name}</p>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", padding: "20px 22px" }}>
                    {[
                      { label: "Total Score", value: evalResult.total_score, sub: `of ${evalResult.max_score}`, color: "#34d399" },
                      { label: "Percentage", value: `${evalResult.percentage}%`, sub: null, color: "#a78bfa" },
                    ].map(({ label, value, sub, color }) => (
                      <div key={label} style={{ padding: "14px", background: "rgba(0,0,0,0.18)", borderRadius: "10px", textAlign: "center", border: "1px solid var(--border)" }}>
                        <p style={{ fontSize: "0.68rem", color: "var(--text-2)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "6px" }}>{label}</p>
                        <p style={{ fontSize: "1.7rem", fontWeight: 800, color, marginBottom: sub ? "2px" : "0" }}>{value}</p>
                        {sub && <p style={{ fontSize: "0.75rem", color: "var(--text-2)" }}>{sub}</p>}
                        {label === "Percentage" && (
                          <div style={{ marginTop: "8px", height: "3px", background: "rgba(255,255,255,0.08)", borderRadius: "2px", overflow: "hidden" }}>
                            <div style={{ height: "100%", width: `${evalResult.percentage}%`, background: pctBar(evalResult.percentage), transition: "width 0.6s ease" }} />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div style={{ padding: "20px 22px", borderTop: "1px solid rgba(16,185,129,0.18)" }}>
                    <p style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--text-2)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "14px" }}>Question Breakdown</p>
                    <div style={{ maxHeight: "340px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "10px" }}>
                      {evalResult.scores.map((s, i) => (
                        <div key={i} style={{ padding: "12px 14px", borderRadius: "9px", background: "rgba(0,0,0,0.2)", border: "1px solid var(--border)" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                            <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "#c4b5fd", background: "rgba(99,102,241,0.15)", padding: "3px 9px", borderRadius: "5px" }}>Q{s.question_number}</span>
                            <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#34d399" }}>{s.score}/{s.max_marks}</span>
                          </div>
                          <p style={{ fontSize: "0.73rem", color: "var(--text-2)", marginBottom: "4px", lineHeight: 1.4 }}>
                            <strong style={{ color: "#c4b5fd" }}>Expected: </strong>
                            {s.expected_answer.substring(0, 70)}{s.expected_answer.length > 70 ? "…" : ""}
                          </p>
                          <p style={{ fontSize: "0.73rem", color: "var(--text-2)", lineHeight: 1.4 }}>
                            <strong style={{ color: "#6ee7b7" }}>Student: </strong>
                            {s.student_answer.substring(0, 70)}{s.student_answer.length > 70 ? "…" : ""}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={{
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              minHeight: "300px", gap: "14px", border: "2px dashed var(--border)",
              borderRadius: "12px", padding: "40px 24px", textAlign: "center",
            }}>
              <div style={{ opacity: 0.2 }}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
              </div>
              <p style={{ color: "var(--text-3)", fontSize: "0.875rem", fontWeight: 500 }}>No paper uploaded yet</p>
              <p style={{ color: "var(--text-3)", fontSize: "0.8rem" }}>Upload a student paper on the left to begin</p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) { .sp-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  );
}
