import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { BookOpen, Clock, ExternalLink, User, CheckCircle2 } from "lucide-react";
import { enrollmentAPI, userAPI } from "../../services/api";
import { getErrorMessage } from "../../config/axiosConfig";
import { FALLBACK_COURSE_IMAGE } from "../../config/constants";
import { formatDate, getProgressLabel } from "../../utils/formatters";
import { addUser } from "../../store/slices/userSlice";
import { addExistedEnrolls } from "../../store/slices/enrolledCoursesSlice";
import {
  Button,
  Badge,
  ProgressBar,
  CourseCardSkeleton,
  EmptyState,
  ErrorState,
  StarRating,
  uiStyles,
} from "../../components/ui";
import styles from "../../styles/enrolled/enrolled.module.css";

const PROGRESS_OPTIONS = [0, 10, 25, 50, 75, 90, 100];

const getStatusVariant = (status) => {
  if (status === "completed") return "success";
  if (status === "in-progress") return "primary";
  return "neutral";
};

export default function EnrolledCourses() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const dispatch = useDispatch();

  const loadEnrollments = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await enrollmentAPI.getEnrolled();
      const list = (res.data?.data || []).filter((e) => e.course !== null);
      setEnrollments(list);
      dispatch(addExistedEnrolls(list));
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load your enrolled courses."));
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    loadEnrollments();
  }, [loadEnrollments]);

  const handleProgressUpdate = async (courseId, nextProgress) => {
    setUpdatingId(courseId);
    try {
      const res = await enrollmentAPI.updateProgress(courseId, Number(nextProgress));
      const updated = res.data?.data;

      if (Number(nextProgress) >= 100) {
        setEnrollments((prev) => {
          const next = prev.filter((item) => item.course?._id !== courseId);
          dispatch(addExistedEnrolls(next));
          return next;
        });
        const profileRes = await userAPI.getProfile();
        if (profileRes.data?.data) dispatch(addUser(profileRes.data.data));
        toast.success(
          `Completed ${updated?.course?.courseName || "course"}! Moved to Completed Courses.`
        );
      } else {
        setEnrollments((prev) => {
          const next = prev.map((item) =>
            item.course?._id === courseId ? updated : item
          );
          dispatch(addExistedEnrolls(next));
          return next;
        });
        toast.success(`Progress updated to ${nextProgress}%.`);
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update progress."));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Learning</h1>
          <p className="page-subtitle">
            Track your active course progress and mark milestones as you advance.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          <Link to="/app/me/coursescompleted">
            <Button variant="secondary" size="sm">
              <CheckCircle2 size={15} /> Completed
            </Button>
          </Link>
          <Link to="/app/courses">
            <Button variant="primary" size="sm">
              <BookOpen size={15} /> Browse More
            </Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className={styles.grid}>
          {[1, 2, 3].map((i) => (
            <CourseCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <ErrorState title="Could not load enrollments" description={error} onRetry={loadEnrollments} />
      ) : enrollments.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No active courses yet"
          description="Enroll in a course from the catalog to start tracking your learning progress."
          action={
            <Link to="/app/courses">
              <Button variant="primary">Explore Courses</Button>
            </Link>
          }
        />
      ) : (
        <div className={styles.grid}>
          {enrollments.map((enrollment) => {
            const course = enrollment.course;
            if (!course) return null;
            const isUpdating = updatingId === course._id;

            return (
              <article key={enrollment._id} className={styles.card}>
                <div className={styles.thumbWrap}>
                  <img
                    src={course.courseLogo || FALLBACK_COURSE_IMAGE}
                    alt={course.courseName}
                    className={styles.thumb}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_COURSE_IMAGE;
                    }}
                  />
                  <span className={styles.statusBadge}>
                    <Badge variant={getStatusVariant(enrollment.status)}>
                      {enrollment.status === "in-progress" ? "In Progress" : "Enrolled"}
                    </Badge>
                  </span>
                </div>

                <div className={styles.body}>
                  <div>
                    <Badge variant="primary" style={{ marginBottom: "0.5rem" }}>
                      {course.category}
                    </Badge>
                    <h2 className={styles.title}>{course.courseName}</h2>
                  </div>

                  <div className={styles.meta}>
                    <span className={styles.metaItem}>
                      <User size={13} /> {course.instructor || "Instructor"}
                    </span>
                    <span className={styles.metaItem}>
                      <Clock size={13} /> {course.duration}
                    </span>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                    <StarRating value={course.rating} size={14} />
                    <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                      ({Number(course.rating || 0).toFixed(1)})
                    </span>
                  </div>

                  <div className={styles.progressBox}>
                    <div className={styles.progressTop}>
                      <span className={styles.progressLabel}>
                        {getProgressLabel(enrollment.progress)}
                      </span>
                      <span className={`${styles.progressPct} tabular-nums`}>
                        {enrollment.progress || 0}%
                      </span>
                    </div>
                    <ProgressBar value={enrollment.progress || 0} />

                    <div className={styles.progressControls}>
                      <label htmlFor={`prog-${course._id}`} className="sr-only">
                        Update progress for {course.courseName}
                      </label>
                      <select
                        id={`prog-${course._id}`}
                        value={enrollment.progress || 0}
                        disabled={isUpdating}
                        onChange={(e) => handleProgressUpdate(course._id, e.target.value)}
                        className={uiStyles.fieldSelect}
                        style={{ height: 36, fontSize: "0.82rem" }}
                      >
                        {!PROGRESS_OPTIONS.includes(enrollment.progress || 0) && (
                          <option value={enrollment.progress}>{enrollment.progress}%</option>
                        )}
                        {PROGRESS_OPTIONS.map((val) => (
                          <option key={val} value={val}>
                            {val === 100 ? "100% — Mark Completed" : `Set progress to ${val}%`}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className={styles.dates}>
                    <span>Started {formatDate(enrollment.startedAt)}</span>
                    <span>Updated {formatDate(enrollment.updatedAt)}</span>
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
                          Continue <ExternalLink size={14} />
                        </Button>
                      </a>
                    )}
                    <Link to={`/app/courses/${course._id}`} style={{ flex: 1 }}>
                      <Button variant="secondary" size="sm" fullWidth>
                        View Details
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
