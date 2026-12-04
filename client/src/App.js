import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AIAssistant from "./components/AIAssistant";
import "./AdminTheme.css";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Profile from "./pages/Profile";
import MyBookings from "./pages/MyBookings";
import TurfDetails from "./components/TurfDetails";
import Booking from "./pages/Booking";
import NotFound from "./pages/NotFound";

import AdminTurfManagement from "./pages/AdminTurfManagement";
import Dashboard from "./admin/Dashboard";
import ManageBookings from "./admin/ManageBookings";
import AddTurf from "./admin/AddTurf";
import "./styles/royal-components.css";
import "./styles/page-alignment.css";
import "./styles/turf-details-layout.css";
import "./styles/logo-animation.css";
import "./styles/layout-polish.css";
import "./styles/ui-refinement.css";

function ScrollToTop() {
  const { key } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "auto",
    });
  }, [key]);

  return null;
}

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

function App() {
  const location = useLocation();
  const user = getStoredUser();
  const isAdminRoute =
    location.pathname.startsWith("/admin");
  const isAdminUser = user?.role === "admin";

  return (
    <div
      className={
        [
          "app-shell",
          isAdminRoute ? "admin-shell" : "",
          isAdminUser ? "admin-theme" : "",
        ]
          .filter(Boolean)
          .join(" ")
      }
    >
      {/* =========================
          SCROLL TO TOP
      ========================= */}
      <ScrollToTop />

      {/* =========================
          NAVBAR
      ========================= */}
      <Navbar />

      {/* =========================
          APPLICATION ROUTES
      ========================= */}
      <Routes>

        {/* =========================
            PUBLIC
        ========================= */}

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />

        <Route
          path="/turf/:id"
          element={<TurfDetails />}
        />


        {/* =========================
            USER BOOKING
        ========================= */}

        <Route
          path="/booking/:id"
          element={
            <ProtectedRoute usersOnly>
              <Booking />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute usersOnly>
              <MyBookings />
            </ProtectedRoute>
          }
        />


        {/* =========================
            ADMIN
        ========================= */}

        <Route
          path="/admin/dashboard"
          element={
            <AdminRoute>
              <Dashboard />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/turfs"
          element={
            <AdminRoute>
              <AdminTurfManagement />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/add-turf"
          element={
            <AdminRoute>
              <AddTurf />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/bookings"
          element={
            <AdminRoute>
              <ManageBookings />
            </AdminRoute>
          }
        />


        {/* =========================
            404
        ========================= */}

        <Route
          path="*"
          element={<NotFound />}
        />

      </Routes>

      {/* =========================
          FOOTER
      ========================= */}
      <Footer />

      {/* =========================
          TURFKART AI ASSISTANT
      =========================
          This is outside Routes so
          it can appear on every page.
      */}
      {!isAdminRoute && !isAdminUser && (
        <AIAssistant key={user?.id || user?._id || "guest"} />
      )}

    </div>
  );
}

export default App;
