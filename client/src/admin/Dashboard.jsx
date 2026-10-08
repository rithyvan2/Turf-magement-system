import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";

import {
  FiArrowUpRight,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiDollarSign,
  FiGrid,
  FiMapPin,
  FiPlus,
  FiTrendingUp,
  FiUsers,
  FiXCircle,
  FiRefreshCw,
} from "react-icons/fi";

import "./Dashboard.css";

function Dashboard() {
  // =====================================================
  // DASHBOARD STATISTICS
  // =====================================================

  const [stats, setStats] = useState({
    totalTurfs: 0,
    totalBookings: 0,
    totalUsers: 0,
    totalRevenue: 0,

    confirmedBookings: 0,
    cancelledBookings: 0,
    pendingBookings: 0,

    todayBookings: 0,
    todayConfirmedBookings: 0,
    todayRevenue: 0,
  });

  const [popularTurfs, setPopularTurfs] = useState([]);
  const [recentBookings, setRecentBookings] = useState([]);
  const [monthlyBookings, setMonthlyBookings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================================
  // FETCH DASHBOARD
  // =====================================================

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await API.get("/admin/dashboard");

      console.log("ADMIN DASHBOARD RESPONSE:", res.data);

      if (res.data.success) {
        /*
          Supports:

          {
            success: true,
            stats: {...},
            popularTurfs: [],
            recentBookings: [],
            monthlyBookings: []
          }
        */

        setStats(
          res.data.stats || {
            totalTurfs: 0,
            totalBookings: 0,
            totalUsers: 0,
            totalRevenue: 0,
            confirmedBookings: 0,
            cancelledBookings: 0,
            pendingBookings: 0,
            todayBookings: 0,
            todayConfirmedBookings: 0,
            todayRevenue: 0,
          }
        );

        setPopularTurfs(
          res.data.popularTurfs || []
        );

        setRecentBookings(
          res.data.recentBookings || []
        );

        setMonthlyBookings(
          res.data.monthlyBookings || []
        );
      } else {
        setError(
          res.data.message ||
            "Unable to load dashboard"
        );
      }
    } catch (err) {
      console.error(
        "Dashboard Error:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Unable to load dashboard statistics"
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // TIME BASED GREETING
  // =====================================================

  const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour >= 5 && hour < 12) {
      return "Good morning";
    }

    if (hour >= 12 && hour < 17) {
      return "Good afternoon";
    }

    if (hour >= 17 && hour < 21) {
      return "Good evening";
    }

    return "Good night";
  };

  // =====================================================
  // CURRENT DATE
  // =====================================================

  const getCurrentDate = () => {
    return new Date().toLocaleDateString(
      "en-IN",
      {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    );
  };

  // =====================================================
  // CURRENCY
  // =====================================================

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }
    ).format(Number(amount || 0));
  };

  // =====================================================
  // STAT CARD
  // =====================================================

  const statCard = (
    icon,
    title,
    value,
    tone
  ) => (
    <div
      className="dashboard-stat"
      key={title}
    >
      <div
        className={`dashboard-stat-icon ${tone}`}
      >
        {icon}
      </div>

      <div className="stat-content">
        <p>{title}</p>

        <strong>
          {loading ? "—" : value}
        </strong>
      </div>

      <span className="stat-trend">
        <FiTrendingUp />
        Live
      </span>
    </div>
  );

  // =====================================================
  // STATUS BADGE
  // =====================================================

  const statusBadge = (status) => {
    const normalized =
      String(status || "")
        .toLowerCase();

    if (normalized === "confirmed") {
      return (
        <span className="booking-status confirmed">
          <FiCheckCircle />
          Confirmed
        </span>
      );
    }

    if (normalized === "cancelled") {
      return (
        <span className="booking-status cancelled">
          <FiXCircle />
          Cancelled
        </span>
      );
    }

    if (normalized === "completed") {
      return (
        <span className="booking-status completed">
          <FiCheckCircle />
          Completed
        </span>
      );
    }

    return (
      <span className="booking-status pending">
        <FiClock />
        Pending
      </span>
    );
  };

  // =====================================================
  // MONTH NAME
  // =====================================================

  const getMonthName = (monthNumber) => {
    if (!monthNumber) {
      return "";
    }

    const date = new Date(
      new Date().getFullYear(),
      Number(monthNumber) - 1,
      1
    );

    return date.toLocaleString(
      "en-IN",
      {
        month: "short",
      }
    );
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <main className="dashboard-page">

      <div className="admin-dashboard-layout">

        {/* =================================================
            LEFT SIDEBAR
        ================================================= */}

        <aside className="dashboard-sidebar">

          <div className="sidebar-header">

            <div className="sidebar-logo">
              TK
            </div>

            <div>
              <strong>TurfKart</strong>

              <span>
                Admin Panel
              </span>
            </div>

          </div>

          <div className="sidebar-divider" />

          <div className="sidebar-label">
            MANAGEMENT
          </div>

          <nav className="sidebar-nav">

            <Link
              to="/admin/dashboard"
              className="sidebar-link active"
            >
              <FiGrid />
              <span>Dashboard</span>
            </Link>

            <Link
              to="/admin/add-turf"
              className="sidebar-link"
            >
              <FiPlus />
              <span>Add Turf</span>
            </Link>

            <Link
              to="/admin/turfs"
              className="sidebar-link"
            >
              <FiMapPin />
              <span>Manage Turfs</span>
            </Link>

            <Link
              to="/admin/bookings"
              className="sidebar-link"
            >
              <FiCalendar />
              <span>Manage Bookings</span>
            </Link>

          </nav>

          <div className="sidebar-label">
            QUICK ACTIONS
          </div>

          <div className="sidebar-actions">

            <Link
              to="/admin/add-turf"
              className="sidebar-action-primary"
            >
              <FiPlus />
              Add New Turf
            </Link>

            <Link
              to="/admin/bookings"
              className="sidebar-action-secondary"
            >
              <FiCalendar />
              View Bookings
            </Link>

          </div>

          <div className="sidebar-bottom">

            <div className="admin-online">
              <span className="online-dot" />

              <div>
                <strong>System Online</strong>
                <small>All services active</small>
              </div>
            </div>

          </div>

        </aside>

        {/* =================================================
            MAIN DASHBOARD
        ================================================= */}

        <div className="admin-dashboard-main">

          {/* =================================================
              HERO
          ================================================= */}

          <header className="dashboard-hero">

            <div className="hero-content">

              <span className="admin-kicker">
                OPERATIONS / OVERVIEW
              </span>

              <h1>
                {getGreeting()}, admin.
              </h1>

              <p>
                Here is the pulse of your
                turf network today.
              </p>

            </div>

            <div className="hero-right">

              <div className="dashboard-date">
                <FiCalendar />

                <div>
                  <strong>
                    Today&apos;s overview
                  </strong>

                  <span>
                    {getCurrentDate()}
                  </span>
                </div>
              </div>

              <button
                className="refresh-btn"
                onClick={fetchDashboard}
                disabled={loading}
                title="Refresh dashboard"
              >
                <FiRefreshCw
                  className={
                    loading
                      ? "refresh-spin"
                      : ""
                  }
                />
              </button>

            </div>

          </header>

          {/* =================================================
              ERROR
          ================================================= */}

          {error && (
            <div className="dashboard-error">

              <div>
                <strong>
                  Dashboard Error
                </strong>

                <p>{error}</p>
              </div>

              <button
                onClick={fetchDashboard}
              >
                Try Again
              </button>

            </div>
          )}

          {/* =================================================
              MAIN STATISTICS
          ================================================= */}

          <section className="dashboard-stats">

            {statCard(
              <FiGrid />,
              "Total turfs",
              stats.totalTurfs,
              "blue"
            )}

            {statCard(
              <FiCalendar />,
              "Total bookings",
              stats.totalBookings,
              "teal"
            )}

            {statCard(
              <FiUsers />,
              "Total users",
              stats.totalUsers,
              "amber"
            )}

            {statCard(
              <FiDollarSign />,
              "Total revenue",
              formatCurrency(
                stats.totalRevenue
              ),
              "coral"
            )}

          </section>

          {/* =================================================
              TODAY PERFORMANCE
          ================================================= */}

          <section className="dashboard-section">

            <div className="section-heading">

              <div>
                <span className="admin-kicker">
                  TODAY
                </span>

                <h2>
                  Today&apos;s performance
                </h2>
              </div>

              <span className="section-note">
                <FiTrendingUp />
                Real-time overview
              </span>

            </div>

            <div className="today-performance">

              <div className="today-card">

                <div className="today-icon">
                  <FiCalendar />
                </div>

                <div>
                  <span>
                    Today&apos;s bookings
                  </span>

                  <strong>
                    {loading
                      ? "—"
                      : stats.todayBookings}
                  </strong>
                </div>

              </div>

              <div className="today-card">

                <div className="today-icon">
                  <FiCheckCircle />
                </div>

                <div>
                  <span>
                    Confirmed today
                  </span>

                  <strong>
                    {loading
                      ? "—"
                      : stats.todayConfirmedBookings}
                  </strong>
                </div>

              </div>

              <div className="today-card">

                <div className="today-icon">
                  <FiDollarSign />
                </div>

                <div>
                  <span>
                    Today&apos;s revenue
                  </span>

                  <strong>
                    {loading
                      ? "—"
                      : formatCurrency(
                          stats.todayRevenue
                        )}
                  </strong>
                </div>

              </div>

            </div>

          </section>

          {/* =================================================
              BOOKING STATUS
          ================================================= */}

          <section className="dashboard-section">

            <div className="section-heading">

              <div>
                <span className="admin-kicker">
                  BOOKING STATUS
                </span>

                <h2>
                  Reservation health
                </h2>
              </div>

            </div>

            <div className="dashboard-stats dashboard-status-grid">

              {statCard(
                <FiCheckCircle />,
                "Confirmed",
                stats.confirmedBookings,
                "teal"
              )}

              {statCard(
                <FiClock />,
                "Pending",
                stats.pendingBookings,
                "amber"
              )}

              {statCard(
                <FiXCircle />,
                "Cancelled",
                stats.cancelledBookings,
                "coral"
              )}

            </div>

          </section>

          {/* =================================================
              POPULAR TURFS
          ================================================= */}

          <section className="dashboard-section">

            <div className="section-heading">

              <div>
                <span className="admin-kicker">
                  PERFORMANCE
                </span>

                <h2>
                  Most booked turfs
                </h2>
              </div>

              <span className="section-note">
                Top 5 venues
              </span>

            </div>

            {popularTurfs.length === 0 ? (

              <div className="dashboard-empty">
                <FiGrid />

                <p>
                  No booking data available
                  yet.
                </p>
              </div>

            ) : (

              <div className="popular-turfs">

                {popularTurfs
                  .slice(0, 5)
                  .map(
                    (turf, index) => (

                      <div
                        className="popular-turf-card"
                        key={
                          turf._id ||
                          index
                        }
                      >

                        <div className="popular-rank">
                          #{index + 1}
                        </div>

                        <div className="popular-turf-info">

                          <h3>
                            {turf.name ||
                              "Unknown Turf"}
                          </h3>

                          <p>
                            {turf.sport ||
                              "Sport not specified"}
                          </p>

                          <span>
                            <FiMapPin />
                            {turf.location ||
                              "Location unavailable"}
                          </span>

                        </div>

                        <div className="popular-bookings">

                          <strong>
                            {turf.bookingCount ||
                              0}
                          </strong>

                          <span>
                            bookings
                          </span>

                        </div>

                      </div>

                    )
                  )}

              </div>

            )}

          </section>

          {/* =================================================
              RECENT BOOKINGS
          ================================================= */}

          <section className="dashboard-section">

            <div className="section-heading">

              <div>
                <span className="admin-kicker">
                  ACTIVITY
                </span>

                <h2>
                  Recent bookings
                </h2>
              </div>

              <Link
                to="/admin/bookings"
                className="section-link"
              >
                View all
                <FiArrowUpRight />
              </Link>

            </div>

            {recentBookings.length === 0 ? (

              <div className="dashboard-empty">

                <FiCalendar />

                <p>
                  No bookings available
                  yet.
                </p>

              </div>

            ) : (

              <div className="recent-bookings">

                {recentBookings
                  .slice(0, 8)
                  .map(
                    (booking) => (

                      <div
                        className="recent-booking"
                        key={booking._id}
                      >

                        <div className="recent-booking-main">

                          <div className="booking-avatar">
                            {booking.user?.name
                              ?.charAt(0)
                              ?.toUpperCase() ||
                              "U"}
                          </div>

                          <div>

                            <h3>
                              {booking.user?.name ||
                                "Unknown User"}
                            </h3>

                            <p>
                              {booking.turf?.name ||
                                "Unknown Turf"}
                            </p>

                          </div>

                        </div>

                        <div className="recent-booking-details">

                          <span>
                            <FiCalendar />
                            {booking.bookingDate ||
                              "N/A"}
                          </span>

                          <span>
                            {booking.timeSlots
                              ?.length || 0}{" "}
                            slot(s)
                          </span>

                          <strong>
                            {formatCurrency(
                              booking.totalAmount
                            )}
                          </strong>

                          {statusBadge(
                            booking.status
                          )}

                        </div>

                      </div>

                    )
                  )}

              </div>

            )}

          </section>

          {/* =================================================
              MONTHLY ANALYTICS
          ================================================= */}

          <section className="dashboard-section">

            <div className="section-heading">

              <div>
                <span className="admin-kicker">
                  ANALYTICS
                </span>

                <h2>
                  Monthly performance
                </h2>
              </div>

            </div>

            {monthlyBookings.length === 0 ? (

              <div className="dashboard-empty">

                <FiTrendingUp />

                <p>
                  Monthly analytics will
                  appear after bookings
                  are created.
                </p>

              </div>

            ) : (

              <div className="monthly-analytics">

                {monthlyBookings.map(
                  (item, index) => (

                    <div
                      className="monthly-row"
                      key={index}
                    >

                      <div className="monthly-month">

                        <strong>
                          {getMonthName(
                            item._id?.month
                          )}
                        </strong>

                        <span>
                          {item._id?.year}
                        </span>

                      </div>

                      <div className="monthly-bookings">

                        <span>
                          Bookings
                        </span>

                        <strong>
                          {item.bookings || 0}
                        </strong>

                      </div>

                      <div className="monthly-revenue">

                        <span>
                          Revenue
                        </span>

                        <strong>
                          {formatCurrency(
                            item.revenue
                          )}
                        </strong>

                      </div>

                    </div>

                  )
                )}

              </div>

            )}

          </section>

        </div>

      </div>

    </main>
  );
}

export default Dashboard;