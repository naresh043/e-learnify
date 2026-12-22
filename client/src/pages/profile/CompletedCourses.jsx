import { useEffect, useState, useMemo, useCallback } from "react";
import { Link } from "react-router-dom";
import { Award, CheckCircle2, ExternalLink, Search, Calendar } from "lucide-react";
import { enrollmentAPI } from "../../services/api";
import { getErrorMessage } from "../../config/axiosConfig";
import { FALLBACK_COURSE_IMAGE } from "../../config/constants";
import { formatDate } from "../../utils/formatters";
import {
  Button,
  Badge,
  Breadcrumbs,
  Skeleton,
  EmptyState,
  ErrorState,
  uiStyles,
} from "../../components/ui";
import styles from "../../styles/profile/completedCourses.module.css";

export default function CompletedCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sortBy, setSortBy] = useState("recent");

  const loadCompleted = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await enrollmentAPI.getCompleted();
      setCourses(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load completed courses."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCompleted();
  }, [loadCompleted]);

  const categories = useMemo(
    () => [...new Set(courses.map((c) => c.category).filter(Boolean))].sort(),
    [courses]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = courses.filter((c) => {
      const matchSearch =
        !q ||
        c.courseName?.toLowerCase().includes(q) ||
        c.category?.toLowerCase().includes(q);
      const matchCat = category === "all" || c.category === category;
      return matchSearch && matchCat;
    });

    return list.sort((a, b) => {
      if (sortBy === "name") return (a.courseName || "").localeCompare(b.courseName || "");
      if (sortBy === "category") return (a.category || "").localeCompare(b.category || "");
      return new Date(b.completedAt || 0) - new Date(a.completedAt || 0);
    });
  }, [courses, search, category, sortBy]);

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Dashboard", to: "/app" },
          { label: "Completed Courses" },
        ]}
      />

      <div className="page-header">
        <div>
          <h1 className="page-title">Completed Courses ({courses.length})</h1>
          <p className="page-subtitle">
            Every course you&apos;ve finished, with completion dates and quick access to revisit.
          </p>
        </div>
        <Link to="/app/enrolledcourses">
          <Button variant="secondary" size="sm">
            View Active Courses
          </Button>
        </Link>
      </div>

      {!loading && !error && courses.length > 0 && (
        <div className={styles.toolbar}>
          <div style={{ position: "relative" }}>
            <Search
              size={16}
              style={{
                position: "absolute",
                left: "0.85rem",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--text-subtle)",
              }}
            />
            <input
              type="search"
              placeholder="Search completed courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={uiStyles.fieldInput}
              style={{ paddingLeft: "2.45rem" }}
              aria-label="Search completed courses"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={uiStyles.fieldSelect}
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className={uiStyles.fieldSelect}
            aria-label="Sort completed courses"
          >
            <option value="recent">Sort: Most Recent</option>
            <option value="name">Sort: Name A–Z</option>
            <option value="category">Sort: Category</option>
          </select>
        </div>
      )}

      {loading ? (
        <div className={styles.grid}>
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} height={190} radius={16} />
          ))}
        </div>
      ) : error ? (
        <ErrorState title="Could not load history" description={error} onRetry={loadCompleted} />
      ) : courses.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No completed courses yet"
          description="Set any enrolled course's progress to 100% to celebrate your achievement here."
          action={
            <Link to="/app/enrolledcourses">
              <Button variant="primary">Go to My Learning</Button>
            </Link>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matches found"
          description="Try clearing your search or selecting another category."
        />
      ) : (
        <div className={styles.grid}>
          {filtered.map((course) => (
            <article key={course.enrollmentId || course._id} className={styles.card}>
              <div className={styles.top}>
                <img
                  src={course.courseLogo || FALLBACK_COURSE_IMAGE}
                  alt={course.courseName}
                  className={styles.logo}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_COURSE_IMAGE;
                  }}
                />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: 4 }}>
                    <Badge variant="success">
                      <CheckCircle2 size={12} /> Completed
                    </Badge>
                    {course.completionCertificate && (
                      <Badge variant="accent">
                        <Award size={12} /> Certificate
                      </Badge>
                    )}
                  </div>
                  <h2 className={styles.title}>{course.courseName}</h2>
                </div>
              </div>

              <div className={styles.meta}>
                {course.category && <Badge variant="primary">{course.category}</Badge>}
                {course.completedAt && (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <Calendar size={13} /> {formatDate(course.completedAt)}
                  </span>
                )}
              </div>

              <div className={styles.actions}>
                {course.courseLink && (
                  <a
                    href={course.courseLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ flex: 1 }}
                  >
                    <Button variant="primary" size="sm" fullWidth>
                      Revisit <ExternalLink size={14} />
                    </Button>
                  </a>
                )}
                <Link to={`/app/courses/${course._id}`} style={{ flex: 1 }}>
                  <Button variant="secondary" size="sm" fullWidth>
                    Course Info
                  </Button>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
