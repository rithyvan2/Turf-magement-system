import { useEffect, useState, useCallback } from "react";
import {
  useParams,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import API from "../services/api";
import socket from "../socket";
import "./Booking.css";

function Booking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [turf, setTurf] = useState(null);
  const [bookingDate, setBookingDate] = useState("");
  const [timeSlots, setTimeSlots] = useState([]);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [players, setPlayers] = useState(10);

  const bookingCharge = 100;

  // =====================================================
  // AI BOOKING PARAMETERS
  // =====================================================

  const aiDate = searchParams.get("date");
  const aiSlot = searchParams.get("slot");

  // =====================================================
  // TIME SLOTS
  // =====================================================

  const slots = [
    "12:00 AM - 01:00 AM",
    "01:00 AM - 02:00 AM",
    "02:00 AM - 03:00 AM",
    "03:00 AM - 04:00 AM",
    "04:00 AM - 05:00 AM",
    "05:00 AM - 06:00 AM",
    "06:00 AM - 07:00 AM",
    "07:00 AM - 08:00 AM",
    "08:00 AM - 09:00 AM",
    "09:00 AM - 10:00 AM",
    "10:00 AM - 11:00 AM",
    "11:00 AM - 12:00 PM",
    "12:00 PM - 01:00 PM",
    "01:00 PM - 02:00 PM",
    "02:00 PM - 03:00 PM",
    "03:00 PM - 04:00 PM",
    "04:00 PM - 05:00 PM",
    "05:00 PM - 06:00 PM",
    "06:00 PM - 07:00 PM",
    "07:00 PM - 08:00 PM",
    "08:00 PM - 09:00 PM",
    "09:00 PM - 10:00 PM",
    "10:00 PM - 11:00 PM",
    "11:00 PM - 12:00 AM",
  ];

  // =====================================================
  // FETCH TURF
  // =====================================================

  useEffect(() => {
    const fetchTurf = async () => {
      try {
        const res = await API.get(`/turfs/${id}`);

        console.log("Turf Details:", res.data.turf);

        setTurf(res.data.turf);
      } catch (err) {
        console.error("Fetch Turf Error:", err);
        setTurf(null);
      }
    };

    if (id) {
      fetchTurf();
    }
  }, [id]);

  // =====================================================
  // APPLY AI SELECTED DATE + SLOT
  // =====================================================

  useEffect(() => {
    if (!turf) return;

    if (aiDate) {
      setBookingDate(aiDate);
    }

    if (aiSlot) {
      setTimeSlots([aiSlot]);
    }
  }, [turf, aiDate, aiSlot]);

  // =====================================================
  // FETCH BOOKED SLOTS
  // =====================================================

  const fetchBookedSlots = useCallback(
    async (date) => {
      if (!date || !id) return;

      try {
        const res = await API.get(
          `/bookings/available-slots?turfId=${id}&bookingDate=${date}`
        );

        if (res.data.success) {
          setBookedSlots(res.data.bookedSlots || []);

          // If AI selected a slot which has already
          // become booked, remove it.
          if (
            aiSlot &&
            (res.data.bookedSlots || []).includes(aiSlot)
          ) {
            setTimeSlots((prev) =>
              prev.filter((slot) => slot !== aiSlot)
            );

            alert(
              "Sorry! This slot was just booked by another user. Please select another slot."
            );
          }
        }
      } catch (err) {
        console.error(
          "Error fetching booked slots:",
          err
        );

        setBookedSlots([]);
      }
    },
    [id, aiSlot]
  );

  // =====================================================
  // FETCH BOOKED SLOTS WHEN DATE CHANGES
  // =====================================================

  useEffect(() => {
    if (
      bookingDate &&
      turf?.isAvailable !== false
    ) {
      fetchBookedSlots(bookingDate);
    }
  }, [
    bookingDate,
    fetchBookedSlots,
    turf,
  ]);

  // =====================================================
  // SOCKET CONNECTION
  // =====================================================

  useEffect(() => {
    if (!id) return;

    socket.connect();

    const handleConnect = () => {
      socket.emit("joinTurf", id);
    };

    if (socket.connected) {
      socket.emit("joinTurf", id);
    }

    socket.on("connect", handleConnect);

    return () => {
      socket.emit("leaveTurf", id);
      socket.off("connect", handleConnect);
    };
  }, [id]);

  // =====================================================
  // SOCKET BOOKING EVENTS
  // =====================================================

  useEffect(() => {
    const handleSlotBooked = (data) => {
      if (
        data.turfId !== id ||
        data.bookingDate !== bookingDate
      ) {
        return;
      }

      setBookedSlots((prev) => [
        ...new Set([
          ...prev,
          ...(data.bookedSlots || []),
        ]),
      ]);

      // Remove newly booked slot from selection
      setTimeSlots((prev) =>
        prev.filter(
          (slot) =>
            !(data.bookedSlots || []).includes(slot)
        )
      );
    };

    const handleSlotReleased = (data) => {
      if (
        data.turfId !== id ||
        data.bookingDate !== bookingDate
      ) {
        return;
      }

      setBookedSlots((prev) =>
        prev.filter(
          (slot) =>
            !(data.releasedSlots || []).includes(slot)
        )
      );
    };

    socket.on(
      "slotBooked",
      handleSlotBooked
    );

    socket.on(
      "slotReleased",
      handleSlotReleased
    );

    return () => {
      socket.off(
        "slotBooked",
        handleSlotBooked
      );

      socket.off(
        "slotReleased",
        handleSlotReleased
      );
    };
  }, [id, bookingDate]);

  // =====================================================
  // SELECT / UNSELECT SLOT
  // =====================================================

  const toggleSlot = (slot) => {
    if (bookedSlots.includes(slot)) {
      return;
    }

    setTimeSlots((prevSlots) => {
      if (prevSlots.includes(slot)) {
        return prevSlots.filter(
          (selectedSlot) =>
            selectedSlot !== slot
        );
      }

      return [...prevSlots, slot];
    });
  };

  // =====================================================
  // CONFIRM BOOKING
  // =====================================================

  const confirmBooking = async () => {
    if (turf?.isAvailable === false) {
      alert(
        "This turf is currently unavailable."
      );
      return;
    }

    if (!bookingDate) {
      alert(
        "Please select a booking date."
      );
      return;
    }

    if (timeSlots.length === 0) {
      alert(
        "Please select at least one slot."
      );
      return;
    }

    // Extra frontend check
    const alreadyBooked = timeSlots.some(
      (slot) =>
        bookedSlots.includes(slot)
    );

    if (alreadyBooked) {
      alert(
        "One or more selected slots are already booked. Please choose another slot."
      );

      await fetchBookedSlots(bookingDate);
      return;
    }

    try {
      const response = await API.post(
        "/bookings",
        {
          turfId: id,
          bookingDate,
          timeSlots,
          hours: timeSlots.length,
          players,
        }
      );

      console.log(
        "Booking Response:",
        response.data
      );

      alert(
        "🎉 Booking Successful!"
      );

      setTimeSlots([]);

      await fetchBookedSlots(
        bookingDate
      );

      navigate("/my-bookings");
    } catch (err) {
      console.error(
        "Booking Error:",
        err
      );

      alert(
        err.response?.data?.message ||
          "Booking Failed"
      );

      // Refresh slots after booking error
      await fetchBookedSlots(
        bookingDate
      );
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (!turf) {
    return (
      <div className="booking-page">
        <p
          style={{
            marginTop: "80px",
            color: "#64748b",
            textAlign: "center",
          }}
        >
          Loading Turf Details...
        </p>
      </div>
    );
  }

  // =====================================================
  // TURF UNAVAILABLE
  // =====================================================

  if (turf.isAvailable === false) {
    return (
      <div className="booking-page">
        <div className="unavailable-page-card">

          <div className="unavailable-icon">
            🚫
          </div>

          <h1>
            Turf Unavailable
          </h1>

          <p>
            Sorry,{" "}
            <strong>
              {turf.name}
            </strong>{" "}
            is currently unavailable
            for booking.
          </p>

          <p className="unavailable-subtext">
            Please check again later
            or choose another turf.
          </p>

          <button
            className="back-to-turfs-btn"
            onClick={() =>
              navigate("/")
            }
          >
            ← Back to Turfs
          </button>

        </div>
      </div>
    );
  }

  // =====================================================
  // PRICE CALCULATION
  // =====================================================

  const hourlyRate =
    Number(turf.price) || 0;

  const selectedHours =
    timeSlots.length;

  const turfAmount =
    hourlyRate * selectedHours;

  const total =
    turfAmount + bookingCharge;

  // =====================================================
  // PAGE
  // =====================================================

  return (
    <div className="booking-page">

      <div className="booking-wrapper">

        {/* HERO */}

        <div className="hero-section">

          <img
            src={
              turf.image
                ? turf.image.startsWith(
                    "http"
                  )
                  ? turf.image
                  : `http://localhost:5000/uploads/${turf.image}`
                : "https://placehold.co/800x500?text=No+Image"
            }
            alt={turf.name}
            className="hero-image"
          />

          <div className="hero-overlay">

            <h1>
              {turf.name}
            </h1>

            <p>
              📍 {turf.location}
            </p>

          </div>

        </div>

        {/* CONTENT */}

        <div className="booking-content">

          {/* AI BOOKING NOTICE */}

          {aiDate && aiSlot && (
            <div
              style={{
                padding: "14px 18px",
                marginBottom: "20px",
                borderRadius: "12px",
                background:
                  "rgba(37, 99, 235, 0.10)",
                border:
                  "1px solid rgba(37, 99, 235, 0.30)",
                color: "#2563eb",
                fontWeight: "600",
              }}
            >
              🤖 AI selected slot
              <br />

              <span
                style={{
                  fontSize: "14px",
                  fontWeight: "500",
                }}
              >
                📅 {aiDate}
                {" • "}
                🕐 {aiSlot}
              </span>
            </div>
          )}

          {/* QUICK STATS */}

          <div className="stats-grid">

            <div className="stat-item">

              <span className="stat-label">
                Sport
              </span>

              <span className="stat-value">
                {turf.sport}
              </span>

            </div>

            <div className="stat-item">

              <span className="stat-label">
                Price
              </span>

              <span className="stat-value">
                ₹{hourlyRate} / hr
              </span>

            </div>

            <div className="stat-item">

              <span className="stat-label">
                Rating
              </span>

              <span className="stat-value">
                ⭐ {turf.rating || 0}
              </span>

            </div>

          </div>

          {/* OWNER INFORMATION */}

          <div className="owner-info-card">

            <div className="owner-details">

              <span className="owner-title">
                Turf Owner
              </span>

              <span className="owner-name">
                {turf.ownerName} (
                {turf.ownerPhone})
              </span>

            </div>

            {turf.googleMapLink && (
              <a
                href={
                  turf.googleMapLink
                }
                target="_blank"
                rel="noreferrer"
                className="map-link-btn"
              >
                📍 Directions
              </a>
            )}

          </div>

          {/* BOOKING FORM */}

          <div className="form-section">

            {/* DATE */}

            <div className="input-block">

              <label>
                1. Select Date
              </label>

              <input
                type="date"
                className="clean-input"
                min={
                  new Date()
                    .toISOString()
                    .split("T")[0]
                }
                value={bookingDate}
                onChange={(e) => {
                  setBookingDate(
                    e.target.value
                  );

                  setTimeSlots([]);
                }}
              />

            </div>

            {/* TIME SLOTS */}

            <div className="input-block">

              <label>
                2. Choose Time Slots
              </label>

              <div className="slot-scroll-container">

                {slots.map(
                  (slot) => {

                    const isBooked =
                      bookedSlots.includes(
                        slot
                      );

                    const isSelected =
                      timeSlots.includes(
                        slot
                      );

                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={
                          isBooked
                        }
                        onClick={() =>
                          toggleSlot(
                            slot
                          )
                        }
                        className={`clean-slot-btn ${
                          isBooked
                            ? "booked"
                            : isSelected
                            ? "selected"
                            : ""
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  }
                )}

              </div>

            </div>

            {/* PLAYERS */}

            <div className="input-block">

              <label>
                3. Number of Players
              </label>

              <input
                type="number"
                className="clean-input"
                min="1"
                max={
                  turf.maxPlayers ||
                  30
                }
                value={players}
                onChange={(e) => {
                  const value =
                    Number(
                      e.target.value
                    );

                  if (
                    value >= 1 &&
                    value <=
                      (turf.maxPlayers ||
                        30)
                  ) {
                    setPlayers(value);
                  }
                }}
              />

              <small>
                Maximum players:{" "}
                {turf.maxPlayers ||
                  30}
              </small>

            </div>

          </div>

          {/* BILLING SUMMARY */}

          <div className="clean-summary">

            <div className="summary-item">
              <span>
                Selected Hours
              </span>

              <span>
                {selectedHours} hrs
              </span>
            </div>

            <div className="summary-item">
              <span>
                Hourly Rate
              </span>

              <span>
                ₹{hourlyRate}
              </span>
            </div>

            <div className="summary-item">
              <span>
                Turf Amount
              </span>

              <span>
                ₹{turfAmount}
              </span>
            </div>

            <div className="summary-item">
              <span>
                Booking Fee
              </span>

              <span>
                ₹{bookingCharge}
              </span>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-item total-item">

              <span>
                Total Payable
              </span>

              <span className="price-highlight">
                ₹{total}
              </span>

            </div>

          </div>

          {/* CONFIRM BUTTON */}

          <button
            className="primary-pay-btn"
            onClick={
              confirmBooking
            }
            disabled={
              !bookingDate ||
              timeSlots.length === 0
            }
          >
            Confirm & Pay ₹{total}
          </button>

        </div>

      </div>

    </div>
  );
}

export default Booking;