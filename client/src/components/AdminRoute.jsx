import React from "react";
import { Navigate } from "react-router-dom";

const AdminRoute = ({ children }) => {
  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("authToken");

  const userData =
    localStorage.getItem("user");

  // No login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  let user = null;

  try {
    user = userData
      ? JSON.parse(userData)
      : null;
  } catch (error) {
    console.error("Invalid user data:", error);
  }

  // Check admin role
  if (!user || user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminRoute;