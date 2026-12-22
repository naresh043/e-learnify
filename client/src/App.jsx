import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { ThemeProvider, useTheme } from "./context/ThemeContext";
import AppInitializer from "./AppInitializer";
import PrivateRoute from "./routes/PrivateRoute";
import PublicRoute from "./routes/PublicRoute";
import Layout from "./components/layout/Layout";
import PublicLayout from "./components/layout/PublicLayout";
import LoadingSpinner from "./components/common/LoadingSpinner";

const Landing = lazy(() => import("./pages/landing/Landing"));
const Login = lazy(() => import("./pages/auth/Login"));
const SignUp = lazy(() => import("./pages/auth/SignUp"));
const Dashboard = lazy(() => import("./pages/home/Dashboard"));
const Courses = lazy(() => import("./pages/courses/Courses"));
const CourseDetail = lazy(() => import("./pages/courses/CourseDetail"));
const Roadmaps = lazy(() => import("./pages/roadmaps/Roadmaps"));
const About = lazy(() => import("./pages/about/About"));
const EnrolledCourses = lazy(() => import("./pages/enrolled/EnrolledCourses"));
const Profile = lazy(() => import("./pages/profile/Profile"));
const CompletedCourses = lazy(() => import("./pages/profile/CompletedCourses"));
const PaymentReceipts = lazy(() => import("./pages/profile/PaymentReceipts"));
const AccountSettings = lazy(() => import("./pages/profile/AccountSettings"));
const NotFound = lazy(() => import("./pages/NotFound"));

function ThemedToasts() {
  const { theme } = useTheme();
  return (
    <ToastContainer
      position="bottom-right"
      autoClose={2600}
      newestOnTop
      pauseOnHover
      theme={theme}
    />
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <AppInitializer>
          <Suspense fallback={<LoadingSpinner fullScreen label="Loading page..." />}>
            <Routes>
              {/* Public auth & landing routes */}
              <Route element={<PublicRoute />}>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<SignUp />} />
              </Route>

              {/* Publicly browsable catalog routes */}
              <Route element={<PublicLayout />}>
                <Route path="/courses" element={<Courses isPublic />} />
                <Route path="/courses/:courseId" element={<CourseDetail isPublic />} />
                <Route path="/roadmap" element={<Roadmaps isPublic />} />
              </Route>

              {/* Authenticated workspace */}
              <Route element={<PrivateRoute />}>
                <Route path="/app" element={<Layout />}>
                  <Route index element={<Dashboard />} />
                  <Route path="courses" element={<Courses />} />
                  <Route path="courses/:courseId" element={<CourseDetail />} />
                  <Route path="roadmap" element={<Roadmaps />} />
                  <Route path="about" element={<About />} />
                  <Route path="enrolledcourses" element={<EnrolledCourses />} />
                  <Route path="me" element={<Profile />} />
                  <Route path="me/coursescompleted" element={<CompletedCourses />} />
                  <Route path="me/receipts" element={<PaymentReceipts />} />
                  <Route path="me/account-settings" element={<AccountSettings />} />
                </Route>
              </Route>

              {/* Catch-all 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          <ThemedToasts />
        </AppInitializer>
      </MotionConfig>
    </ThemeProvider>
  );
}
