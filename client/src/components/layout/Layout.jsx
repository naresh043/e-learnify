import { useState, useEffect, useRef } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "react-toastify";
import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  CheckCircle2,
  Map,
  Receipt,
  User,
  Settings,
  Info,
  LogOut,
  Search,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  ChevronDown,
} from "lucide-react";
import { authAPI } from "../../services/api";
import { addAuth } from "../../store/slices/authSlice";
import { addUser } from "../../store/slices/userSlice";
import { removeExistedEnrolls } from "../../store/slices/enrolledCoursesSlice";
import { useAuth } from "../../hooks/useAuth";
import { useTheme } from "../../context/ThemeContext";
import { DEFAULT_AVATAR } from "../../config/constants";
import Footer from "../common/Footer";
import styles from "./layout.module.css";

const NAV_GROUPS = [
  {
    label: "Learning",
    items: [
      { to: "/app", label: "Dashboard", icon: LayoutDashboard, end: true },
      { to: "/app/courses", label: "Explore Courses", icon: BookOpen },
      { to: "/app/enrolledcourses", label: "My Learning", icon: GraduationCap },
      { to: "/app/me/coursescompleted", label: "Completed", icon: CheckCircle2 },
      { to: "/app/roadmap", label: "Roadmaps", icon: Map },
    ],
  },
  {
    label: "Account",
    items: [
      { to: "/app/me", label: "Profile", icon: User, end: true },
      { to: "/app/me/receipts", label: "Payment Receipts", icon: Receipt },
      { to: "/app/me/account-settings", label: "Settings", icon: Settings },
      { to: "/app/about", label: "About Platform", icon: Info },
    ],
  },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem("etech-sidebar-collapsed") === "true";
    } catch {
      return false;
    }
  });
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState("");
  const profileRef = useRef(null);

  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setSidebarOpen(false);
    setProfileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    try {
      localStorage.setItem("etech-sidebar-collapsed", String(collapsed));
    } catch {
      // ignore storage errors
    }
  }, [collapsed]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") {
        setProfileMenuOpen(false);
        setSidebarOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, []);

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    try {
      await authAPI.logout();
    } catch {
      // clear client session even if network fails
    }
    dispatch(addAuth(false));
    dispatch(addUser(null));
    dispatch(removeExistedEnrolls());
    toast.success("Signed out successfully.");
    navigate("/login", { replace: true });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = quickSearch.trim();
    navigate(q ? `/app/courses?search=${encodeURIComponent(q)}` : "/app/courses");
  };

  const avatarSrc = user?.avatar || DEFAULT_AVATAR;

  return (
    <div className={styles.shell}>
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            className={styles.backdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      <aside
        className={`${styles.sidebar} ${collapsed ? styles.sidebarCollapsed : ""} ${
          !sidebarOpen ? styles.sidebarMobileHidden : ""
        }`}
        aria-label="Sidebar navigation"
      >
        <div className={styles.sidebarHeader}>
          <Link to="/app" className={styles.brand} aria-label="E-Tech Dashboard">
            <span className={styles.brandMark}>
              <BookOpen size={18} />
            </span>
            {!collapsed && <span>E-Tech</span>}
          </Link>

          <button
            type="button"
            className={styles.collapseBtn}
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>

          <button
            type="button"
            className={styles.mobileCloseBtn}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className={styles.navScroll}>
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              {!collapsed && <div className={styles.navGroupLabel}>{group.label}</div>}
              <ul className={styles.navList}>
                {group.items.map(({ to, label, icon: Icon, end }) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      end={end}
                      title={collapsed ? label : undefined}
                      className={({ isActive }) =>
                        `${styles.navItem} ${isActive ? styles.navItemActive : ""} ${
                          collapsed ? styles.navItemCollapsed : ""
                        }`
                      }
                    >
                      <Icon size={18} className={styles.navIcon} />
                      {!collapsed && <span>{label}</span>}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <Link
            to="/app/me"
            className={styles.userCard}
            title={collapsed ? user?.name || "Profile" : undefined}
            style={collapsed ? { justifyContent: "center" } : undefined}
          >
            <img
              src={avatarSrc}
              alt=""
              className={styles.userAvatar}
              onError={(e) => {
                e.currentTarget.src = DEFAULT_AVATAR;
              }}
            />
            {!collapsed && (
              <div className={styles.userMeta}>
                <span className={styles.userName}>{user?.name || "Learner"}</span>
                <span className={styles.userEmail}>{user?.email || ""}</span>
              </div>
            )}
          </Link>
        </div>
      </aside>

      <div className={`${styles.mainWrap} ${collapsed ? styles.mainWrapCollapsed : ""}`}>
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <button
              type="button"
              className={styles.hamburgerBtn}
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={sidebarOpen}
            >
              <Menu size={19} />
            </button>

            <form onSubmit={handleSearchSubmit} className={styles.searchForm} role="search">
              <Search size={16} className={styles.searchIcon} aria-hidden="true" />
              <input
                type="search"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Search courses by topic or instructor..."
                className={styles.searchInput}
                aria-label="Search courses"
              />
            </form>
          </div>

          <div className={styles.topbarRight}>
            <button
              type="button"
              onClick={toggleTheme}
              className={styles.iconBtn}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            >
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <div className={styles.profileWrap} ref={profileRef}>
              <button
                type="button"
                className={styles.profileTrigger}
                onClick={() => setProfileMenuOpen((v) => !v)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
              >
                <img
                  src={avatarSrc}
                  alt={user?.name || "Account"}
                  className={styles.triggerAvatar}
                  onError={(e) => {
                    e.currentTarget.src = DEFAULT_AVATAR;
                  }}
                />
                <span className={styles.triggerName}>{user?.name || "Account"}</span>
                <ChevronDown size={15} color="var(--text-muted)" />
              </button>

              <AnimatePresence>
                {profileMenuOpen && (
                  <motion.div
                    className={styles.dropdown}
                    role="menu"
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.14 }}
                  >
                    <div className={styles.dropdownHeader}>
                      <div className={styles.dropdownName}>{user?.name || "Learner"}</div>
                      <div className={styles.dropdownEmail}>{user?.email || ""}</div>
                    </div>
                    <Link to="/app/me" className={styles.dropdownItem} role="menuitem">
                      <User size={15} /> Profile
                    </Link>
                    <Link to="/app/me/receipts" className={styles.dropdownItem} role="menuitem">
                      <Receipt size={15} /> Payment Receipts
                    </Link>
                    <Link to="/app/me/account-settings" className={styles.dropdownItem} role="menuitem">
                      <Settings size={15} /> Account Settings
                    </Link>
                    <div className={styles.dropdownSep} />
                    <button
                      type="button"
                      onClick={handleLogout}
                      className={`${styles.dropdownItem} ${styles.dropdownDanger}`}
                      role="menuitem"
                    >
                      <LogOut size={15} /> Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className={styles.content}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="page-container"
          >
            <Outlet />
          </motion.div>
        </main>

        <Footer compact />
      </div>
    </div>
  );
}
