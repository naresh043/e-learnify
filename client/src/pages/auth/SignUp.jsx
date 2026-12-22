import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { BookOpen, User, Mail, Lock, Eye, EyeOff, CheckCircle2, ArrowRight } from "lucide-react";
import { authAPI } from "../../services/api";
import { getErrorMessage } from "../../config/axiosConfig";
import { addUser } from "../../store/slices/userSlice";
import { addAuth } from "../../store/slices/authSlice";
import { Button, uiStyles } from "../../components/ui";
import styles from "../../styles/auth/auth.module.css";

export default function SignUp() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const name = values.name.trim();
    const email = values.email.trim();

    if (name.length < 2) {
      setFormError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (values.password.length < 6) {
      setFormError("Password must be at least 6 characters long.");
      return;
    }
    if (values.password !== values.confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await authAPI.register({
        name,
        email,
        password: values.password,
      });

      dispatch(addAuth(true));
      dispatch(addUser(response.data?.data || null));
      toast.success("Account created! Welcome to E-Tech.");
      navigate("/app", { replace: true });
    } catch (error) {
      const message = getErrorMessage(error, "Could not create account.");
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <aside className={styles.brandPanel} aria-hidden="true">
        <Link to="/" className={styles.brandLogo}>
          <span className={styles.brandMark}>
            <BookOpen size={19} />
          </span>
          E-Tech
        </Link>

        <div className={styles.panelCopy}>
          <h1 className={styles.panelTitle}>Start building real engineering skills.</h1>
          <p className={styles.panelDesc}>
            Create your free learner account to enroll in courses, save bookmarks,
            track progress charts, and follow curated developer roadmaps.
          </p>
          <div className={styles.panelPoints}>
            <div className={styles.panelPoint}>
              <CheckCircle2 size={17} color="#2dd4bf" /> Free account with instant access
            </div>
            <div className={styles.panelPoint}>
              <CheckCircle2 size={17} color="#2dd4bf" /> Track progress across every course
            </div>
            <div className={styles.panelPoint}>
              <CheckCircle2 size={17} color="#2dd4bf" /> Leave reviews & bookmark resources
            </div>
          </div>
        </div>

        <span className={styles.panelFooter}>E-Tech Modern E-Learning Platform</span>
      </aside>

      <main className={styles.formPanel}>
        <div className={styles.topBar}>
          <Link to="/" className={styles.mobileBrand}>
            <span className={styles.brandMark} style={{ width: 32, height: 32 }}>
              <BookOpen size={16} />
            </span>
            E-Tech
          </Link>
          <Link to="/" className={styles.backLink}>
            ← Back to home
          </Link>
        </div>

        <div className={styles.card}>
          <h2 className={styles.title}>Create account</h2>
          <p className={styles.subtitle}>Get started with your personal learning workspace.</p>

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <div className={uiStyles.fieldGroup}>
              <label htmlFor="signup-name" className={uiStyles.fieldLabel}>
                Full name
              </label>
              <div className={styles.inputWrap}>
                <User size={16} className={styles.inputIcon} aria-hidden="true" />
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Alex Johnson"
                  required
                  value={values.name}
                  onChange={(e) => setValues((p) => ({ ...p, name: e.target.value }))}
                  className={`${uiStyles.fieldInput} ${styles.inputWithIcon}`}
                />
              </div>
            </div>

            <div className={uiStyles.fieldGroup}>
              <label htmlFor="signup-email" className={uiStyles.fieldLabel}>
                Email address
              </label>
              <div className={styles.inputWrap}>
                <Mail size={16} className={styles.inputIcon} aria-hidden="true" />
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                  value={values.email}
                  onChange={(e) => setValues((p) => ({ ...p, email: e.target.value }))}
                  className={`${uiStyles.fieldInput} ${styles.inputWithIcon}`}
                />
              </div>
            </div>

            <div className={uiStyles.fieldGroup}>
              <label htmlFor="signup-password" className={uiStyles.fieldLabel}>
                Password
              </label>
              <div className={styles.inputWrap}>
                <Lock size={16} className={styles.inputIcon} aria-hidden="true" />
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  minLength={6}
                  required
                  value={values.password}
                  onChange={(e) => setValues((p) => ({ ...p, password: e.target.value }))}
                  className={`${uiStyles.fieldInput} ${styles.inputWithIcon} ${styles.inputWithToggle}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className={styles.eyeBtn}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className={uiStyles.fieldGroup}>
              <label htmlFor="signup-confirm" className={uiStyles.fieldLabel}>
                Confirm password
              </label>
              <div className={styles.inputWrap}>
                <Lock size={16} className={styles.inputIcon} aria-hidden="true" />
                <input
                  id="signup-confirm"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Repeat your password"
                  required
                  value={values.confirmPassword}
                  onChange={(e) =>
                    setValues((p) => ({ ...p, confirmPassword: e.target.value }))
                  }
                  className={`${uiStyles.fieldInput} ${styles.inputWithIcon}`}
                />
              </div>
            </div>

            {formError && (
              <p className={uiStyles.fieldError} role="alert">
                {formError}
              </p>
            )}

            <Button type="submit" variant="primary" size="md" fullWidth loading={submitting}>
              Create Account <ArrowRight size={16} />
            </Button>
          </form>

          <p className={styles.switchText}>
            Already have an account?{" "}
            <Link to="/login" className={styles.switchLink}>
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
