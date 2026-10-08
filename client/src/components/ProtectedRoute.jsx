import React from "react";
import { Navigate, useLocation } from "react-router-dom";

const isTokenExpired = (token) => {
  if (!token) return true;

  try {
    const payload = token.split(".")[1];
    if (!payload) return true;

    const decoded = JSON.parse(atob(payload));
    if (!decoded.exp) return false;

    return Date.now() >= decoded.exp * 1000;
  } catch (error) {
    return true;
  }
};

const ProtectedRoute = ({ children, usersOnly = false }) => {
  const location = useLocation();

  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("authToken");

  if (!token || isTokenExpired(token)) {
    localStorage.removeItem("token");
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    localStorage.setItem(
      "authMessage",
      "Session expired. Please login again"
    );

    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (usersOnly && user?.role === "admin") {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;