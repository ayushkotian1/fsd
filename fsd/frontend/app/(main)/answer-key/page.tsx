"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { parseError } from "@/lib/api";

type MsgType = "success" | "error" | "";

export default function AnswerKeyPage() {
  const router = useRouter();
  useEffect(() => {
    if (!localStorage.getItem("token")) router.replace("/login");
  }, [router]);

  const [examName, setExamName]     = useState("");
  const [file, setFile]             = useState<File | null>(null);
  const [loading, setLoading]       = useState(false);
  const [message, setMessage]       = useState("");
  const [msgType, setMsgType]       = useState<MsgType>("");
  const [answerKeyId, setAnswerKeyId] = useState("");
  const [copied, setCopied]         = useState(false);

  const notify = (text: string, type: MsgType) => { setMessage(text); setMsgType(type); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examName.trim() || !file) {
      notify("Please fill in all fields and select a file", "error");
      return;
    }
    setLoading(true);
    notify("", "");
    setAnswerKeyId("");
    try {
      const fd = new FormData();
      fd.append("exam_name", examName);
      fd.append("file", file);
      const res = await fetch("/api/answer-key/upload", { method: "POST", body: fd });
      if (!res.ok) throw new Error(await parseError(res, "Upload failed"));
      const data = await res.json();
      setAnswerKeyId(data.answer_key_id);
      notify(data.message, "success");
      setExamName("");
      setFile(null);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Unknown error", "error");
    } finally { setLoading(false); }
  };

  const handleCopy = async () => {
    if (!answerKeyId) return;
    await navigator.clipboard.writeText(answerKeyId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const alertStyle: React.CSSProperties = msgType ? {
    padding: "12px 14px", borderRadius: "10px", fontSize: "0.875rem",
    lineHeight: 1.5, animation: "slideIn 0.25s ease",
    background: msgType === "success" ? "rgba(16,185,129,0.1)"  : "rgba(239,68,68,0.1)",
    border:     `1px solid ${msgType === "success" ? "rgba(16,185,129,0.28)" : "rgba(239,68,68,0.28)"}`,
    color:      msgType === "success" ? "#6ee7b7" : "#fca5a5",
  } : {};

  return (
    <div style={{ minHeight: "90vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "48px 16px" }}>
      <div style={{ width: "100%", maxWidth: "500px" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "36px" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            width: "64px", height: "64px", borderRadius: "18px", marginBottom: "18px",
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            boxShadow: "0 8px 28px rgba(99,102,241,0.35)",
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </div>
          <h1 style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--text-1)", marginBottom: "8px", letterSpacing: "-0.02em" }}>
            Upload Answer Key
          </h1>
          <p style={{ color: "var(--text-2)", fontSize: "0.9rem", lineHeight: 1.6 }}>
            Upload your answer key PDF or image to create an exam
          </p>
        </div>

        {/* Card */}
        <div className="glass-card" style={{ padding: "36px 32px", marginBottom: "20px" }}>
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "22px" }}>

            <div>
              <label className="form-label">Exam Name</label>
              <input className="form-input" type="text"
                placeholder="e.g., Math Midterm, Chemistry Final"
                value={examName} onChange={e => setExamName(e.target.value)} required />
            </div>

            <div>
              <label className="form-label">Answer Key File</label>
              <input className="form-input" type="file"
                accept=".pdf,.jpg,.jpeg,.png,.bmp,.tiff"
                onChange={e => setFile(e.target.files?.[0] || null)} required />
              <p style={{ marginTop: "8px", fontSize: "0.78rem", color: "var(--text-3)", fontWeight: 500 }}>
                Supported: PDF, JPG, PNG, BMP, TIFF — Max 50 MB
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

            {message && <div style={alertStyle}>{message}</div>}

            <button type="submit" disabled={loading} className="btn-primary" style={{ width: "100%" }}>
              {loading ? <><span className="spinner" />Processing…</> : "Upload Answer Key"}
            </button>
          </form>
        </div>

        {/* Answer Key ID */}
        {answerKeyId && (
          <div style={{
            borderRadius: "14px", padding: "24px 26px",
            background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.25)",
            animation: "slideIn 0.3s ease",
          }}>
            <p style={{ fontSize: "0.72rem", fontWeight: 700, color: "#818cf8", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "4px" }}>
              Your Answer Key ID
            </p>
            <p style={{ fontSize: "0.82rem", color: "var(--text-2)", marginBottom: "14px", lineHeight: 1.5 }}>
              Save this ID — you will need it to upload student papers.
            </p>
            <div style={{
              display: "flex", alignItems: "center", gap: "10px",
              background: "rgba(0,0,0,0.25)", borderRadius: "10px", padding: "12px 14px",
            }}>
              <code style={{ flex: 1, color: "#c4b5fd", fontSize: "0.83rem", fontFamily: "monospace", wordBreak: "break-all", lineHeight: 1.6 }}>
                {answerKeyId}
              </code>
              <button type="button" onClick={handleCopy} style={{
                flexShrink: 0, padding: "6px 14px", borderRadius: "7px", border: "none",
                cursor: "pointer", fontWeight: 600, fontSize: "0.78rem",
                fontFamily: "inherit", transition: "all 0.2s",
                background: copied ? "rgba(16,185,129,0.25)" : "rgba(99,102,241,0.35)",
                color: copied ? "#6ee7b7" : "#a5b4fc",
              }}>
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
          </div>
        )}

        {!answerKeyId && (
          <p style={{ textAlign: "center", fontSize: "0.78rem", color: "var(--text-3)", lineHeight: 1.6 }}>
            After upload you will receive an Answer Key ID to use for student evaluations.
          </p>
        )}
      </div>
    </div>
  );
}
