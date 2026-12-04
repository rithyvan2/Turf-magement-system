import axios from "axios";
import { API_BASE_URL } from "../config";

const API = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
});

API.interceptors.request.use(
  (config) => {
    const isPublicAuthRequest =
      /^\/auth\/(?:captcha|login|register(?:\/verify)?|password\/(?:forgot|verify|reset))(?:\?|$)/.test(
        config.url || ""
      );
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("authToken");

    if (token && !isPublicAuthRequest) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || "";
    const isLoginRequest = /\/auth\/login(?:\?|$)/.test(requestUrl);
    const sentAuthorization = Boolean(
      error.config?.headers?.Authorization ||
      error.config?.headers?.authorization
    );

    if (
      error.response?.status === 401 &&
      sentAuthorization &&
      !isLoginRequest
    ) {
      const message =
        error.response?.data?.message ||
        "Session expired. Please login again";

      localStorage.removeItem("token");
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      localStorage.setItem("authMessage", message);
    }

    return Promise.reject(error);
  }
);

export default API;
