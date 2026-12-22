import { Link } from "react-router-dom";
import { BookOpen, Mail } from "lucide-react";

const GithubIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.69 5.4-5.26 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
  </svg>
);

const LinkedinIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
  </svg>
);
import styles from "./footer.module.css";

export default function Footer({ compact = false }) {
  const year = new Date().getFullYear();

  if (compact) {
    return (
      <footer className={styles.compact}>
        <span>© {year} E-Tech Learning Platform.</span>
        <div style={{ display: "flex", gap: "1.25rem" }}>
          <Link to="/app/courses" className={styles.link}>
            Courses
          </Link>
          <Link to="/app/roadmap" className={styles.link}>
            Roadmaps
          </Link>
          <Link to="/app/about" className={styles.link}>
            About
          </Link>
        </div>
      </footer>
    );
  }

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.grid}>
          <div className={styles.brandCol}>
            <Link to="/" className={styles.brandLink}>
              <span className={styles.brandMark}>
                <BookOpen size={18} />
              </span>
              E-Tech
            </Link>
            <p className={styles.desc}>
              A focused developer learning platform for discovering curated courses,
              following structured roadmaps, and tracking real progress across your
              engineering journey.
            </p>
          </div>

          <div>
            <h4 className={styles.heading}>Platform</h4>
            <ul className={styles.linkList}>
              <li><Link to="/courses" className={styles.link}>Browse Courses</Link></li>
              <li><Link to="/roadmap" className={styles.link}>Learning Roadmaps</Link></li>
              <li><Link to="/app" className={styles.link}>Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h4 className={styles.heading}>Account</h4>
            <ul className={styles.linkList}>
              <li><Link to="/login" className={styles.link}>Sign In</Link></li>
              <li><Link to="/signup" className={styles.link}>Create Account</Link></li>
              <li><Link to="/app/me" className={styles.link}>Profile</Link></li>
            </ul>
          </div>

          <div>
            <h4 className={styles.heading}>Connect</h4>
            <ul className={styles.linkList}>
              <li>
                <a
                  href="https://github.com/naresh043/e-learnify"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.link}
                >
                  Source Repository
                </a>
              </li>
              <li>
                <a
                  href="https://www.linkedin.com/in/nareshsanjeev/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.link}
                >
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.bottom}>
          <span>© {year} E-Tech Learning Platform. Built by Naresh Sanjeev.</span>
          <div className={styles.socials}>
            <a
              href="https://github.com/naresh043"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialBtn}
              aria-label="GitHub"
            >
              <GithubIcon size={16} />
            </a>
            <a
              href="https://www.linkedin.com/in/nareshsanjeev/"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialBtn}
              aria-label="LinkedIn"
            >
              <LinkedinIcon size={16} />
            </a>
            <a
              href="mailto:nareshsanjeev07@gmail.com"
              className={styles.socialBtn}
              aria-label="Email"
            >
              <Mail size={16} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
