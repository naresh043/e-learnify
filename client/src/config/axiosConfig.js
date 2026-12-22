import axios from "axios";
import { BASE_URL } from "./constants";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (import.meta.env.DEV && status !== 401) {
      console.warn(
        `[API ${status || "NETWORK"}]`,
        error.config?.method?.toUpperCase(),
        error.config?.url,
        error.response?.data?.message || error.message
      );
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (error, fallback = "Something went wrong. Please try again.") =>
  error?.response?.data?.message || error?.message || fallback;

export default axiosInstance;
