import { useEffect, useState, useCallback } from "react";
import { Search, Map, Clock, Users, Calendar, ExternalLink, RotateCcw } from "lucide-react";
import { roadmapsAPI } from "../../services/api";
import { getErrorMessage } from "../../config/axiosConfig";
import { FALLBACK_COURSE_IMAGE } from "../../config/constants";
import { formatDate } from "../../utils/formatters";
import useScrollRestoration from "../../hooks/useScrollRestoration";
import {
  Button,
  Badge,
  CourseCardSkeleton,
  EmptyState,
  ErrorState,
  uiStyles,
} from "../../components/ui";
import styles from "../../styles/roadmaps/roadmaps.module.css";

const LEVELS = ["all", "Beginner", "Intermediate", "Advanced", "All"];

export default function Roadmaps({ isPublic = false }) {
  const [roadmaps, setRoadmaps] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [level, setLevel] = useState("all");

  useScrollRestoration("roadmap-scroll");

  const loadRoadmaps = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await roadmapsAPI.list({
        search: search.trim() || undefined,
        category: category !== "all" ? category : undefined,
        level: level !== "all" ? level : undefined,
      });
      setRoadmaps(res.data?.data || []);
      setCategories(res.data?.categories || []);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load developer roadmaps."));
    } finally {
      setLoading(false);
    }
  }, [search, category, level]);

  useEffect(() => {
    const timer = setTimeout(loadRoadmaps, search ? 260 : 0);
    return () => clearTimeout(timer);
  }, [loadRoadmaps, search]);

  const hasFilters = Boolean(search.trim()) || category !== "all" || level !== "all";

  return (
    <div className={isPublic ? styles.publicWrap : ""}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Developer Roadmaps</h1>
          <p className="page-subtitle">
            Structured learning paths to guide what to study next across engineering domains.
          </p>
        </div>
        {hasFilters && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setSearch("");
              setCategory("all");
              setLevel("all");
            }}
          >
            <RotateCcw size={14} /> Reset Filters
          </Button>
        )}
      </div>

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
            placeholder="Search roadmaps..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={uiStyles.fieldInput}
            style={{ paddingLeft: "2.45rem" }}
            aria-label="Search roadmaps"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={uiStyles.fieldSelect}
          aria-label="Filter roadmaps by category"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className={uiStyles.fieldSelect}
          aria-label="Filter roadmaps by level"
        >
          {LEVELS.map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl === "all" ? "All Levels" : lvl}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className={styles.grid}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <CourseCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <ErrorState title="Could not load roadmaps" description={error} onRetry={loadRoadmaps} />
      ) : roadmaps.length === 0 ? (
        <EmptyState
          icon={Map}
          title="No roadmaps found"
          description="Try adjusting your search or filter selections."
        />
      ) : (
        <div className={styles.grid}>
          {roadmaps.map((item) => (
            <article key={item._id} className={styles.card}>
              <div className={styles.thumbWrap}>
                <img
                  src={item.courseRoadmapLogo || FALLBACK_COURSE_IMAGE}
                  alt={`${item.coursename} roadmap`}
                  className={styles.thumb}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_COURSE_IMAGE;
                  }}
                />
              </div>

              <div className={styles.body}>
                <div className={styles.badges}>
                  <Badge variant="primary">{item.category || "General"}</Badge>
                  <Badge variant="neutral">{item.level || "Beginner"}</Badge>
                </div>

                <h2 className={styles.title}>{item.coursename}</h2>

                {item.description && <p className={styles.desc}>{item.description}</p>}

                <div className={styles.metaList}>
                  {item.estimatedTime && (
                    <span className={styles.metaRow}>
                      <Clock size={13} /> Estimated time: {item.estimatedTime}
                    </span>
                  )}
                  {item.targetAudience && (
                    <span className={styles.metaRow}>
                      <Users size={13} /> For: {item.targetAudience}
                    </span>
                  )}
                  {item.prerequisites && (
                    <span className={styles.metaRow}>
                      <strong>Prerequisites:</strong> {item.prerequisites}
                    </span>
                  )}
                  {item.lastUpdated && (
                    <span className={styles.metaRow}>
                      <Calendar size={13} /> Updated {formatDate(item.lastUpdated)}
                    </span>
                  )}
                </div>

                {item.courseRoadmapLink && (
                  <div className={styles.footer}>
                    <a
                      href={item.courseRoadmapLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button variant="primary" size="sm" fullWidth>
                        Open Roadmap <ExternalLink size={14} />
                      </Button>
                    </a>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
