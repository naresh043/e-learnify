import { useState, useEffect, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Search,
  Clock,
  Bookmark,
  Star,
  ArrowRight,
  RotateCcw,
  BookOpen,
} from "lucide-react";
import { coursesAPI, userAPI } from "../../services/api";
import { getErrorMessage } from "../../config/axiosConfig";
import { useAuth } from "../../hooks/useAuth";
import { FALLBACK_COURSE_IMAGE } from "../../config/constants";
import { formatCurrency } from "../../utils/formatters";
import useScrollRestoration from "../../hooks/useScrollRestoration";
import {
  Button,
  Badge,
  CourseCardSkeleton,
  EmptyState,
  ErrorState,
} from "../../components/ui";
import styles from "../../styles/courses/courses.module.css";

const LEVELS = [
  "all",
  "Beginner",
  "Beginner to Intermediate",
  "Intermediate",
  "Advanced",
];

export default function Courses({ isPublic = false }) {
  const { isAuth } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [level, setLevel] = useState(searchParams.get("level") || "all");
  const [price, setPrice] = useState(searchParams.get("price") || "all");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [tab, setTab] = useState(searchParams.get("tab") === "saved" ? "saved" : "all");

  useScrollRestoration("courses-scroll");

  useEffect(() => {
    const paramSearch = searchParams.get("search");
    if (paramSearch !== null && paramSearch !== search) {
      setSearch(paramSearch);
    }
    const paramTab = searchParams.get("tab");
    if (paramTab === "saved" && isAuth) {
      setTab("saved");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (tab === "saved" && isAuth) {
        const res = await userAPI.getSavedCourses();
        const saved = res.data?.data || [];
        setCourses(saved);
        setSavedIds(new Set(saved.map((c) => c._id)));
      } else {
        const requests = [
          coursesAPI.list({
            search: search.trim() || undefined,
            category: category !== "all" ? category : undefined,
            level: level !== "all" ? level : undefined,
            price: price !== "all" ? price : undefined,
            sort,
          }),
        ];
        if (isAuth) {
          requests.push(userAPI.getSavedCourses());
        }

        const [coursesRes, savedRes] = await Promise.all(requests);
        setCourses(coursesRes.data?.data || []);
        setCategories(coursesRes.data?.categories || []);
        if (savedRes) {
          setSavedIds(new Set((savedRes.data?.data || []).map((c) => c._id)));
        }
      }
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load courses."));
    } finally {
      setLoading(false);
    }
  }, [search, category, level, price, sort, tab, isAuth]);

  useEffect(() => {
    const timer = setTimeout(loadData, search ? 260 : 0);
    return () => clearTimeout(timer);
  }, [loadData, search]);

  const handleToggleBookmark = async (e, courseId) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuth) {
      toast.info("Please sign in to bookmark courses.");
      return;
    }

    const isSaved = savedIds.has(courseId);
    try {
      if (isSaved) {
        await userAPI.unsaveCourse(courseId);
        setSavedIds((prev) => {
          const next = new Set(prev);
          next.delete(courseId);
          return next;
        });
        if (tab === "saved") {
          setCourses((prev) => prev.filter((c) => c._id !== courseId));
        }
        toast.success("Removed from saved courses.");
      } else {
        await userAPI.saveCourse(courseId);
        setSavedIds((prev) => new Set(prev).add(courseId));
        toast.success("Saved to your bookmarks.");
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update bookmark."));
    }
  };

  const resetFilters = () => {
    setSearch("");
    setCategory("all");
    setLevel("all");
    setPrice("all");
    setSort("newest");
    setSearchParams({});
  };

  const hasFilters =
    Boolean(search.trim()) ||
    category !== "all" ||
    level !== "all" ||
    price !== "all" ||
    sort !== "newest";

  const basePath = isPublic && !isAuth ? "/courses" : "/app/courses";

  return (
    <div className={isPublic ? styles.publicWrap : ""}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Explore Courses</h1>
          <p className="page-subtitle">
            Discover curated developer courses tailored to your goals and skill level.
          </p>
        </div>

        {isAuth && (
          <div className={styles.tabs} role="tablist" aria-label="Course view">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "all"}
              className={`${styles.tabBtn} ${tab === "all" ? styles.tabBtnActive : ""}`}
              onClick={() => setTab("all")}
            >
              All Courses
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "saved"}
              className={`${styles.tabBtn} ${tab === "saved" ? styles.tabBtnActive : ""}`}
              onClick={() => setTab("saved")}
            >
              <Bookmark size={14} /> Saved ({savedIds.size})
            </button>
          </div>
        )}
      </div>

      {tab === "all" && (
        <div className={styles.toolbar}>
          <div className={styles.toolbarTop}>
            <div className={styles.searchWrap}>
              <Search size={16} className={styles.searchIcon} aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title, category, or instructor..."
                className={styles.searchInput}
                aria-label="Search courses"
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={styles.select}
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
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className={styles.select}
              aria-label="Filter by level"
            >
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl === "all" ? "All Levels" : lvl}
                </option>
              ))}
            </select>

            <select
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className={styles.select}
              aria-label="Filter by price"
            >
              <option value="all">Free & Paid</option>
              <option value="free">Free Only</option>
              <option value="paid">Paid Only</option>
            </select>
          </div>

          <div className={styles.metaRow}>
            <span>
              {loading
                ? "Loading catalog..."
                : `Showing ${courses.length} course${courses.length === 1 ? "" : "s"}`}
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
              {hasFilters && (
                <Button variant="ghost" size="sm" onClick={resetFilters}>
                  <RotateCcw size={13} /> Reset
                </Button>
              )}
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className={styles.select}
                style={{ height: 34, fontSize: "0.78rem" }}
                aria-label="Sort courses"
              >
                <option value="newest">Sort: Newest</option>
                <option value="popular">Sort: Most Popular</option>
                <option value="rating">Sort: Highest Rated</option>
                <option value="price-asc">Sort: Price Low → High</option>
                <option value="price-desc">Sort: Price High → Low</option>
                <option value="name">Sort: Name A–Z</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className={styles.grid}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <CourseCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <ErrorState title="Could not load courses" description={error} onRetry={loadData} />
      ) : courses.length === 0 ? (
        <EmptyState
          icon={tab === "saved" ? Bookmark : BookOpen}
          title={tab === "saved" ? "No saved courses yet" : "No matching courses found"}
          description={
            tab === "saved"
              ? "Click the bookmark icon on any course card to save it here for quick access."
              : "Try broadening your search keywords or resetting the active filters."
          }
          action={
            tab === "saved" ? (
              <Button variant="primary" size="sm" onClick={() => setTab("all")}>
                Browse All Courses
              </Button>
            ) : (
              hasFilters && (
                <Button variant="secondary" size="sm" onClick={resetFilters}>
                  Reset Filters
                </Button>
              )
            )
          }
        />
      ) : (
        <div className={styles.grid}>
          {courses.map((course) => {
            const saved = savedIds.has(course._id);
            const isFree = !course.price || Number(course.price) <= 0;
            return (
              <article key={course._id} className={styles.card}>
                <div className={styles.thumbWrap}>
                  <img
                    src={course.courseLogo || FALLBACK_COURSE_IMAGE}
                    alt={course.courseName}
                    className={styles.thumb}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_COURSE_IMAGE;
                    }}
                  />
                  <button
                    type="button"
                    className={`${styles.bookmarkBtn} ${saved ? styles.bookmarkSaved : ""}`}
                    onClick={(e) => handleToggleBookmark(e, course._id)}
                    aria-label={saved ? `Remove ${course.courseName} from saved` : `Save ${course.courseName}`}
                    aria-pressed={saved}
                  >
                    <Bookmark size={15} fill={saved ? "currentColor" : "none"} />
                  </button>
                </div>

                <div className={styles.cardBody}>
                  <div className={styles.badgesRow}>
                    <Badge variant="primary">{course.category}</Badge>
                    {course.courseLevel && (
                      <Badge variant="neutral">{course.courseLevel}</Badge>
                    )}
                  </div>

                  <h3 className={styles.title}>{course.courseName}</h3>
                  <p className={styles.instructor}>{course.instructor || "Expert Instructor"}</p>

                  <div className={styles.statsRow}>
                    <span className={styles.ratingInline}>
                      <Star size={14} fill="#f59e0b" color="#f59e0b" />
                      {Number(course.rating || 0).toFixed(1)}
                      <span style={{ fontWeight: 400, color: "var(--text-subtle)" }}>
                        ({course.reviewsCount || 0})
                      </span>
                    </span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <Clock size={13} /> {course.duration}
                    </span>
                  </div>

                  <div className={styles.cardFooter}>
                    <span className={`${styles.price} tabular-nums ${isFree ? styles.priceFree : ""}`}>
                      {formatCurrency(course.price)}
                    </span>
                    <Link to={`${basePath}/${course._id}`}>
                      <Button variant="primary" size="sm">
                        View <ArrowRight size={14} />
                      </Button>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
