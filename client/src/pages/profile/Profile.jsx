import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { format, isValid } from "date-fns";
import {
  BookOpen,
  CheckCircle2,
  Award,
  Clock,
  Edit3,
  Save,
  X,
  Plus,
  Mail,
  Briefcase,
  Trash2,
} from "lucide-react";
import { userAPI } from "../../services/api";
import { getErrorMessage } from "../../config/axiosConfig";
import { DEFAULT_AVATAR } from "../../config/constants";
import { addUser } from "../../store/slices/userSlice";
import { formatDate } from "../../utils/formatters";
import { Button, Badge, Skeleton, uiStyles } from "../../components/ui";
import styles from "../../styles/profile/profile.module.css";

const toInputDate = (value) => {
  if (!value) return "";
  const d = new Date(value);
  return isValid(d) ? format(d, "yyyy-MM-dd") : "";
};

const buildDraft = (user) => ({
  name: user?.name || "",
  avatar: user?.avatar || "",
  phone: user?.phone || "",
  location: user?.location || "",
  bio: user?.bio || "",
  dateOfBirth: toInputDate(user?.dateOfBirth),
  gender: user?.gender || "",
  profession: user?.profession || "",
  experience: user?.experience || "",
  interests: Array.isArray(user?.interests) ? [...user.interests] : [],
  socialLinks: {
    linkedin: user?.socialLinks?.linkedin || "",
    github: user?.socialLinks?.github || "",
    twitter: user?.socialLinks?.twitter || "",
  },
});

