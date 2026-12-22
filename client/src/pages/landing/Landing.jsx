import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Compass,
  BarChart3,
  ShieldCheck,
  Bookmark,
  Receipt,
  CheckCircle2,
  ChevronDown,
  Code2,
  Sparkles,
} from "lucide-react";
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import { Button } from "../../components/ui";
import styles from "../../styles/landing/landing.module.css";

const FEATURES = [
  {
    icon: BookOpen,
    title: "Curated Course Catalog",
    description:
      "Search, filter by category, difficulty, or price, and explore structured overviews with prerequisites and takeaways before enrolling.",
  },
  {
    icon: BarChart3,
    accent: true,
    title: "Progress Analytics Dashboard",
    description:
      "Monitor active enrollments, completion rates, and category breakdowns in a real-time workspace powered by your actual learning data.",
  },
  {
    icon: Compass,
    title: "Guided Developer Roadmaps",
    description:
      "Follow role-based learning paths across frontend, backend, cloud, DevOps, and AI with estimated effort and target audience details.",
  },
  {
    icon: Bookmark,
    accent: true,
    title: "Bookmarks & Course Reviews",
    description:
      "Save courses for later, leave ratings and feedback after learning, and inspect community perspectives before committing your time.",
  },
  {
    icon: Receipt,
    title: "Secure Checkout & Receipts",
    description:
      "Server-verified Razorpay checkout for paid courses with instant enrollment confirmation and downloadable PDF payment receipts.",
  },
  {
    icon: ShieldCheck,
    accent: true,
    title: "Modern Auth & Security",
    description:
      "HttpOnly JWT sessions, Google Sign-In support, bcrypt password hashing, server-side authorization checks, and rate-limited APIs.",
  },
];

const WORKFLOW = [
  {
    step: "01",
    title: "Discover what fits your goal",
    description:
      "Browse courses and developer roadmaps without guesswork. Filter by skill level, category, or free vs. paid access.",
  },
  {
    step: "02",
    title: "Enroll in one click",
    description:
      "Join free courses immediately or check out securely via Razorpay with server-verified pricing and an automatic PDF receipt.",
  },
  {
    step: "03",
    title: "Track progress to completion",
    description:
      "Update milestones inside My Learning, visualize your momentum on the dashboard, and build a verified record of completed courses.",
  },
];

const STACK = [
  { name: "React 18 + Vite", role: "Frontend UI" },
  { name: "Redux Toolkit", role: "State Management" },
  { name: "Recharts + Motion", role: "Analytics & UX" },
  { name: "Node.js + Express 5", role: "REST API" },
  { name: "MongoDB + Mongoose", role: "Persistence" },
  { name: "JWT + Google OAuth", role: "Authentication" },
  { name: "Razorpay", role: "Payments & Receipts" },
  { name: "Helmet + Rate Limit", role: "API Security" },
];

const FAQS = [
  {
    q: "Can I browse courses before creating an account?",
    a: "Yes. You can browse the public course catalog and developer roadmaps right away. Sign in when you're ready to bookmark courses, enroll, track progress, or submit reviews.",
  },
  {
    q: "How are paid course enrollments verified?",
    a: "Order amounts are calculated authoritatively from the database on the server. After Razorpay checkout completes, the backend verifies the HMAC-SHA256 signature and order metadata before granting enrollment and issuing a receipt.",
  },
  {
    q: "Can I download receipts for past payments?",
    a: "Yes. Every verified paid enrollment generates a stored receipt that you can inspect and re-download as a PDF anytime from Account → Payment Receipts.",
  },
  {
    q: "Does the interface support dark mode and mobile devices?",
    a: "Yes. The entire application is built mobile-first with a responsive sidebar drawer, touch-friendly controls, and persistent light/dark theme switching.",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 },
};

