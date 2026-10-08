import { Routes, Route } from "react-router-dom";

// Layout
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// Route Protection
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

// User Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import MyBookings from "./pages/MyBookings";
import TurfDetails from "./pages/TurfDetails";
import Booking from "./pages/Booking";
import NotFound from "./pages/NotFound";

// Admin Pages
import Dashboard from "./admin/Dashboard";
import AddTurf from "./admin/AddTurf";
import ManageTurfs from "./admin/ManageTurfs";
import ManageBookings from "./admin/ManageBookings";
import EditTurf from "./admin/EditTurf";

function App() {
  return (
    <>
      {/* Navbar */}
      <Navbar />

      <Routes>

        {/* ===========================
              Public Routes
        ============================ */}

        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/turf/:id" element={<TurfDetails />} />

        {/* ===========================
              Protected User Routes
        ============================ */}

        <Route
          path="/booking/:id"
          element={
            <ProtectedRoute>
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
            <ProtectedRoute>
              <MyBookings />
            </ProtectedRoute>
          }
        />

        {/* ===========================
              Admin Routes
        ============================ */}

        <Route
          path="/admin/dashboard"
          element={
            <AdminRoute>
              <Dashboard />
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
          path="/admin/turfs"
          element={
            <AdminRoute>
              <ManageTurfs />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/edit-turf/:id"
          element={
            <AdminRoute>
              <EditTurf />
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

        {/* ===========================
              404 Page
        ============================ */}

        <Route path="*" element={<NotFound />} />

      </Routes>

      {/* Footer */}
      <Footer />
    </>
  );
}

export default App;