export default function Profile() {
  const userData = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState(() => buildDraft(userData));

  useEffect(() => {
    if (userData && !isEditing) {
      setDraft(buildDraft(userData));
    }
  }, [userData, isEditing]);

  if (!userData) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <Skeleton height={160} radius={20} />
        <Skeleton height={260} radius={16} />
      </div>
    );
  }

  const handleSave = async () => {
    if (!draft.name.trim() || draft.name.trim().length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }

    const payload = {
      name: draft.name.trim(),
      avatar: draft.avatar.trim(),
      phone: draft.phone.trim(),
      location: draft.location.trim(),
      bio: draft.bio.trim(),
      dateOfBirth: draft.dateOfBirth || null,
      gender: draft.gender,
      profession: draft.profession.trim(),
      experience: draft.experience.trim(),
      interests: draft.interests.map((i) => i.trim()).filter(Boolean),
      socialLinks: {
        linkedin: draft.socialLinks.linkedin.trim(),
        github: draft.socialLinks.github.trim(),
        twitter: draft.socialLinks.twitter.trim(),
      },
    };

    if (!payload.avatar) delete payload.avatar;

    setSaving(true);
    try {
      const res = await userAPI.updateProfile(userData._id, payload);
      const updatedUser = res.data?.data;
      if (updatedUser) {
        dispatch(addUser(updatedUser));
        setDraft(buildDraft(updatedUser));
      }
      setIsEditing(false);
      toast.success("Profile updated successfully.");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to save profile changes."));
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setDraft(buildDraft(userData));
    setIsEditing(false);
  };

  return (
    <div>
      {/* Profile Banner */}
      <section className={styles.banner}>
        <div className={styles.identity}>
          <img
            src={userData.avatar || DEFAULT_AVATAR}
            alt={userData.name}
            className={styles.avatar}
            onError={(e) => {
              e.currentTarget.src = DEFAULT_AVATAR;
            }}
          />
          <div>
            <h1 className={styles.name}>{userData.name}</h1>
            <div className={styles.metaRow}>
              <span className={styles.metaItem}>
                <Mail size={14} /> {userData.email}
              </span>
              {userData.profession && (
                <span className={styles.metaItem}>
                  <Briefcase size={14} /> {userData.profession}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className={styles.bannerActions}>
          {isEditing ? (
            <>
              <Button variant="primary" size="sm" loading={saving} onClick={handleSave}>
                <Save size={15} /> Save Changes
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleCancel}
                style={{
                  background: "rgba(255,255,255,0.1)",
                  borderColor: "rgba(255,255,255,0.28)",
                  color: "#ffffff",
                }}
              >
                <X size={15} /> Cancel
              </Button>
            </>
          ) : (
            <Button variant="primary" size="sm" onClick={() => setIsEditing(true)}>
              <Edit3 size={15} /> Edit Profile
            </Button>
          )}
        </div>
      </section>

      {/* Stats */}
      <section className={styles.statsGrid} aria-label="Profile statistics">
        <Link to="/app/enrolledcourses" className={styles.statCard}>
          <span className={styles.statIcon}>
            <BookOpen size={19} />
          </span>
          <div>
            <div className={`${styles.statVal} tabular-nums`}>
              {userData.stats?.coursesEnrolled || 0}
            </div>
            <div className={styles.statLabel}>Active Enrolled</div>
          </div>
        </Link>

        <Link to="/app/me/coursescompleted" className={styles.statCard}>
          <span className={styles.statIcon} style={{ background: "var(--success-soft)", color: "var(--success)" }}>
            <CheckCircle2 size={19} />
          </span>
          <div>
            <div className={`${styles.statVal} tabular-nums`}>
              {userData.stats?.coursesCompleted || 0}
            </div>
            <div className={styles.statLabel}>Completed</div>
          </div>
        </Link>

        <div className={styles.statCard}>
          <span className={styles.statIcon} style={{ background: "var(--accent-soft)", color: "var(--accent)" }}>
            <Award size={19} />
          </span>
          <div>
            <div className={`${styles.statVal} tabular-nums`}>
              {userData.stats?.certificatesEarned || 0}
            </div>
            <div className={styles.statLabel}>Certificates</div>
          </div>
        </div>

        <div className={styles.statCard}>
          <span className={styles.statIcon} style={{ background: "var(--warning-soft)", color: "var(--warning)" }}>
            <Clock size={19} />
          </span>
          <div>
            <div className={`${styles.statVal} tabular-nums`}>
              {userData.stats?.studyHours || 0}
            </div>
            <div className={styles.statLabel}>Study Hours</div>
          </div>
        </div>
      </section>

      {/* Details */}
      <div className={styles.sections}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Personal Information</h2>
          <div className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <label className={styles.infoLabel} htmlFor="prof-name">Full Name</label>
              {isEditing ? (
                <input
                  id="prof-name"
                  className={uiStyles.fieldInput}
                  value={draft.name}
                  onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                />
              ) : (
                <div className={styles.infoVal}>{userData.name || "—"}</div>
              )}
            </div>

            <div className={styles.infoItem}>
              <label className={styles.infoLabel} htmlFor="prof-profession">Profession</label>
              {isEditing ? (
                <input
                  id="prof-profession"
                  className={uiStyles.fieldInput}
                  value={draft.profession}
                  placeholder="e.g. Frontend Developer"
                  onChange={(e) => setDraft((d) => ({ ...d, profession: e.target.value }))}
                />
              ) : (
                <div className={styles.infoVal}>{userData.profession || "Not provided"}</div>
              )}
            </div>

            <div className={styles.infoItem}>
              <label className={styles.infoLabel} htmlFor="prof-phone">Phone</label>
              {isEditing ? (
                <input
                  id="prof-phone"
                  type="tel"
                  className={uiStyles.fieldInput}
                  value={draft.phone}
                  onChange={(e) => setDraft((d) => ({ ...d, phone: e.target.value }))}
                />
              ) : (
                <div className={styles.infoVal}>{userData.phone || "Not provided"}</div>
              )}
            </div>

            <div className={styles.infoItem}>
              <label className={styles.infoLabel} htmlFor="prof-location">Location</label>
              {isEditing ? (
                <input
                  id="prof-location"
                  className={uiStyles.fieldInput}
                  value={draft.location}
                  onChange={(e) => setDraft((d) => ({ ...d, location: e.target.value }))}
                />
              ) : (
                <div className={styles.infoVal}>{userData.location || "Not provided"}</div>
              )}
            </div>

            <div className={styles.infoItem}>
              <label className={styles.infoLabel} htmlFor="prof-dob">Date of Birth</label>
              {isEditing ? (
                <input
                  id="prof-dob"
                  type="date"
                  className={uiStyles.fieldInput}
                  value={draft.dateOfBirth}
                  onChange={(e) => setDraft((d) => ({ ...d, dateOfBirth: e.target.value }))}
                />
              ) : (
                <div className={styles.infoVal}>{formatDate(userData.dateOfBirth)}</div>
              )}
            </div>

            <div className={styles.infoItem}>
              <label className={styles.infoLabel} htmlFor="prof-gender">Gender</label>
              {isEditing ? (
                <select
                  id="prof-gender"
                  className={uiStyles.fieldSelect}
                  value={draft.gender}
                  onChange={(e) => setDraft((d) => ({ ...d, gender: e.target.value }))}
                >
                  <option value="">Prefer not to say</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              ) : (
                <div className={styles.infoVal}>{userData.gender || "Not specified"}</div>
              )}
            </div>

            <div className={styles.infoItem}>
              <label className={styles.infoLabel} htmlFor="prof-exp">Experience</label>
              {isEditing ? (
                <input
                  id="prof-exp"
                  className={uiStyles.fieldInput}
                  value={draft.experience}
                  placeholder="e.g. 2 years"
                  onChange={(e) => setDraft((d) => ({ ...d, experience: e.target.value }))}
                />
              ) : (
                <div className={styles.infoVal}>{userData.experience || "Not specified"}</div>
              )}
            </div>

            {isEditing && (
              <div className={styles.infoItem}>
                <label className={styles.infoLabel} htmlFor="prof-avatar">Avatar URL</label>
                <input
                  id="prof-avatar"
                  type="url"
                  className={uiStyles.fieldInput}
                  value={draft.avatar}
                  placeholder="https://..."
                  onChange={(e) => setDraft((d) => ({ ...d, avatar: e.target.value }))}
                />
              </div>
            )}

            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Member Since</span>
              <div className={styles.infoVal}>{formatDate(userData.createdAt)}</div>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>About Me</h2>
          {isEditing ? (
            <textarea
              className={uiStyles.fieldTextarea}
              value={draft.bio}
              maxLength={600}
              placeholder="Write a short bio about your learning goals..."
              onChange={(e) => setDraft((d) => ({ ...d, bio: e.target.value }))}
            />
          ) : (
            <p style={{ fontSize: "0.95rem", lineHeight: 1.7, color: "var(--text-secondary)" }}>
              {userData.bio || "No bio added yet."}
            </p>
          )}
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Interests</h2>
          {isEditing ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              {draft.interests.map((item, idx) => (
                <div key={idx} className={styles.interestEditRow}>
                  <input
                    className={uiStyles.fieldInput}
                    value={item}
                    placeholder="e.g. React, System Design"
                    onChange={(e) => {
                      const next = [...draft.interests];
                      next[idx] = e.target.value;
                      setDraft((d) => ({ ...d, interests: next }));
                    }}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        interests: d.interests.filter((_, i) => i !== idx),
                      }))
                    }
                    aria-label="Remove interest"
                  >
                    <Trash2 size={15} color="var(--danger)" />
                  </Button>
                </div>
              ))}
              <Button
                variant="secondary"
                size="sm"
                style={{ width: "fit-content" }}
                onClick={() => setDraft((d) => ({ ...d, interests: [...d.interests, ""] }))}
              >
                <Plus size={15} /> Add Interest
              </Button>
            </div>
          ) : userData.interests?.length > 0 ? (
            <div className={styles.chips}>
              {userData.interests.map((item, idx) => (
                <Badge key={idx} variant="primary">
                  {item}
                </Badge>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>No interests added yet.</p>
          )}
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Social Links</h2>
          <div className={styles.socialGrid}>
            {["linkedin", "github", "twitter"].map((platform) => (
              <div key={platform} className={styles.infoItem}>
                <label className={styles.infoLabel} htmlFor={`social-${platform}`}>
                  {platform}
                </label>
                {isEditing ? (
                  <input
                    id={`social-${platform}`}
                    type="url"
                    className={uiStyles.fieldInput}
                    placeholder={`https://${platform}.com/...`}
                    value={draft.socialLinks[platform]}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        socialLinks: { ...d.socialLinks, [platform]: e.target.value },
                      }))
                    }
                  />
                ) : userData.socialLinks?.[platform] ? (
                  <div className={styles.infoVal}>
                    <a
                      href={userData.socialLinks[platform]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.socialLink}
                    >
                      {userData.socialLinks[platform]}
                    </a>
                  </div>
                ) : (
                  <div className={styles.infoVal} style={{ color: "var(--text-subtle)" }}>
                    Not provided
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