export default function Landing() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className={styles.page}>
      <Navbar variant="dark" />

      <main>
        {/* Hero */}
        <section className={styles.hero}>
          <div className={styles.heroGridBg} aria-hidden="true" />
          <div className={styles.heroInner}>
            <motion.div
              className={styles.heroCopy}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className={styles.eyebrow}>
                <Sparkles size={13} /> Full-Stack E-Learning Workspace
              </span>

              <h1 className={styles.heroTitle}>
                Learn faster with{" "}
                <span className={styles.heroAccent}>structured clarity</span>.
              </h1>

              <p className={styles.heroDesc}>
                Discover curated developer courses, follow role-based roadmaps,
                manage enrollments, and track your real learning progress — all
                inside one calm, focused workspace.
              </p>

              <div className={styles.heroCtas}>
                <Link to="/signup">
                  <Button variant="primary" size="lg">
                    Start Learning Free <ArrowRight size={18} />
                  </Button>
                </Link>
                <Link to="/courses">
                  <Button
                    variant="secondary"
                    size="lg"
                    style={{
                      background: "rgba(255,255,255,0.08)",
                      borderColor: "rgba(148,163,184,0.3)",
                      color: "#f8fafc",
                    }}
                  >
                    Explore Courses
                  </Button>
                </Link>
              </div>

              <div className={styles.heroHighlights}>
                <span className={styles.heroHighlight}>
                  <CheckCircle2 size={14} color="#2dd4bf" /> Free & paid courses
                </span>
                <span className={styles.heroHighlight}>
                  <CheckCircle2 size={14} color="#2dd4bf" /> Progress tracking
                </span>
                <span className={styles.heroHighlight}>
                  <CheckCircle2 size={14} color="#2dd4bf" /> PDF receipts
                </span>
              </div>
            </motion.div>

            {/* Interface Preview (illustrative workspace layout) */}
            <motion.div
              className={styles.previewWrap}
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              aria-label="Illustration of the E-Tech learning dashboard interface"
            >
              <div className={styles.previewFrame}>
                <div className={styles.previewTopbar}>
                  <div className={styles.previewDots} aria-hidden="true">
                    <span className={styles.dot} />
                    <span className={styles.dot} />
                    <span className={styles.dot} />
                  </div>
                  <span className={styles.previewPath}>etech.app / dashboard</span>
                </div>
                <div className={styles.previewBody}>
                  <div className={styles.previewHeader}>
                    <span className={styles.previewHeading}>Learning Workspace</span>
                    <span className={styles.previewTag}>Live Sync</span>
                  </div>

                  <div className={styles.previewStats}>
                    <div className={styles.previewStat}>
                      <span className={styles.previewStatLabel}>Views</span>
                      <span className={styles.previewStatVal}>KPIs</span>
                    </div>
                    <div className={styles.previewStat}>
                      <span className={styles.previewStatLabel}>Paths</span>
                      <span className={styles.previewStatVal}>Roadmaps</span>
                    </div>
                    <div className={styles.previewStat}>
                      <span className={styles.previewStatLabel}>Records</span>
                      <span className={styles.previewStatVal}>Receipts</span>
                    </div>
                  </div>

                  <div className={styles.previewTracks}>
                    {[
                      { label: "Course Discovery & Filters", pct: "Search + Sort", width: "100%" },
                      { label: "Milestone Progress Tracking", pct: "0% → 100%", width: "72%" },
                      { label: "Saved Bookmarks & Reviews", pct: "Ratings", width: "86%" },
                    ].map((item) => (
                      <div key={item.label} className={styles.previewTrack}>
                        <div className={styles.previewTrackTop}>
                          <span>{item.label}</span>
                          <span className={styles.previewTrackPct}>{item.pct}</span>
                        </div>
                        <div className={styles.previewBar}>
                          <div className={styles.previewBarFill} style={{ width: item.width }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className={styles.section}>
          <div className={styles.sectionInner}>
            <motion.div
              className={styles.sectionHead}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              variants={fadeUp}
              transition={{ duration: 0.4 }}
            >
              <span className={styles.sectionEyebrow}>Platform Features</span>
              <h2 className={styles.sectionTitle}>Built for focused skill growth</h2>
              <p className={styles.sectionSubtitle}>
                Every module is designed to keep you moving from discovery to course
                completion without distractions or clutter.
              </p>
            </motion.div>

            <div className={styles.featuresGrid}>
              {FEATURES.map((feature, idx) => {
                const Icon = feature.icon;
                return (
                  <motion.article
                    key={feature.title}
                    className={styles.featureCard}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    variants={fadeUp}
                    transition={{ duration: 0.35, delay: idx * 0.05 }}
                  >
                    <span
                      className={`${styles.featureIcon} ${
                        feature.accent ? styles.featureIconAccent : ""
                      }`}
                    >
                      <Icon size={21} />
                    </span>
                    <h3 className={styles.featureTitle}>{feature.title}</h3>
                    <p className={styles.featureDesc}>{feature.description}</p>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Workflow */}
        <section id="workflow" className={`${styles.section} ${styles.sectionAlt}`}>
          <div className={styles.sectionInner}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionEyebrow}>How It Works</span>
              <h2 className={styles.sectionTitle}>From exploration to mastery</h2>
              <p className={styles.sectionSubtitle}>
                Three straightforward steps to organize your developer learning journey.
              </p>
            </div>

            <div className={styles.stepsGrid}>
              {WORKFLOW.map((item) => (
                <div key={item.step} className={styles.stepCard}>
                  <span className={styles.stepNum}>Step {item.step}</span>
                  <h3 className={styles.stepTitle}>{item.title}</h3>
                  <p className={styles.stepDesc}>{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Stack */}
        <section id="stack" className={styles.section}>
          <div className={styles.sectionInner}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionEyebrow}>Architecture</span>
              <h2 className={styles.sectionTitle}>Modern full-stack foundation</h2>
              <p className={styles.sectionSubtitle}>
                Engineered with well-supported web technologies, secure defaults, and
                a responsive design system across devices.
              </p>
            </div>

            <div className={styles.stackGrid}>
              {STACK.map((item) => (
                <div key={item.name} className={styles.stackCard}>
                  <span className={styles.stackName}>{item.name}</span>
                  <span className={styles.stackRole}>{item.role}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className={`${styles.section} ${styles.sectionAlt}`}>
          <div className={styles.sectionInner}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionEyebrow}>FAQ</span>
              <h2 className={styles.sectionTitle}>Common questions</h2>
            </div>

            <div className={styles.faqList}>
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className={styles.faqItem}>
                    <button
                      type="button"
                      className={styles.faqBtn}
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        size={18}
                        style={{
                          flexShrink: 0,
                          transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                          transition: "transform 180ms ease",
                          color: "var(--text-muted)",
                        }}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          style={{ overflow: "hidden" }}
                        >
                          <p className={styles.faqAnswer}>{item.a}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className={styles.section}>
          <div className={styles.sectionInner}>
            <div className={styles.ctaCard}>
              <h2 className={styles.ctaTitle}>
                Ready to organize your developer learning?
              </h2>
              <p className={styles.ctaDesc}>
                Create a free account to track your enrolled courses, bookmark resources,
                and follow structured career roadmaps.
              </p>
              <div className={styles.ctaActions}>
                <Link to="/signup">
                  <Button variant="primary" size="lg">
                    Create Free Account <ArrowRight size={18} />
                  </Button>
                </Link>
                <a
                  href="https://github.com/naresh043/e-learnify"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button
                    variant="secondary"
                    size="lg"
                    style={{
                      background: "rgba(255,255,255,0.08)",
                      borderColor: "rgba(148,163,184,0.3)",
                      color: "#f8fafc",
                    }}
                  >
                    <Code2 size={18} /> View Source
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
