import { Link } from "react-router-dom";
import { Compass, ArrowLeft, Home } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { Button } from "../components/ui";

export default function NotFound() {
  const { isAuth } = useAuth();

  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem",
        background: "var(--bg-canvas)",
      }}
    >
      <div
        style={{
          maxWidth: 460,
          width: "100%",
          textAlign: "center",
          background: "var(--bg-surface)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-xl)",
          padding: "2.5rem 2rem",
          boxShadow: "var(--shadow-md)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "0.9rem",
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 16,
            background: "var(--primary-soft)",
            color: "var(--primary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Compass size={26} />
        </div>
        <span
          className="mono"
          style={{
            fontSize: "0.78rem",
            fontWeight: 700,
            color: "var(--primary)",
            letterSpacing: "0.08em",
          }}
        >
          ERROR 404
        </span>
        <h1 style={{ fontSize: "1.75rem" }}>Page not found</h1>
        <p style={{ fontSize: "0.92rem", color: "var(--text-muted)", lineHeight: 1.6 }}>
          The page you are looking for might have been moved, renamed, or doesn&apos;t exist.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "0.5rem" }}>
          <Link to={isAuth ? "/app" : "/"}>
            <Button variant="primary">
              <Home size={16} /> {isAuth ? "Back to Dashboard" : "Back to Home"}
            </Button>
          </Link>
          <Link to={isAuth ? "/app/courses" : "/courses"}>
            <Button variant="secondary">
              <ArrowLeft size={16} /> Browse Courses
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
