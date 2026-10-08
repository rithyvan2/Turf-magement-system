import {
  useCallback,
  useEffect,
  useState,
} from "react";

import API from "../services/api";

import "./AdminBookings.css";


function AdminBookings() {

  const [bookings, setBookings] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [cancellingId, setCancellingId] = useState(null);

  const completedBookings = bookings.filter(
    (booking) => booking.status === "Completed"
  ).length;


  // =====================================================
  // SERVER URL
  // =====================================================

  const SERVER_URL = "http://localhost:5000";


  // =====================================================
  // IMAGE URL
  // =====================================================

  const getImageUrl = useCallback((turf) => {

    if (!turf) {
      return "https://placehold.co/800x500?text=No+Turf+Image";
    }

    const image =
      turf.image ||
      turf.imageUrl ||
      turf.turfImage ||
      turf.photo ||
      "";

    if (!image) {
      return "https://placehold.co/800x500?text=No+Turf+Image";
    }

    const imagePath = String(image).trim();

    if (!imagePath) {
      return "https://placehold.co/800x500?text=No+Turf+Image";
    }


    // Already complete URL
    if (
      imagePath.startsWith("http://") ||
      imagePath.startsWith("https://")
    ) {
      return imagePath;
    }


    // Clean path
    let cleanImage = imagePath.replace(/^\/+/, "");


    // Remove uploads/
    cleanImage = cleanImage.replace(
      /^uploads[\\/]/i,
      ""
    );


    return `${SERVER_URL}/uploads/${cleanImage}`;

  }, []);


  // =====================================================
  // FETCH BOOKINGS
  // =====================================================

  const fetchBookings = useCallback(async () => {

    try {

      setLoading(true);

      setError("");


      console.log(
        "📡 Fetching admin bookings..."
      );


      const res = await API.get(
        "/admin/bookings"
      );


      console.log(
        "✅ Admin Booking Response:",
        res.data
      );


      if (res.data?.success) {

        const data =
          Array.isArray(res.data.bookings)
            ? res.data.bookings
            : [];


        console.log(
          "📦 Total bookings:",
          data.length
        );


        setBookings(data);

      } else {

        setBookings([]);

        setError(
          res.data?.message ||
          "Unable to load bookings"
        );
      }

    } catch (err) {

      console.error(
        "❌ Fetch Admin Bookings Error:",
        err
      );


      console.error(
        "❌ Server Response:",
        err.response?.data
      );


      setBookings([]);


      setError(
        err.response?.data?.message ||
        "Unable to load bookings"
      );

    } finally {

      setLoading(false);

    }

  }, []);


  // =====================================================
  // CANCEL BOOKING
  // =====================================================

  const handleCancelBooking = async (bookingId) => {

    if (!bookingId) {
      return;
    }


    const confirmed =
      window.confirm(
        "Are you sure you want to cancel this booking?\n\nThis action will change the booking status to Cancelled."
      );


    if (!confirmed) {
      return;
    }


    try {

      setCancellingId(bookingId);


      console.log(
        "🚫 Cancelling booking:",
        bookingId
      );


      const res =
        await API.patch(
          `/admin/bookings/${bookingId}/cancel`
        );


      console.log(
        "✅ Cancel Booking Response:",
        res.data
      );


      if (res.data?.success) {

        // Update booking immediately in UI
        setBookings((previousBookings) =>
          previousBookings.map((booking) =>
            booking._id === bookingId
              ? {
                  ...booking,
                  status: "Cancelled",
                }
              : booking
          )
        );


        alert(
          "✅ Booking cancelled successfully!"
        );

      } else {

        alert(
          res.data?.message ||
          "Unable to cancel booking"
        );

      }

    } catch (err) {

      console.error(
        "❌ Cancel Booking Error:",
        err
      );


      console.error(
        "❌ Server Response:",
        err.response?.data
      );


      alert(
        err.response?.data?.message ||
        "Unable to cancel booking"
      );

    } finally {

      setCancellingId(null);

    }

  };


  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {

    fetchBookings();

  }, [fetchBookings]);


  // =====================================================
  // DATE FORMAT
  // =====================================================

  const formatDate = (date) => {

    if (!date) {
      return "N/A";
    }


    try {

      const parsedDate =
        new Date(date);


      if (
        Number.isNaN(
          parsedDate.getTime()
        )
      ) {

        return String(date);

      }


      return parsedDate.toLocaleDateString(
        "en-IN",
        {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }
      );

    } catch {

      return String(date);

    }

  };


  // =====================================================
  // TIME SLOTS
  // =====================================================

  const getTimeSlots = (booking) => {

    if (
      Array.isArray(
        booking?.timeSlots
      ) &&
      booking.timeSlots.length > 0
    ) {

      return booking.timeSlots.join(", ");

    }


    if (
      booking?.startTime &&
      booking?.endTime
    ) {

      return `${booking.startTime} - ${booking.endTime}`;

    }


    return "N/A";

  };


  // =====================================================
  // TOTAL AMOUNT
  // =====================================================

  const getTotalAmount = (booking) => {

    return (
      booking?.totalAmount ??
      booking?.totalPrice ??
      booking?.amount ??
      0
    );

  };


  // =====================================================
  // STATUS CLASS
  // =====================================================

  const getStatusClass = (status) => {

    return String(
      status || "Confirmed"
    )
      .toLowerCase()
      .replace(/\s+/g, "-");

  };


  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {

    return (

      <div className="admin-bookings-page">

        <div className="loading-box">

          <div className="loading-spinner"></div>

          <h2>
            Loading Bookings...
          </h2>

          <p>
            Please wait while we fetch all bookings.
          </p>

        </div>

      </div>

    );

  }


  // =====================================================
  // PAGE
  // =====================================================

  return (

    <div className="admin-bookings-page">


      {/* =================================================
          HEADER
      ================================================= */}

      <div className="admin-bookings-header">

        <div className="header-left">

          <div className="header-icon">
            📅
          </div>

          <div>

            <h1>
              Manage Bookings
            </h1>

            <p>
              View and manage all turf bookings
            </p>

          </div>

        </div>


        <div className="booking-counts">
          <div className="booking-count">

            <strong>
              {bookings.length}
            </strong>

            <span>
              Total Bookings
            </span>

          </div>

          <div className="booking-count completed-count">

            <strong>
              {completedBookings}
            </strong>

            <span>
              Completed
            </span>

          </div>
        </div>

      </div>


      {/* =================================================
          ERROR
      ================================================= */}

      {error && (

        <div className="error-box">

          <div className="error-icon">
            ⚠️
          </div>


          <div className="error-content">

            <strong>
              Failed to load bookings
            </strong>

            <p>
              {error}
            </p>

          </div>


          <button
            type="button"
            onClick={fetchBookings}
          >
            🔄 Retry
          </button>

        </div>

      )}


      {/* =================================================
          EMPTY
      ================================================= */}

      {!error &&
        bookings.length === 0 && (

          <div className="no-bookings">

            <div className="empty-icon">
              📭
            </div>

            <h2>
              No Bookings Found
            </h2>

            <p>
              No bookings are available in the system yet.
            </p>

            <button
              type="button"
              className="refresh-btn"
              onClick={fetchBookings}
            >
              🔄 Refresh
            </button>

          </div>

        )}


      {/* =================================================
          BOOKING LIST
      ================================================= */}

      {!error &&
        bookings.length > 0 && (

          <div className="bookings-list">

            {bookings.map((booking) => {

              const turf =
                booking?.turf ||
                booking?.turfId ||
                {};


              const user =
                booking?.user ||
                booking?.userId ||
                {};


              const status =
                booking?.status ||
                "Confirmed";


              const statusClass =
                getStatusClass(status);


              const imageUrl =
                getImageUrl(turf);


              const amount =
                getTotalAmount(booking);


              const isCancelled =
                status.toLowerCase() ===
                "cancelled";

              const isCompleted =
                status.toLowerCase() ===
                "completed";


              const isCancelling =
                cancellingId ===
                booking._id;


              return (

                <div
                  className="admin-booking-card"
                  key={booking._id}
                >


                  {/* =================================================
                      TURF IMAGE
                  ================================================= */}

                  <div className="booking-image-container">

                    <img
                      src={imageUrl}
                      alt={
                        turf?.name ||
                        "Turf"
                      }
                      className="booking-turf-image"
                      loading="lazy"

                      onError={(e) => {

                        console.warn(
                          "⚠️ Turf image failed:",
                          imageUrl
                        );

                        e.currentTarget.onerror =
                          null;

                        e.currentTarget.src =
                          "https://placehold.co/800x500?text=No+Turf+Image";

                      }}
                    />


                    <div
                      className={`image-status ${statusClass}`}
                    >
                      ● {status}
                    </div>

                  </div>


                  {/* =================================================
                      BOOKING DETAILS
                  ================================================= */}

                  <div className="booking-details">

                    <div className="booking-main">


                      {/* =================================================
                          HEADING
                      ================================================= */}

                      <div className="booking-heading">

                        <div>

                          <h2>
                            🏟{" "}
                            {turf?.name ||
                              "Turf"}
                          </h2>


                          <p className="customer-name">

                            Booking Customer:{" "}

                            {user?.name ||
                              "N/A"}

                          </p>

                        </div>


                        <span
                          className={`booking-status ${statusClass}`}
                        >
                          ● {status}
                        </span>

                      </div>


                      {/* =================================================
                          CUSTOMER
                      ================================================= */}

                      <div className="customer-box">

                        <h3>
                          👤 Customer Details
                        </h3>


                        <div className="customer-details">

                          <p>

                            <strong>
                              Name:
                            </strong>{" "}

                            {user?.name ||
                              "N/A"}

                          </p>


                          <p>

                            <strong>
                              Email:
                            </strong>{" "}

                            {user?.email ||
                              "N/A"}

                          </p>


                          <p>

                            <strong>
                              Phone:
                            </strong>{" "}

                            {user?.phone ||
                              "N/A"}

                          </p>

                        </div>

                      </div>


                      {/* =================================================
                          BOOKING INFORMATION
                      ================================================= */}

                      <div className="booking-info-grid">


                        {/* LOCATION */}

                        <div className="info-item">

                          <span>
                            📍
                          </span>

                          <div>

                            <small>
                              Location
                            </small>

                            <strong>
                              {turf?.location ||
                                "N/A"}
                            </strong>

                          </div>

                        </div>


                        {/* SPORT */}

                        <div className="info-item">

                          <span>
                            ⚽
                          </span>

                          <div>

                            <small>
                              Sport
                            </small>

                            <strong>
                              {turf?.sport ||
                                "N/A"}
                            </strong>

                          </div>

                        </div>


                        {/* DATE */}

                        <div className="info-item">

                          <span>
                            📅
                          </span>

                          <div>

                            <small>
                              Booking Date
                            </small>

                            <strong>
                              {formatDate(
                                booking?.bookingDate
                              )}
                            </strong>

                          </div>

                        </div>


                        {/* TIME */}

                        <div className="info-item">

                          <span>
                            ⏰
                          </span>

                          <div>

                            <small>
                              Time
                            </small>

                            <strong>
                              {getTimeSlots(
                                booking
                              )}
                            </strong>

                          </div>

                        </div>


                        {/* HOURS */}

                        <div className="info-item">

                          <span>
                            ⌛
                          </span>

                          <div>

                            <small>
                              Hours
                            </small>

                            <strong>
                              {booking?.hours ??
                                booking?.timeSlots?.length ??
                                0}
                            </strong>

                          </div>

                        </div>


                        {/* AMOUNT */}

                        <div className="info-item price-box">

                          <span>
                            💰
                          </span>

                          <div>

                            <small>
                              Total Amount
                            </small>

                            <strong>
                              ₹{" "}
                              {Number(
                                amount
                              ).toLocaleString(
                                "en-IN"
                              )}
                            </strong>

                          </div>

                        </div>

                      </div>

                    </div>


                    {/* =================================================
                        FOOTER
                    ================================================= */}

                    <div className="booking-footer">

                      <span className="booking-id">

                        Booking ID:{" "}

                        {booking?._id}

                      </span>


                      <div className="booking-actions">


                        {/* CONFIRMED MESSAGE */}

                        {!isCancelled && !isCompleted && (

                          <span
                            className={`confirmed-text ${statusClass}`}
                          >
                            ✓ Booking {status}
                          </span>

                        )}


                        {/* CANCELLED MESSAGE */}

                        {isCancelled && (

                          <span
                            className="confirmed-text cancelled"
                          >
                            ✕ Booking Cancelled
                          </span>

                        )}


                        {/* CANCEL BUTTON */}

                        {!isCancelled && !isCompleted && (

                          <button
                            type="button"
                            className="cancel-booking-btn"

                            disabled={
                              isCancelling
                            }

                            onClick={() =>
                              handleCancelBooking(
                                booking._id
                              )
                            }
                          >

                            {isCancelling
                              ? "⏳ Cancelling..."
                              : "🚫 Cancel Booking"}

                          </button>

                        )}

                      </div>

                    </div>

                  </div>

                </div>

              );

            })}

          </div>

        )}

    </div>

  );

}


export default AdminBookings;