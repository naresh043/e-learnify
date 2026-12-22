import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Lock, AlertTriangle, Sun, Moon } from "lucide-react";
import { userAPI } from "../../services/api";
import { getErrorMessage } from "../../config/axiosConfig";
import { addAuth } from "../../store/slices/authSlice";
import { addUser } from "../../store/slices/userSlice";
import { removeExistedEnrolls } from "../../store/slices/enrolledCoursesSlice";
import { useTheme } from "../../context/ThemeContext";
import { Button, Breadcrumbs, Modal, uiStyles } from "../../components/ui";
import styles from "../../styles/profile/accountSettings.module.css";

export default function AccountSettings() {
  const userData = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updatingPwd, setUpdatingPwd] = useState(false);

  const [emailConfirm, setEmailConfirm] = useState("");
  const [confirmModal, setConfirmModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isLocalUser = userData?.provider !== "google";
  const isEmailMatch =
    Boolean(userData?.email) &&
    emailConfirm.trim().toLowerCase() === userData.email.toLowerCase();

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (isLocalUser && !currentPassword) {
      toast.error("Please enter your current password.");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    setUpdatingPwd(true);
    try {
      await userAPI.changePassword({
        currentPassword: currentPassword || undefined,
        newPassword,
      });
      toast.success("Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update password."));
    } finally {
      setUpdatingPwd(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await userAPI.deleteAccount();
      dispatch(addAuth(false));
      dispatch(addUser(null));
      dispatch(removeExistedEnrolls());
      setConfirmModal(false);
      toast.success("Your account has been permanently deleted.");
      navigate("/signup", { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to delete account."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className={styles.stack}>
      <Breadcrumbs
        items={[
          { label: "Dashboard", to: "/app" },
          { label: "Profile", to: "/app/me" },
          { label: "Settings" },
        ]}
      />

      <div className="page-header" style={{ marginBottom: "0.5rem" }}>
        <div>
          <h1 className="page-title">Account Settings</h1>
          <p className="page-subtitle">
            Manage appearance preferences, password security, and account lifecycle.
          </p>
        </div>
      </div>

      {/* Appearance */}
      <section className={styles.card}>
        <div className={styles.themeRow}>
          <div>
            <h2 className={styles.cardTitle}>
              {theme === "dark" ? <Moon size={18} /> : <Sun size={18} />} Appearance
            </h2>
            <p className={styles.cardDesc} style={{ marginTop: 4 }}>
              Currently using <strong>{theme === "dark" ? "Dark" : "Light"}</strong> mode.
            </p>
          </div>
          <Button variant="secondary" onClick={toggleTheme}>
            Switch to {theme === "dark" ? "Light" : "Dark"} Mode
          </Button>
        </div>
      </section>

      {/* Password */}
      <section className={styles.card}>
        <div>
          <h2 className={styles.cardTitle}>
            <Lock size={18} /> Change Password
          </h2>
          <p className={styles.cardDesc} style={{ marginTop: 4 }}>
            {isLocalUser
              ? "Confirm your current password and choose a new password of at least 6 characters."
              : "Set a password if you would also like to sign in with email and password."}
          </p>
        </div>

        <form className={styles.form} onSubmit={handlePasswordSubmit}>
          {isLocalUser && (
            <div className={uiStyles.fieldGroup}>
              <label htmlFor="pwd-current" className={uiStyles.fieldLabel}>
                Current Password
              </label>
              <input
                id="pwd-current"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={uiStyles.fieldInput}
                required
              />
            </div>
          )}

          <div className={uiStyles.fieldGroup}>
            <label htmlFor="pwd-new" className={uiStyles.fieldLabel}>
              New Password
            </label>
            <input
              id="pwd-new"
              type="password"
              autoComplete="new-password"
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={uiStyles.fieldInput}
              required
            />
          </div>

          <div className={uiStyles.fieldGroup}>
            <label htmlFor="pwd-confirm" className={uiStyles.fieldLabel}>
              Confirm New Password
            </label>
            <input
              id="pwd-confirm"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={uiStyles.fieldInput}
              required
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            loading={updatingPwd}
            style={{ width: "fit-content" }}
          >
            Update Password
          </Button>
        </form>
      </section>

      {/* Danger Zone */}
      <section className={`${styles.card} ${styles.dangerCard}`}>
        <div>
          <h2 className={`${styles.cardTitle} ${styles.dangerTitle}`}>
            <AlertTriangle size={18} /> Danger Zone
          </h2>
          <p className={styles.cardDesc} style={{ marginTop: 4 }}>
            Deleting your account permanently removes your profile, course enrollments,
            and payment receipts. This action cannot be undone.
          </p>
        </div>

        <div className={uiStyles.fieldGroup}>
          <label htmlFor="delete-email" className={uiStyles.fieldLabel}>
            Type <strong>{userData?.email}</strong> to confirm
          </label>
          <input
            id="delete-email"
            type="email"
            placeholder="Enter your email address"
            value={emailConfirm}
            onChange={(e) => setEmailConfirm(e.target.value)}
            className={uiStyles.fieldInput}
          />
        </div>

        <Button
          variant="danger"
          disabled={!isEmailMatch}
          onClick={() => setConfirmModal(true)}
          style={{ width: "fit-content" }}
        >
          Delete My Account
        </Button>
      </section>

      <Modal
        open={confirmModal}
        onClose={() => setConfirmModal(false)}
        title="Confirm Account Deletion"
        maxWidth={440}
      >
        <p style={{ fontSize: "0.92rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
          Are you completely sure you want to delete <strong>{userData?.email}</strong>?
          All enrollments and stored payment receipts will be permanently removed.
        </p>
        <div style={{ display: "flex", gap: "0.65rem", marginTop: "1.25rem", justifyContent: "flex-end" }}>
          <Button variant="secondary" onClick={() => setConfirmModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" loading={deleting} onClick={handleDeleteAccount}>
            Yes, Delete Account
          </Button>
        </div>
      </Modal>
    </div>
  );
}
