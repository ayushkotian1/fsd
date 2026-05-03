import Navigation from "../components/Navigation";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navigation />
      <main className="flex-1">{children}</main>
      <footer style={{
        borderTop: "1px solid rgba(255,255,255,0.06)",
        background: "rgba(12,12,24,0.6)",
        padding: "20px 24px",
        textAlign: "center",
      }}>
        <p style={{ fontSize: "0.8rem", color: "var(--text-3)" }}>
          &copy; 2026 Exam Evaluator. All rights reserved.
        </p>
      </footer>
    </>
  );
}
