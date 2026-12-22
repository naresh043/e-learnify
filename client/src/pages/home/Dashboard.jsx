import { useEffect, useState, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  BookOpen,
  CheckCircle2,
  TrendingUp,
  Bookmark,
  ArrowRight,
  Map,
  MessageSquare,
  ExternalLink,
} from "lucide-react";
import { enrollmentAPI, coursesAPI } from "../../services/api";
import { getErrorMessage } from "../../config/axiosConfig";
import { useAuth } from "../../hooks/useAuth";
import { DEFAULT_AVATAR, FALLBACK_COURSE_IMAGE } from "../../config/constants";
import { formatDate, getProgressLabel } from "../../utils/formatters";
import {
  Button,
  Badge,
  ProgressBar,
  Skeleton,
  EmptyState,
  ErrorState,
  Modal,
  StarRating,
} from "../../components/ui";
import styles from "../../styles/home/dashboard.module.css";

const STATUS_COLORS = {
  enrolled: "#6366f1",
  "in-progress": "#0d9488",
  completed: "#059669",
};

const sentimentVariant = (type) => {
  if (type === "Positive") return "success";
  if (type === "Negative") return "danger";
  return "warning";
};

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border)",
        borderRadius: 10,
        padding: "0.6rem 0.85rem",
        boxShadow: "var(--shadow-md)",
        fontSize: "0.8rem",
        color: "var(--text-primary)",
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: 2 }}>
        {item.payload?.fullName || label || item.name}
      </div>
      <div style={{ color: "var(--text-muted)" }}>
        {item.dataKey === "progress" ? `Progress: ${item.value}%` : `Courses: ${item.value}`}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewFilter, setReviewFilter] = useState("All");
  const [selectedReview, setSelectedReview] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [summaryRes, reviewsRes] = await Promise.all([
        enrollmentAPI.getDashboardSummary(),
        coursesAPI.getAllReviews({ limit: 12 }),
      ]);
      setSummary(summaryRes.data?.data || null);
      setReviews(reviewsRes.data?.data || []);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load your dashboard."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const filteredReviews = useMemo(() => {
    if (reviewFilter === "All") return reviews;
    return reviews.filter((r) => r.reviewType === reviewFilter);
  }, [reviews, reviewFilter]);

  const firstName = (user?.name || "Learner").split(" ")[0];
  const stats = summary?.stats || {
    activeEnrolled: 0,
    totalEnrolled: 0,
    inProgress: 0,
    completed: 0,
    averageProgress: 0,
    totalAvailableCourses: 0,
    savedCoursesCount: 0,
    certificatesEarned: 0,
  };

  const statusData = (summary?.statusBreakdown || []).filter((d) => d.value > 0);
  const progressData = summary?.progressByCourse || [];
  const activeCourses = summary?.activeCourses || [];

  if (loading) {
    return (
      <div>
        <div className={styles.heroRow}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <Skeleton width={260} height={32} />
            <Skeleton width={320} height={16} />
          </div>
        </div>
        <div className={styles.kpiGrid}>
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} height={112} radius={16} />
          ))}
        </div>
        <div className={styles.chartsGrid}>
          <Skeleton height={340} radius={16} />
          <Skeleton height={340} radius={16} />
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorState title="Dashboard unavailable" description={error} onRetry={loadDashboard} />;
  }

  return (
    <div>
      {/* Header */}
      <div className={styles.heroRow}>
        <div>
          <h1 className={styles.greeting}>Welcome back, {firstName}</h1>
          <p className={styles.subtitle}>
            Here&apos;s a live snapshot of your enrollments, progress, and community feedback.
          </p>
        </div>
        <div className={styles.ctaGroup}>
          <Link to="/app/roadmap">
            <Button variant="secondary" size="sm">
              <Map size={15} /> Roadmaps
            </Button>
          </Link>
          <Link to="/app/courses">
            <Button variant="primary" size="sm">
              <BookOpen size={15} /> Explore Courses
            </Button>
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <section className={styles.kpiGrid} aria-label="Learning metrics">
        <Link to="/app/enrolledcourses" className={styles.kpiCard}>
          <div className={styles.kpiMeta}>
            <span className={styles.kpiLabel}>Active Courses</span>
            <span className={`${styles.kpiValue} tabular-nums`}>{stats.activeEnrolled}</span>
            <span className={styles.kpiHint}>{stats.inProgress} currently in progress</span>
          </div>
          <span className={`${styles.kpiIcon} ${styles.iconPrimary}`}>
            <BookOpen size={20} />
          </span>
        </Link>

        <div className={styles.kpiCard}>
          <div className={styles.kpiMeta}>
            <span className={styles.kpiLabel}>Average Progress</span>
            <span className={`${styles.kpiValue} tabular-nums`}>{stats.averageProgress}%</span>
            <span className={styles.kpiHint}>Across {stats.totalEnrolled} enrollments</span>
          </div>
          <span className={`${styles.kpiIcon} ${styles.iconAccent}`}>
            <TrendingUp size={20} />
          </span>
        </div>

        <Link to="/app/me/coursescompleted" className={styles.kpiCard}>
          <div className={styles.kpiMeta}>
            <span className={styles.kpiLabel}>Completed</span>
            <span className={`${styles.kpiValue} tabular-nums`}>{stats.completed}</span>
            <span className={styles.kpiHint}>{stats.certificatesEarned} with certificates</span>
          </div>
          <span className={`${styles.kpiIcon} ${styles.iconSuccess}`}>
            <CheckCircle2 size={20} />
          </span>
        </Link>

        <Link to="/app/courses?tab=saved" className={styles.kpiCard}>
          <div className={styles.kpiMeta}>
            <span className={styles.kpiLabel}>Saved Courses</span>
            <span className={`${styles.kpiValue} tabular-nums`}>{stats.savedCoursesCount}</span>
            <span className={styles.kpiHint}>
              {stats.totalAvailableCourses} courses in catalog
            </span>
          </div>
          <span className={`${styles.kpiIcon} ${styles.iconWarning}`}>
            <Bookmark size={20} />
          </span>
        </Link>
      </section>

      {/* Analytics Charts */}
      <section className={styles.chartsGrid} aria-label="Learning analytics charts">
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>Course Progress Overview</h2>
              <p className={styles.panelDesc}>Completion percentage across your recent courses</p>
            </div>
            <Link to="/app/enrolledcourses">
              <Button variant="ghost" size="sm">
                Manage <ArrowRight size={14} />
              </Button>
            </Link>
          </div>

          {progressData.length > 0 ? (
            <div className={styles.chartWrap}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={progressData} margin={{ top: 8, right: 8, left: -18, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "var(--text-muted)", fontSize: 12 }}
                    axisLine={{ stroke: "var(--border)" }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fill: "var(--text-muted)", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: "var(--bg-subtle)" }} />
                  <Bar
                    dataKey="progress"
                    fill="var(--primary)"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={46}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              icon={TrendingUp}
              title="No progress data yet"
              description="Enroll in a free or paid course to see your progress analytics here."
              action={
                <Link to="/app/courses">
                  <Button variant="primary" size="sm">
                    Browse Catalog
                  </Button>
                </Link>
              }
            />
          )}
        </div>

        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>Enrollment Status</h2>
              <p className={styles.panelDesc}>Distribution of your active and completed courses</p>
            </div>
          </div>

          {statusData.length > 0 ? (
            <>
              <div className={styles.chartWrap} style={{ height: 220 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={86}
                      paddingAngle={4}
                    >
                      {statusData.map((entry) => (
                        <Cell
                          key={entry.key}
                          fill={STATUS_COLORS[entry.key] || "#6366f1"}
                          stroke="none"
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className={styles.legendList}>
                {statusData.map((item) => (
                  <span key={item.key} className={styles.legendItem}>
                    <span
                      className={styles.legendDot}
                      style={{ background: STATUS_COLORS[item.key] || "#6366f1" }}
                    />
                    {item.name} ({item.value})
                  </span>
                ))}
              </div>
            </>
          ) : (
            <EmptyState
              icon={BookOpen}
              title="Ready to start?"
              description="Your course status breakdown will appear once you enroll in your first course."
            />
          )}
        </div>
      </section>

      {/* Continue Learning */}
      <section className={styles.panel} aria-label="Continue learning">
        <div className={styles.panelHeader}>
          <div>
            <h2 className={styles.panelTitle}>Continue Learning</h2>
            <p className={styles.panelDesc}>Jump straight back into your active enrollments</p>
          </div>
          <Link to="/app/enrolledcourses">
            <Button variant="secondary" size="sm">
              View All <ArrowRight size={14} />
            </Button>
          </Link>
        </div>

        {activeCourses.length > 0 ? (
          <div className={styles.activeGrid}>
            {activeCourses.map((item) => (
              <div key={item._id} className={styles.activeCard}>
                <img
                  src={item.course?.courseLogo || FALLBACK_COURSE_IMAGE}
                  alt={item.course?.courseName || "Course"}
                  className={styles.activeThumb}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_COURSE_IMAGE;
                  }}
                />
                <div className={styles.activeBody}>
                  <Link
                    to={`/app/courses/${item.course?._id}`}
                    className={styles.activeTitle}
                  >
                    {item.course?.courseName}
                  </Link>
                  <div className={styles.activeMeta}>
                    <span>{getProgressLabel(item.progress)}</span>
                    <span className="mono tabular-nums" style={{ fontWeight: 700, color: "var(--primary)" }}>
                      {item.progress || 0}%
                    </span>
                  </div>
                  <ProgressBar value={item.progress || 0} />
                  <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.2rem" }}>
                    <Link
                      to={`/app/courses/${item.course?._id}`}
                      style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--primary)" }}
                    >
                      Overview
                    </Link>
                    {item.course?.courseLink && (
                      <a
                        href={item.course.courseLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          fontSize: "0.75rem",
                          fontWeight: 600,
                          color: "var(--accent)",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        Resume <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={BookOpen}
            title="No active courses yet"
            description="Pick a course from our catalog to begin building momentum."
            action={
              <Link to="/app/courses">
                <Button variant="primary" size="sm">
                  Explore Courses
                </Button>
              </Link>
            }
          />
        )}
      </section>

      {/* Community Reviews */}
      <section className={`${styles.panel} ${styles.sectionGap}`} aria-label="Community reviews">
        <div className={styles.panelHeader}>
          <div>
            <h2 className={styles.panelTitle}>Learner Reviews</h2>
            <p className={styles.panelDesc}>Real feedback submitted by students across courses</p>
          </div>
          <div className={styles.filterRow} role="tablist" aria-label="Filter reviews by sentiment">
            {["All", "Positive", "Neutral", "Negative"].map((type) => (
              <button
                key={type}
                type="button"
                role="tab"
                aria-selected={reviewFilter === type}
                onClick={() => setReviewFilter(type)}
                className={`${styles.chip} ${reviewFilter === type ? styles.chipActive : ""}`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {filteredReviews.length > 0 ? (
          <div className={styles.reviewsGrid}>
            {filteredReviews.map((review, idx) => (
              <article key={review._id || idx} className={styles.reviewCard}>
                <div className={styles.reviewHead}>
                  <img
                    src={review.image || DEFAULT_AVATAR}
                    alt={review.name || "Learner"}
                    className={styles.reviewAvatar}
                    onError={(e) => {
                      e.currentTarget.src = DEFAULT_AVATAR;
                    }}
                  />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className={styles.reviewAuthor}>{review.name}</div>
                    <div className={styles.reviewCourse}>{review.courseName}</div>
                  </div>
                  <Badge variant={sentimentVariant(review.reviewType)}>
                    {review.reviewType || "Positive"}
                  </Badge>
                </div>

                <StarRating value={review.rating} size={14} />

                <p className={styles.reviewText}>{review.feedback}</p>

                <div className={styles.reviewFoot}>
                  <span>{formatDate(review.date)}</span>
                  <button
                    type="button"
                    className={styles.readMoreBtn}
                    onClick={() => setSelectedReview(review)}
                  >
                    Read full review
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={MessageSquare}
            title="No reviews match this filter"
            description="Try switching to another filter or share your own feedback inside any course page."
          />
        )}
      </section>

      <Modal
        open={Boolean(selectedReview)}
        onClose={() => setSelectedReview(null)}
        title={selectedReview?.courseName || "Course Review"}
      >
        {selectedReview && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <img
                src={selectedReview.image || DEFAULT_AVATAR}
                alt={selectedReview.name}
                className={styles.reviewAvatar}
                onError={(e) => {
                  e.currentTarget.src = DEFAULT_AVATAR;
                }}
              />
              <div>
                <div style={{ fontWeight: 700 }}>{selectedReview.name}</div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                  {formatDate(selectedReview.date)} · {selectedReview.difficultyLevel || "All Levels"}
                </div>
              </div>
            </div>
            <StarRating value={selectedReview.rating} size={18} />
            <p style={{ lineHeight: 1.7, color: "var(--text-secondary)", fontSize: "0.95rem" }}>
              {selectedReview.feedback}
            </p>
            {selectedReview.suggestions && (
              <div
                style={{
                  background: "var(--bg-subtle)",
                  padding: "0.85rem 1rem",
                  borderRadius: "var(--radius-md)",
                  fontSize: "0.85rem",
                  color: "var(--text-secondary)",
                }}
              >
                <strong style={{ color: "var(--text-primary)" }}>Suggestion: </strong>
                {selectedReview.suggestions}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
