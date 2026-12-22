import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Menu, X, Sun, Moon, ArrowRight } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../ui";
import styles from "./navbar.module.css";

export default function Navbar({ variant = "default" }) {
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { isAuth } = useAuth();
  const location = useLocation();
  const isDark = variant === "dark";

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const isLanding = location.pathname === "/";

  const navItems = [
    ...(isLanding
      ? [
          { label: "Features", href: "#features" },
          { label: "How it works", href: "#workflow" },
          { label: "Stack", href: "#stack" },
        ]
      : []),
    { label: "Courses", to: "/courses" },
    { label: "Roadmaps", to: "/roadmap" },
  ];

  return (
    <header className={`${styles.header} ${isDark ? styles.headerDark : ""}`}>
      <div className={styles.inner}>
        <Link to="/" className={`${styles.brand} ${isDark ? styles.brandDark : ""}`}>
          <span className={styles.brandMark}>
            <BookOpen size={18} />
          </span>
          E-Tech
        </Link>

        <nav className={styles.navLinks} aria-label="Primary">
          {navItems.map((item) =>
            item.href ? (
              <a
                key={item.label}
                href={item.href}
                className={`${styles.navLink} ${isDark ? styles.navLinkDark : ""}`}
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                to={item.to}
                className={`${styles.navLink} ${isDark ? styles.navLinkDark : ""}`}
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        <div className={styles.actions}>
          <button
            type="button"
            onClick={toggleTheme}
            className={`${styles.iconBtn} ${isDark ? styles.iconBtnDark : ""}`}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          {isAuth ? (
            <Link to="/app">
              <Button variant="primary" size="sm">
                Go to Dashboard <ArrowRight size={15} />
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/login">
                <Button
                  variant={isDark ? "ghost" : "secondary"}
                  size="sm"
                  style={isDark ? { color: "#e2e8f0" } : undefined}
                >
                  Sign In
                </Button>
              </Link>
              <Link to="/signup">
                <Button variant="primary" size="sm">
                  Get Started <ArrowRight size={15} />
                </Button>
              </Link>
            </>
          )}
        </div>

        <div className={styles.mobileControls}>
          <button
            type="button"
            onClick={toggleTheme}
            className={`${styles.iconBtn} ${isDark ? styles.iconBtnDark : ""}`}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className={`${styles.iconBtn} ${isDark ? styles.iconBtnDark : ""}`}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            className={styles.mobilePanel}
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18 }}
          >
            {navItems.map((item) =>
              item.href ? (
                <a
                  key={item.label}
                  href={item.href}
                  className={styles.mobileLink}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.label}
                  to={item.to}
                  className={styles.mobileLink}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              )
            )}
            <div className={styles.mobileDivider} />
            <div className={styles.mobileActions}>
              {isAuth ? (
                <Link to="/app" onClick={() => setOpen(false)}>
                  <Button variant="primary" size="lg" fullWidth>
                    Go to Dashboard <ArrowRight size={17} />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/login" onClick={() => setOpen(false)}>
                    <Button variant="secondary" size="lg" fullWidth>
                      Sign In
                    </Button>
                  </Link>
                  <Link to="/signup" onClick={() => setOpen(false)}>
                    <Button variant="primary" size="lg" fullWidth>
                      Get Started <ArrowRight size={17} />
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
