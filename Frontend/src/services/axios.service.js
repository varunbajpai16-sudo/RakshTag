
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Separate bare client without interceptors to avoid refresh loops
const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const AUTH_SKIP_REFRESH_PATHS = [
  "/auth/login",
  "/auth/register",
  "/auth/google",
  "/auth/refresh",
  "/auth/logout",
];

const shouldSkipRefresh = (url = "") =>
  AUTH_SKIP_REFRESH_PATHS.some((path) => url.includes(path));

const REFRESHABLE_CODES = new Set([
  "ACCESS_TOKEN_EXPIRED",
  "ACCESS_TOKEN_MISSING",
]);

let refreshPromise = null;

// Single-flight refresh: concurrent 401s share one POST /auth/refresh request
// so refresh token rotation never triggers false reuse detection.
export const refreshAccessToken = () => {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post("/auth/refresh", {})
      .then((response) => response.data)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

// Response interceptor with automatic silent token refresh
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const code = error.response?.data?.code;

    if (
      status === 401 &&
      REFRESHABLE_CODES.has(code) &&
      originalRequest &&
      !originalRequest._retry &&
      !shouldSkipRefresh(originalRequest.url)
    ) {
      originalRequest._retry = true;
      try {
        await refreshAccessToken();
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("findsatu:auth-expired"));
        }
        return Promise.reject(refreshError);
      }
    }

    if (error.response) {
      console.error(
        "API Error:",
        error.response.status,
        error.response.data?.message
      );
    } else if (error.request) {
      console.error("Server is not responding");
    } else {
      console.error("Request Error:", error.message);
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
