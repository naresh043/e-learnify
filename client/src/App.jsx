import { Routes, Route } from "react-router-dom";
import AppInitializer from "./AppInitializer";
import PrivateRoute from "./routes/PrivateRoute";
import PublicRoute from "./routes/PublicRoute";

import Layout from "./components/layout/Layout";
import ETechLandingPage from "./pages/landing/Landing";
import Login from "./pages/auth/Login";
import SignUp from "./pages/auth/SignUp";

import Courses from "./pages/courses/Courses";
import DynamicPage from "./pages/courses/CourseDetail";
import ReviewsCards from "./pages/home/ReviewsCards";
import RoadmapCourseCard from "./pages/roadmaps/Roadmaps";
import AboutSection from "./pages/about/About";
import EnrolledCourses from "./pages/enrolled/EnrolledCourses";
import ProfileComponent from "./pages/profile/Profile";
import CoursesCompleted from "./pages/profile/CompletedCourses";
import AccountSettings from "./pages/profile/AccountSettings";

import { ToastContainer } from "react-toastify";

function App() {
  
  return (
    <AppInitializer>
      <Routes>

         
        <Route element={<PublicRoute />}>
          <Route path="/" element={<ETechLandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
        </Route>

      
        <Route element={<PrivateRoute />}>
          <Route path="/app" element={<Layout />}>
            <Route index element={<ReviewsCards />} />
            <Route path="courses" element={<Courses />} />
            <Route path="courses/:courseId" element={<DynamicPage />} />
            <Route path="roadmap" element={<RoadmapCourseCard />} />
            <Route path="about" element={<AboutSection />} />
            <Route path="enrolledcourses" element={<EnrolledCourses />} />
            <Route path="me" element={<ProfileComponent />} />
            <Route path="me/coursescompleted" element={<CoursesCompleted />} />
            <Route path="me/account-settings" element={<AccountSettings />} />
          </Route>
        </Route>

      </Routes>
      <ToastContainer />
    </AppInitializer>
  );
}

export default App;
