import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  CheckCircle2,
  Clock,
  ExternalLink,
  Layers,
  Star,
  User,
  Users,
  MessageSquarePlus,
} from "lucide-react";
import { coursesAPI, enrollmentAPI, paymentAPI, userAPI } from "../../services/api";
import { getErrorMessage } from "../../config/axiosConfig";
import { DEFAULT_AVATAR, FALLBACK_COURSE_IMAGE, RAZORPAY_KEY_ID } from "../../config/constants";
import { formatCurrency, formatDate } from "../../utils/formatters";
import { downloadReceipt } from "../../utils/downloadReceipt";
import { addExistedEnrolls } from "../../store/slices/enrolledCoursesSlice";
import { addUser } from "../../store/slices/userSlice";
import { useAuth } from "../../hooks/useAuth";
import PaymentSuccessPopup from "../../components/payment/PaymentSuccess";
import {
  Button,
  Badge,
  Breadcrumbs,
  Skeleton,
  ErrorState,
  EmptyState,
  StarRating,
  uiStyles,
} from "../../components/ui";
import styles from "../../styles/courses/courseDetail.module.css";

export default function CourseDetail({ isPublic = false }) {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuth } = useAuth();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [receipt, setReceipt] = useState(null);

  // Review form state
  const [rating, setRating] = useState(5);
  const [difficultyLevel, setDifficultyLevel] = useState("Beginner");
  const [feedback, setFeedback] = useState("");
  const [suggestions, setSuggestions] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadCourse = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const courseRes = await coursesAPI.getById(courseId);
      setCourse(courseRes.data?.data || null);

      if (isAuth) {
        const [enrolledRes, completedRes, savedRes] = await Promise.all([
          enrollmentAPI.getEnrolled(),
          enrollmentAPI.getCompleted(),
          userAPI.getSavedCourses(),
        ]);

        const activeList = enrolledRes.data?.data || [];
        const completedList = completedRes.data?.data || [];
        const savedList = savedRes.data?.data || [];

        dispatch(addExistedEnrolls(activeList));
        setIsEnrolled(
          activeList.some((item) => item?.course?._id === courseId) ||
            completedList.some((item) => item?._id === courseId)
        );
        setIsSaved(savedList.some((item) => item?._id === courseId));
      }
    } catch (err) {
      setError(getErrorMessage(err, "Could not load this course."));
    } finally {
      setLoading(false);
    }
  }, [courseId, isAuth, dispatch]);

  useEffect(() => {
    if (courseId) loadCourse();
  }, [courseId, loadCourse]);

  const refreshProfile = async () => {
    const res = await userAPI.getProfile();
    if (res.data?.data) dispatch(addUser(res.data.data));
  };

  const handleToggleBookmark = async () => {
    if (!isAuth) {
      navigate("/login");
      return;
    }
    try {
      if (isSaved) {
        await userAPI.unsaveCourse(courseId);
        setIsSaved(false);
        toast.success("Removed from saved courses.");
      } else {
        await userAPI.saveCourse(courseId);
        setIsSaved(true);
        toast.success("Saved to bookmarks.");
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update bookmark."));
    }
  };

  const handleFreeEnroll = async () => {
    if (!isAuth) {
      navigate("/login");
      return;
    }
    setActionLoading(true);
    try {
      await enrollmentAPI.enroll(course._id);
      setIsEnrolled(true);
      await refreshProfile();
      toast.success("Enrolled successfully! Added to My Learning.");
    } catch (err) {
      if (err.response?.status === 409) {
        setIsEnrolled(true);
        toast.info("You are already enrolled in this course.");
      } else {
        toast.error(getErrorMessage(err, "Enrollment failed."));
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handlePaidEnroll = async () => {
    if (!isAuth) {
      navigate("/login");
      return;
    }
    if (!window.Razorpay) {
      toast.error("Payment checkout script failed to load. Please refresh and try again.");
      return;
    }

    setActionLoading(true);
    try {
      const orderRes = await paymentAPI.createOrder(course._id);
      const order = orderRes.data;

      const options = {
        key: order.keyId || RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "E-Tech Learning",
        description: course.courseName,
        order_id: order.id,
        handler: async (response) => {
          try {
            const verifyRes = await paymentAPI.verifyPayment({
              ...response,
              courseId: course._id,
            });
            if (verifyRes.data?.success) {
              setIsEnrolled(true);
              await refreshProfile();
              setReceipt(verifyRes.data.receipt || null);
              setShowReceipt(true);
              toast.success("Payment verified! You are enrolled.");
            }
          } catch (verifyErr) {
            toast.error(getErrorMessage(verifyErr, "Payment verification failed."));
          }
        },
        theme: { color: "#4f46e5" },
      };

      const razor = new window.Razorpay(options);
      razor.on("payment.failed", (evt) => {
        toast.error(evt?.error?.description || "Payment failed. Please try again.");
      });
      razor.open();
    } catch (err) {
      toast.error(getErrorMessage(err, "Unable to initiate payment."));
    } finally {
      setActionLoading(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuth) {
      navigate("/login");
      return;
    }
    if (feedback.trim().length < 5) {
      toast.error("Please write at least 5 characters of feedback.");
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await coursesAPI.submitReview(course._id, {
        rating,
        difficultyLevel,
        feedback: feedback.trim(),
        suggestions: suggestions.trim(),
      });
      const updated = res.data?.data;
      if (updated) {
        setCourse((prev) => ({
          ...prev,
          reviews: updated.reviews,
          rating: updated.rating,
          reviewsCount: updated.reviewsCount,
        }));
      }
      setFeedback("");
      setSuggestions("");
      setRating(5);
      toast.success("Thank you for sharing your review!");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not submit review."));
    } finally {
      setSubmittingReview(false);
    }
  };

  const coursesBase = isPublic && !isAuth ? "/courses" : "/app/courses";

  if (loading) {
    return (
      <div className={isPublic ? styles.publicWrap : ""}>
        <Skeleton height={240} radius={20} />
        <div className={styles.grid} style={{ marginTop: "1.5rem" }}>
          <Skeleton height={360} radius={16} />
          <Skeleton height={400} radius={16} />
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className={isPublic ? styles.publicWrap : ""}>
        <ErrorState
          title="Course not found"
          description={error || "We couldn't find the requested course."}
          onRetry={loadCourse}
          action={
            <Link to={coursesBase}>
              <Button variant="secondary">Back to Courses</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const isFree = !course.price || Number(course.price) <= 0;

  return (
    <div className={isPublic ? styles.publicWrap : ""}>
      <Breadcrumbs
        items={[
          { label: isAuth ? "Dashboard" : "Home", to: isAuth ? "/app" : "/" },
          { label: "Courses", to: coursesBase },
          { label: course.courseName },
        ]}
      />

      {/* Hero */}
      <section className={styles.hero}>
        <img
          src={course.courseLogo || FALLBACK_COURSE_IMAGE}
          alt=""
          className={styles.heroBg}
          aria-hidden="true"
        />
        <div className={styles.heroContent}>
          <div className={styles.badges}>
            <Badge variant="primary">{course.category}</Badge>
            <Badge variant="neutral">{course.courseLevel || "All Levels"}</Badge>
            {course.completionCertificate && (
              <Badge variant="accent">
                <Award size={12} /> Certificate Included
              </Badge>
            )}
          </div>
          <h1 className={styles.heroTitle}>{course.courseName}</h1>
          <div className={styles.heroMeta}>
            <span className={styles.metaItem}>
              <User size={15} /> {course.instructor || "Expert Instructor"}
            </span>
            <span className={styles.metaItem}>
              <Clock size={15} /> {course.duration}
            </span>
            <span className={styles.metaItem}>
              <Star size={15} fill="#f59e0b" color="#f59e0b" />
              <strong>{Number(course.rating || 0).toFixed(1)}</strong>
              <span style={{ opacity: 0.78 }}>({course.reviewsCount || 0} reviews)</span>
            </span>
            {course.enrolledCount > 0 && (
              <span className={styles.metaItem}>
                <Users size={15} /> {course.enrolledCount} enrolled
              </span>
            )}
          </div>
        </div>
      </section>

      <div className={styles.grid}>
        {/* Left Details */}
        <div className={styles.leftCol}>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>About this course</h2>
            <p className={styles.description}>{course.description}</p>
          </section>

          {course.keyTakeaways?.length > 0 && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>What you&apos;ll learn</h2>
              <div className={styles.listGrid}>
                {course.keyTakeaways.map((item, i) => (
                  <div key={i} className={styles.checkItem}>
                    <CheckCircle2
                      size={18}
                      color="var(--success)"
                      style={{ flexShrink: 0, marginTop: 1 }}
                    />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {course.preRequirements?.length > 0 && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Prerequisites</h2>
              <div className={styles.listGrid}>
                {course.preRequirements.map((item, i) => (
                  <div key={i} className={styles.checkItem}>
                    <Layers
                      size={17}
                      color="var(--primary)"
                      style={{ flexShrink: 0, marginTop: 2 }}
                    />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Reviews */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>
              Reviews ({course.reviews?.length || 0})
            </h2>

            {isAuth && (
              <form className={styles.reviewForm} onSubmit={handleSubmitReview}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontWeight: 700 }}>
                  <MessageSquarePlus size={18} color="var(--primary)" /> Share your feedback
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "1.25rem", alignItems: "center" }}>
                  <div className={uiStyles.fieldGroup}>
                    <span className={uiStyles.fieldLabel}>Your rating</span>
                    <StarRating value={rating} size={20} onChange={setRating} label="Your rating" />
                  </div>

                  <div className={uiStyles.fieldGroup} style={{ minWidth: 180 }}>
                    <label htmlFor="review-difficulty" className={uiStyles.fieldLabel}>
                      Perceived difficulty
                    </label>
                    <select
                      id="review-difficulty"
                      value={difficultyLevel}
                      onChange={(e) => setDifficultyLevel(e.target.value)}
                      className={uiStyles.fieldSelect}
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                </div>

                <div className={uiStyles.fieldGroup}>
                  <label htmlFor="review-feedback" className={uiStyles.fieldLabel}>
                    Feedback
                  </label>
                  <textarea
                    id="review-feedback"
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="What stood out about this course?"
                    className={uiStyles.fieldTextarea}
                    required
                  />
                </div>

                <div className={uiStyles.fieldGroup}>
                  <label htmlFor="review-suggestions" className={uiStyles.fieldLabel}>
                    Suggestions (optional)
                  </label>
                  <input
                    id="review-suggestions"
                    type="text"
                    value={suggestions}
                    onChange={(e) => setSuggestions(e.target.value)}
                    placeholder="Any improvements you'd recommend?"
                    className={uiStyles.fieldInput}
                  />
                </div>

                <Button type="submit" variant="primary" size="sm" loading={submittingReview} style={{ width: "fit-content" }}>
                  Submit Review
                </Button>
              </form>
            )}

            {course.reviews?.length > 0 ? (
              <div className={styles.reviewsList}>
                {[...course.reviews].reverse().map((rev, i) => (
                  <article key={rev._id || i} className={styles.reviewItem}>
                    <div className={styles.reviewHead}>
                      <div className={styles.reviewAuthorRow}>
                        <img
                          src={rev.image || DEFAULT_AVATAR}
                          alt={rev.name}
                          className={styles.reviewAvatar}
                          onError={(e) => {
                            e.currentTarget.src = DEFAULT_AVATAR;
                          }}
                        />
                        <div>
                          <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{rev.name}</div>
                          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                            {formatDate(rev.date)} · {rev.difficultyLevel || "All Levels"}
                          </div>
                        </div>
                      </div>
                      <StarRating value={rev.rating} size={14} />
                    </div>
                    <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                      {rev.feedback}
                    </p>
                    {rev.suggestions && (
                      <p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
                        <strong>Suggestion:</strong> {rev.suggestions}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No reviews yet"
                description="Be the first learner to share feedback on this course."
              />
            )}
          </section>
        </div>

        {/* Right Sticky Action Card */}
        <aside className={styles.sideCard}>
          <img
            src={course.courseLogo || FALLBACK_COURSE_IMAGE}
            alt={course.courseName}
            className={styles.previewImg}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_COURSE_IMAGE;
            }}
          />
          <div className={styles.sideBody}>
            <div className={styles.priceRow}>
              <span className={`${styles.price} tabular-nums ${isFree ? styles.priceFree : ""}`}>
                {formatCurrency(course.price)}
              </span>
              <Badge variant={isEnrolled ? "success" : isFree ? "accent" : "primary"}>
                {isEnrolled ? "Enrolled" : isFree ? "Free Access" : "One-time"}
              </Badge>
            </div>

            <div className={styles.features}>
              <div className={styles.featureRow}>
                <Clock size={16} color="var(--primary)" /> {course.duration} of learning
              </div>
              <div className={styles.featureRow}>
                <Layers size={16} color="var(--primary)" /> Level: {course.courseLevel}
              </div>
              <div className={styles.featureRow}>
                <Users size={16} color="var(--primary)" /> Self-paced lifetime access
              </div>
              {course.completionCertificate && (
                <div className={styles.featureRow}>
                  <Award size={16} color="var(--accent)" /> Completion certificate included
                </div>
              )}
            </div>

            <div className={styles.sideActions}>
              {isEnrolled ? (
                <>
                  {course.courseLink && (
                    <a href={course.courseLink} target="_blank" rel="noopener noreferrer">
                      <Button variant="accent" fullWidth>
                        Open Course <ExternalLink size={16} />
                      </Button>
                    </a>
                  )}
                  <Link to="/app/enrolledcourses">
                    <Button variant="primary" fullWidth>
                      Track in My Learning <ArrowRight size={16} />
                    </Button>
                  </Link>
                </>
              ) : (
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={actionLoading}
                  onClick={isFree ? handleFreeEnroll : handlePaidEnroll}
                >
                  {isFree
                    ? "Enroll for Free"
                    : `Pay ${formatCurrency(course.price)} & Enroll`}
                  <ArrowRight size={17} />
                </Button>
              )}

              <Button variant="secondary" fullWidth onClick={handleToggleBookmark}>
                <Bookmark size={16} fill={isSaved ? "currentColor" : "none"} />
                {isSaved ? "Saved in Bookmarks" : "Save for Later"}
              </Button>

              <Link to={coursesBase}>
                <Button variant="ghost" fullWidth>
                  <ArrowLeft size={16} /> Back to Courses
                </Button>
              </Link>
            </div>
          </div>
        </aside>
      </div>

      <PaymentSuccessPopup
        open={showReceipt}
        receipt={receipt}
        onClose={() => setShowReceipt(false)}
        onDashboard={() => {
          setShowReceipt(false);
          navigate("/app/enrolledcourses");
        }}
        onDownload={() => downloadReceipt(receipt)}
      />
    </div>
  );
}
