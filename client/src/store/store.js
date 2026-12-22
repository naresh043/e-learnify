import { configureStore } from '@reduxjs/toolkit'
import userReducer from "./slices/userSlice"
import authReducer from "./slices/authSlice"
import enrolledReducer from "./slices/enrolledCoursesSlice"

export const store = configureStore({
  reducer: {
    user:userReducer,
    isAuth:authReducer,
    enrolledCourses:enrolledReducer,
  },
})