import React, { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import { getAssetUrl } from "../config";
import LoadingImage from "../components/LoadingImage";
import { TableSkeleton } from "../components/skeletons/Skeleton";
import "./AdminBookingManagement.css";

function AdminBookingManagement() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // =====================================================
  // FETCH BOOKINGS
  // =====================================================

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/bookings/all");

      if (response.data.success) {
        setBookings(response.data.bookings || []);
      } else {
        setError(
          response.data.message || "Unable to fetch bookings"
        );
      }
    } catch (err) {
      console.error("Fetch Bookings Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load bookings"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // =====================================================
  // FILTER BOOKINGS
  // =====================================================

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const turfName =
        booking.turf?.name?.toLowerCase() || "";

      const userName =
        booking.user?.name?.toLowerCase() || "";

      const userEmail =
        booking.user?.email?.toLowerCase() || "";

      const location =
        booking.turf?.location?.toLowerCase() || "";

      const searchText = search.toLowerCase();

      const matchesSearch =
        turfName.includes(searchText) ||
        userName.includes(searchText) ||
        userEmail.includes(searchText) ||
        location.includes(searchText);

      const matchesStatus =
        statusFilter === "All" ||
        booking.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [bookings, search, statusFilter]);

  // =====================================================
  // STATISTICS
  // =====================================================

  const totalBookings = bookings.length;

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "Confirmed"
  ).length;

  const cancelledBookings = bookings.filter(
    (booking) => booking.status === "Cancelled"
  ).length;

  const totalRevenue = bookings
    .filter((booking) => booking.status !== "Cancelled")
    .reduce(
      (total, booking) =>
        total + Number(booking.totalAmount || 0),
      0
    );

  // =====================================================
  // FORMAT DATE
  // =====================================================

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // =====================================================
  // FORMAT CREATED DATE
  // =====================================================

  const formatCreatedDate = (date) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // =====================================================
  // STATUS CLASS
  // =====================================================

  const getStatusClass = (status) => {
    if (status === "Confirmed") {
      return "status-confirmed";
    }

    if (status === "Cancelled") {
      return "status-cancelled";
    }

    if (status === "Completed") {
      return "status-completed";
    }

    return "status-default";
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return <TableSkeleton rows={7} columns={5} />;
  }

  // =====================================================
  // PAGE
  // =====================================================

  return (
    <div className="admin-booking-page">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="admin-booking-header">

        <div className="admin-booking-heading">

          <div className="admin-booking-icon">
            📋
          </div>

          <div>
            <span className="admin-eyebrow">
              ADMIN PANEL
            </span>

            <h1>
              Booking Management
            </h1>

            <p>
              Monitor and manage all turf bookings
              from one place.
            </p>
          </div>

        </div>

        <button
          className="refresh-bookings-btn"
          onClick={fetchBookings}
        >
          🔄 Refresh
        </button>

      </div>

      {/* =================================================
          ERROR
      ================================================= */}

      {error && (
        <div className="admin-booking-error">

          <span>⚠️</span>

          <div>
            <strong>Something went wrong</strong>
            <p>{error}</p>
          </div>

          <button
            onClick={fetchBookings}
          >
            Retry
          </button>

        </div>
      )}

      {/* =================================================
          STATISTICS
      ================================================= */}

      <div className="booking-stat-grid">

        <div className="booking-stat-card">

          <div className="booking-stat-icon blue">
            📋
          </div>

          <div>
            <span>Total Bookings</span>
            <strong>{totalBookings}</strong>
          </div>

        </div>

        <div className="booking-stat-card">

          <div className="booking-stat-icon green">
            ✅
          </div>

          <div>
            <span>Confirmed</span>
            <strong>{confirmedBookings}</strong>
          </div>

        </div>

        <div className="booking-stat-card">

          <div className="booking-stat-icon red">
            ❌
          </div>

          <div>
            <span>Cancelled</span>
            <strong>{cancelledBookings}</strong>
          </div>

        </div>

        <div className="booking-stat-card">

          <div className="booking-stat-icon gold">
            💰
          </div>

          <div>
            <span>Total Revenue</span>

            <strong>
              ₹{totalRevenue.toLocaleString("en-IN")}
            </strong>
          </div>

        </div>

      </div>

      {/* =================================================
          FILTER BAR
      ================================================= */}

      <div className="booking-filter-panel">

        <div className="booking-search">

          <span>🔎</span>

          <input
            type="text"
            placeholder="Search turf, user, email or location..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

          {search && (
            <button
              className="clear-search"
              onClick={() => setSearch("")}
            >
              ✕
            </button>
          )}

        </div>

        <div className="booking-filter">

          <label>Status</label>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
          >
            <option value="All">
              All Bookings
            </option>

            <option value="Confirmed">
              Confirmed
            </option>

            <option value="Cancelled">
              Cancelled
            </option>
          </select>

        </div>

      </div>

      {/* =================================================
          RESULT COUNT
      ================================================= */}

      <div className="booking-result-info">

        <span>
          Showing{" "}
          <strong>
            {filteredBookings.length}
          </strong>{" "}
          of{" "}
          <strong>
            {bookings.length}
          </strong>{" "}
          bookings
        </span>

      </div>

      {/* =================================================
          EMPTY STATE
      ================================================= */}

      {filteredBookings.length === 0 ? (

        <div className="empty-bookings">

          <div className="empty-booking-icon">
            📋
          </div>

          <h2>
            No Bookings Found
          </h2>

          <p>
            {search || statusFilter !== "All"
              ? "Try changing your search or filter."
              : "There are no bookings available yet."}
          </p>

          {(search ||
            statusFilter !== "All") && (
            <button
              onClick={() => {
                setSearch("");
                setStatusFilter("All");
              }}
            >
              Clear Filters
            </button>
          )}

        </div>

      ) : (

        /* =================================================
           BOOKING LIST
        ================================================= */

        <div className="admin-booking-list">

          {filteredBookings.map((booking) => (

            <div
              className="admin-booking-card"
              key={booking._id}
            >

              {/* -----------------------------------------
                  CARD TOP
              ----------------------------------------- */}

              <div className="booking-card-top">

                <div className="booking-id">

                  <span>
                    BOOKING ID
                  </span>

                  <strong>
                    #{booking._id?.slice(-8).toUpperCase()}
                  </strong>

                </div>

                <span
                  className={`booking-status ${getStatusClass(
                    booking.status
                  )}`}
                >
                  {booking.status === "Confirmed"
                    ? "✓ Confirmed"
                    : booking.status === "Completed"
                    ? "✅ Completed"
                    : "✕ Cancelled"}
                </span>

              </div>

              {/* -----------------------------------------
                  MAIN CONTENT
              ----------------------------------------- */}

              <div className="booking-card-content">

                {/* TURF */}

                <div className="booking-turf-section">

                  <div className="booking-turf-image">

                    <LoadingImage
                      src={
                        booking.turf?.image
                          ? getAssetUrl(booking.turf.image)
                          : "https://placehold.co/300x200?text=Turf"
                      }
                      alt={
                        booking.turf?.name ||
                        "Turf"
                      }
                      fallback="Turf image unavailable"
                    />

                  </div>

                  <div>

                    <span className="section-label">
                      TURF
                    </span>

                    <h2>
                      {booking.turf?.name ||
                        "Unknown Turf"}
                    </h2>

                    <p>
                      📍{" "}
                      {booking.turf?.location ||
                        "Location unavailable"}
                    </p>

                    <span className="sport-tag">
                      ⚽{" "}
                      {booking.turf?.sport ||
                        "Sport"}
                    </span>

                  </div>

                </div>

                {/* USER */}

                <div className="booking-info-block">

                  <span className="section-label">
                    CUSTOMER
                  </span>

                  <h3>
                    👤{" "}
                    {booking.user?.name ||
                      "Unknown User"}
                  </h3>

                  <p>
                    ✉️{" "}
                    {booking.user?.email ||
                      "No email"}
                  </p>

                  <p>
                    📞{" "}
                    {booking.user?.phone ||
                      "No phone"}
                  </p>

                </div>

                {/* DATE */}

                <div className="booking-info-block">

                  <span className="section-label">
                    BOOKING DATE
                  </span>

                  <h3>
                    📅{" "}
                    {formatDate(
                      booking.bookingDate
                    )}
                  </h3>

                  <p>
                    Created{" "}
                    {formatCreatedDate(
                      booking.createdAt
                    )}
                  </p>

                </div>

              </div>

              {/* -----------------------------------------
                  SLOT SECTION
              ----------------------------------------- */}

              <div className="booking-slots-section">

                <div>

                  <span className="section-label">
                    SELECTED TIME SLOTS
                  </span>

                  <div className="slot-tags">

                    {(booking.timeSlots || []).map(
                      (slot, index) => (
                        <span
                          className="admin-slot-tag"
                          key={`${slot}-${index}`}
                        >
                          ⏰ {slot}
                        </span>
                      )
                    )}

                  </div>

                </div>

                <div className="booking-hours">

                  <span>
                    Total Hours
                  </span>

                  <strong>
                    {booking.hours || 0} hrs
                  </strong>

                </div>

              </div>

              {/* -----------------------------------------
                  FOOTER
              ----------------------------------------- */}

              <div className="booking-card-footer">

                <div className="booking-price">

                  <span>
                    Total Amount
                  </span>

                  <strong>
                    ₹
                    {Number(
                      booking.totalAmount || 0
                    ).toLocaleString("en-IN")}
                  </strong>

                </div>

                <div className="booking-footer-note">
                  {booking.status === "Confirmed"
                    ? "Payment confirmed"
                    : "Booking cancelled"}
                </div>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}

export default AdminBookingManagement;