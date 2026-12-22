import { Link } from "react-router-dom";
import { BookOpen, Layers, ShieldCheck, Compass, ArrowRight } from "lucide-react";
import { Button, Badge } from "../../components/ui";
import styles from "../../styles/about/about.module.css";

const PILLARS = [
  {
    icon: BookOpen,
    title: "Curated Course Discovery",
    description:
      "Search and filter courses by category, difficulty level, price, and community rating so learners spend time building skills instead of hunting for resources.",
  },
  {
    icon: Compass,
    title: "Structured Learning Roadmaps",
    description:
      "Clear developer roadmaps outline prerequisites, target audience, and estimated timelines across modern software engineering domains.",
  },
  {
    icon: Layers,
    title: "Live Progress Workspace",
    description:
      "Track active enrollments, update completion milestones, bookmark courses for later, and review completed history from one responsive dashboard.",
  },
  {
    icon: ShieldCheck,
    title: "Production-Focused Engineering",
    description:
      "Built with HttpOnly JWT authentication, Google OAuth, rate limiting, Helmet security headers, and server-verified Razorpay checkout with stored PDF receipts.",
  },
];

const TECH = [
  "React 18",
  "Vite 5",
  "Redux Toolkit",
  "Recharts",
  "Framer Motion",
  "Node.js",
  "Express 5",
  "MongoDB",
  "Mongoose 8",
  "Razorpay",
  "Vercel",
  "Render",
];

export default function About() {
  return (
    <div>
      <section className={styles.heroCard}>
        <Badge variant="primary" style={{ marginBottom: "1rem" }}>
          About E-Tech
        </Badge>
        <h1 className={styles.heroTitle}>
          A cleaner way to organize self-paced developer learning.
        </h1>
        <p className={styles.heroDesc}>
          E-Tech brings course discovery, enrollment tracking, career roadmaps,
          community reviews, and payment receipts into a single cohesive web
          application designed for desktop, tablet, and mobile learners.
        </p>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "1.5rem" }}>
          <Link to="/app/courses">
            <Button variant="primary">
              Explore Courses <ArrowRight size={16} />
            </Button>
          </Link>
          <Link to="/app/roadmap">
            <Button
              variant="secondary"
              style={{
                background: "rgba(255,255,255,0.08)",
                borderColor: "rgba(148,163,184,0.3)",
                color: "#f8fafc",
              }}
            >
              View Roadmaps
            </Button>
          </Link>
        </div>
      </section>

      <div className={styles.grid}>
        {PILLARS.map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.title} className={styles.card}>
              <span className={styles.cardIcon}>
                <Icon size={20} />
              </span>
              <h2 className={styles.cardTitle}>{item.title}</h2>
              <p className={styles.cardDesc}>{item.description}</p>
            </article>
          );
        })}
      </div>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Technology Stack</h2>
        <p className={styles.cardDesc}>
          Hosted with the frontend on Vercel and the REST API on Render, backed by MongoDB.
        </p>
        <div className={styles.techRow} style={{ marginTop: "0.35rem" }}>
          {TECH.map((name) => (
            <Badge key={name} variant="neutral">
              {name}
            </Badge>
          ))}
        </div>
      </section>
    </div>
  );
}
