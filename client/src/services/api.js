import axiosInstance from "../config/axiosConfig";

export const authAPI = {
  me: () => axiosInstance.get("/api/auth/me"),
  login: (credentials) => axiosInstance.post("/api/users/login", credentials),
  register: (payload) => axiosInstance.post("/api/users/register", payload),
  googleLogin: (token) => axiosInstance.post("/api/users/google-login", { token }),
  logout: () => axiosInstance.post("/api/users/logout", {}),
};

export const userAPI = {
  getProfile: () => axiosInstance.get("/api/users/profile"),
  updateProfile: (userId, payload) => axiosInstance.patch(`/api/users/${userId}`, payload),
  changePassword: (payload) => axiosInstance.patch("/api/users/change-password", payload),
  deleteAccount: () => axiosInstance.delete("/api/users/me"),
  getSavedCourses: () => axiosInstance.get("/api/users/me/saved-courses"),
  saveCourse: (courseId) => axiosInstance.post(`/api/users/me/saved-courses/${courseId}`),
  unsaveCourse: (courseId) => axiosInstance.delete(`/api/users/me/saved-courses/${courseId}`),
};

export const coursesAPI = {
  list: (params = {}) => axiosInstance.get("/api/courses", { params }),
  getById: (courseId) => axiosInstance.get(`/api/courses/${courseId}`),
  submitReview: (courseId, payload) =>
    axiosInstance.post(`/api/courses/${courseId}/reviews`, payload),
  getAllReviews: (params = {}) => axiosInstance.get("/api/courses/reviews/all", { params }),
};

export const roadmapsAPI = {
  list: (params = {}) => axiosInstance.get("/api/courseroadmap", { params }),
  getById: (id) => axiosInstance.get(`/api/courseroadmap/${id}`),
};

export const enrollmentAPI = {
  enroll: (courseId) => axiosInstance.post(`/api/enrollments/courses/${courseId}/enroll`),
  getEnrolled: () => axiosInstance.get("/api/enrollments/me/enrolled-courses"),
  getCompleted: () => axiosInstance.get("/api/enrollments/me/completed-courses"),
  getDashboardSummary: () => axiosInstance.get("/api/enrollments/me/summary"),
  updateProgress: (courseId, progress) =>
    axiosInstance.patch(`/api/enrollments/courses/${courseId}/progress`, { progress }),
};

export const paymentAPI = {
  createOrder: (courseId) => axiosInstance.post("/api/payment/create-order", { courseId }),
  verifyPayment: (payload) => axiosInstance.post("/api/payment/verify-payment", payload),
  getMyReceipts: () => axiosInstance.get("/api/payment/my-receipts"),
};
