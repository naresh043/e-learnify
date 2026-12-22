// src/routes/AppRoutes.jsx
import { Routes, Route, Navigate } from "react-router-dom";

// Layout and Components
import Layout from "../components/layout/Layout";
import ETechLandingPage from "../pages/landing/Landing";
import LogIn from "../pages/auth/Login";
import SignUp from "../pages/auth/SignUp";
import Courses from "../pages/courses/Courses";
import DynamicPage from "../pages/courses/CourseDetail";
import ReviewsCards from "../pages/home/ReviewsCards";
import RoadmapCourseCard from "../pages/roadmaps/Roadmaps";
import AboutSection from "../pages/about/About";
import EnrolledCourses from "../pages/enrolled/EnrolledCourses";
import ProfileComponent from "../pages/profile/Profile";
import CoursesCompleted from "../pages/profile/CompletedCourses";
import AccountSettings from "../pages/profile/AccountSettings";

const AppRoutes = ({ isAuth }) => {
  return (
    <Routes>
      {/* Public Routes */}
      {!isAuth ? (
        <>
          <Route path="/" element={<ETechLandingPage />} />
          <Route path="/login" element={<LogIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </>
      ) : (
        <>
          {/* Authenticated Routes */}
          <Route path="/dashboard" element={<Layout />}>
            <Route index element={<ReviewsCards />} />
            <Route path="courses" element={<Courses />} />
            <Route path="courses/:courseId" element={<DynamicPage />} />
            <Route path="roadmap" element={<RoadmapCourseCard />} />
            <Route path="about" element={<AboutSection />} />
            <Route path="enrolledcourses" element={<EnrolledCourses />} />
            <Route path="/me" element={<ProfileComponent />} />
            <Route path="/me/coursescompleted" element={<CoursesCompleted />} />
            <Route path="/me/account-settings" element={<AccountSettings />} />
          </Route>
          {/* Redirect login/signup to dashboard if already logged in */}
          <Route path="/login" element={<Navigate to="/dashboard" replace />} />
          <Route path="/signup" element={<Navigate to="/dashboard" replace />} />
        </>
      )}
    </Routes>
  );
};

export default AppRoutes;
