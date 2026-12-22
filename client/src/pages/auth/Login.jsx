import { useState, useEffect, useCallback, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { BookOpen, Mail, Lock, Eye, EyeOff, CheckCircle2, ArrowRight, UserCheck } from "lucide-react";
import { authAPI } from "../../services/api";
import { getErrorMessage } from "../../config/axiosConfig";
import { GOOGLE_CLIENT_ID } from "../../config/constants";
import { addUser } from "../../store/slices/userSlice";
import { addAuth } from "../../store/slices/authSlice";
import { Button, uiStyles } from "../../components/ui";
import styles from "../../styles/auth/auth.module.css";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const googleRef = useRef(null);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const completeSignIn = useCallback(
    async (userData) => {
      if (userData) {
        dispatch(addAuth(true));
        dispatch(addUser(userData));
      } else {
        const res = await authAPI.me();
        dispatch(addAuth(Boolean(res.data?.authenticated)));
        dispatch(addUser(res.data?.user || null));
      }
      navigate("/app", { replace: true });
    },
    [dispatch, navigate]
  );

  const handleGoogleLogin = useCallback(
    async (response) => {
      try {
        const res = await authAPI.googleLogin(response.credential);
        toast.success("Signed in with Google!");
        await completeSignIn(res.data?.data);
      } catch (err) {
        toast.error(getErrorMessage(err, "Google sign-in failed."));
      }
    },
    [completeSignIn]
  );

  useEffect(() => {
    let attempts = 0;
    const initGoogle = () => {
      if (window.google?.accounts?.id && googleRef.current) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleLogin,
        });
        googleRef.current.innerHTML = "";
        window.google.accounts.id.renderButton(googleRef.current, {
          theme: "outline",
          size: "large",
          shape: "rectangular",
          width: 320,
        });
        return true;
      }
      return false;
    };

    if (initGoogle()) return undefined;
    const timer = setInterval(() => {
      attempts += 1;
      if (initGoogle() || attempts >= 15) {
        clearInterval(timer);
      }
    }, 300);

    return () => clearInterval(timer);
  }, [handleGoogleLogin]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      toast.error("Please enter your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await authAPI.login({
        email: form.email.trim(),
        password: form.password,
      });
      toast.success("Welcome back!");
      await completeSignIn(res.data?.data);
    } catch (error) {
      toast.error(getErrorMessage(error, "Invalid email or password."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGuestLogin = async () => {
    setGuestLoading(true);
    try {
      const res = await authAPI.login({
        email: import.meta.env.VITE_GUEST_EMAIL || "guest@example.com",
        password: import.meta.env.VITE_GUEST_PASSWORD || "Guest@143",
      });
      toast.success("Signed in with demo guest account.");
      await completeSignIn(res.data?.data);
    } catch (error) {
      toast.error(getErrorMessage(error, "Guest demo account is unavailable."));
    } finally {
      setGuestLoading(false);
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
          <h1 className={styles.panelTitle}>Pick up right where you left off.</h1>
          <p className={styles.panelDesc}>
            Access your enrolled courses, milestone progress analytics, bookmarked
            paths, and downloadable payment receipts in one focused workspace.
          </p>
          <div className={styles.panelPoints}>
            <div className={styles.panelPoint}>
              <CheckCircle2 size={17} color="#2dd4bf" /> Real-time course progress tracking
            </div>
            <div className={styles.panelPoint}>
              <CheckCircle2 size={17} color="#2dd4bf" /> Structured developer roadmaps
            </div>
            <div className={styles.panelPoint}>
              <CheckCircle2 size={17} color="#2dd4bf" /> HttpOnly JWT & Google Sign-In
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
          <h2 className={styles.title}>Sign in</h2>
          <p className={styles.subtitle}>Enter your credentials to access your dashboard.</p>

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <div className={uiStyles.fieldGroup}>
              <label htmlFor="login-email" className={uiStyles.fieldLabel}>
                Email address
              </label>
              <div className={styles.inputWrap}>
                <Mail size={16} className={styles.inputIcon} aria-hidden="true" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  className={`${uiStyles.fieldInput} ${styles.inputWithIcon}`}
                />
              </div>
            </div>

            <div className={uiStyles.fieldGroup}>
              <label htmlFor="login-password" className={uiStyles.fieldLabel}>
                Password
              </label>
              <div className={styles.inputWrap}>
                <Lock size={16} className={styles.inputIcon} aria-hidden="true" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  minLength={6}
                  required
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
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

            <Button type="submit" variant="primary" size="md" fullWidth loading={submitting}>
              Sign In <ArrowRight size={16} />
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="md"
              fullWidth
              loading={guestLoading}
              onClick={handleGuestLogin}
            >
              <UserCheck size={16} /> Try Demo (Guest Mode)
            </Button>
          </form>

          <div className={styles.divider}>or continue with</div>
          <div className={styles.googleWrap} ref={googleRef} />

          <p className={styles.switchText}>
            New to E-Tech?{" "}
            <Link to="/signup" className={styles.switchLink}>
              Create an account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
