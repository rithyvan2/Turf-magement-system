  import { useEffect, useState } from "react";
  import API from "../services/api";
  import "./MyBookings.css";
  import "./ReviewModal.css";

  const BACKEND_URL = "http://localhost:5000";

  function MyBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    // Review modal
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);

    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");
    const [submittingReview, setSubmittingReview] = useState(false);

    // Existing reviews
    const [myReviews, setMyReviews] = useState({});

    // =========================================
    // FETCH BOOKINGS
    // =========================================

    const fetchBookings = async () => {
      try {
        setLoading(true);

        const res = await API.get("/bookings/my");

        const bookingData = res.data?.bookings || [];

        setBookings(bookingData);

        // Load reviews for each booking
        const reviewMap = {};

        await Promise.all(
          bookingData.map(async (booking) => {
            try {
              const reviewRes = await API.get(
                `/reviews/my/${booking._id}`
              );

              reviewMap[booking._id] =
                reviewRes.data?.review || null;
            } catch (error) {
              console.error(
                `Review fetch failed for ${booking._id}`,
                error
              );

              reviewMap[booking._id] = null;
            }
          })
        );

        setMyReviews(reviewMap);
      } catch (err) {
        console.error("Fetch bookings error:", err);

        alert(
          err.response?.data?.message ||
            "Failed to load bookings"
        );
      } finally {
        setLoading(false);
      }
    };

    // =========================================
    // LOAD BOOKINGS
    // =========================================

    useEffect(() => {
      fetchBookings();
    }, []);

    // =========================================
    // CANCEL BOOKING
    // =========================================

    const cancelBooking = async (id) => {
      const confirmed = window.confirm(
        "Are you sure you want to cancel this booking?"
      );

      if (!confirmed) return;

      try {
        await API.put(`/bookings/${id}/cancel`);

        alert("Booking cancelled successfully.");

        await fetchBookings();
      } catch (err) {
        console.error("Cancel booking error:", err);

        alert(
          err.response?.data?.message ||
            "Unable to cancel booking"
        );
      }
    };

    // =========================================
    // OPEN REVIEW MODAL
    // =========================================

    const openReviewModal = (booking) => {
      const existingReview = myReviews[booking._id];

      setSelectedBooking(booking);

      if (existingReview) {
        setRating(existingReview.rating);
        setComment(existingReview.comment);
      } else {
        setRating(0);
        setComment("");
      }

      setShowReviewModal(true);
    };

    // =========================================
    // CLOSE REVIEW MODAL
    // =========================================

    const closeReviewModal = () => {
      if (submittingReview) return;

      setShowReviewModal(false);
      setSelectedBooking(null);
      setRating(0);
      setComment("");
    };

    // =========================================
    // SUBMIT REVIEW
    // =========================================

    const submitReview = async () => {
      if (!selectedBooking) return;

      if (rating < 1 || rating > 5) {
        alert("Please select a rating.");
        return;
      }

      if (comment.trim().length < 3) {
        alert(
          "Please write at least 3 characters in your review."
        );
        return;
      }

      try {
        setSubmittingReview(true);

        const response = await API.post("/reviews", {
          turfId: selectedBooking.turf._id,
          bookingId: selectedBooking._id,
          rating,
          comment: comment.trim(),
        });

        if (response.data?.success) {
          alert("⭐ Review submitted successfully!");

          setMyReviews((prev) => ({
            ...prev,
            [selectedBooking._id]: response.data.review,
          }));

          closeReviewModal();
        }
      } catch (err) {
        console.error("Submit review error:", err);

        alert(
          err.response?.data?.message ||
            "Failed to submit review"
        );
      } finally {
        setSubmittingReview(false);
      }
    };

    // =========================================
    // DELETE REVIEW
    // =========================================

    const deleteReview = async (bookingId) => {
      const review = myReviews[bookingId];

      if (!review?._id) return;

      const confirmed = window.confirm(
        "Are you sure you want to delete your review?"
      );

      if (!confirmed) return;

      try {
        await API.delete(`/reviews/${review._id}`);

        alert("Review deleted successfully.");

        setMyReviews((prev) => ({
          ...prev,
          [bookingId]: null,
        }));

        setShowReviewModal(false);
      } catch (err) {
        console.error("Delete review error:", err);

        alert(
          err.response?.data?.message ||
            "Failed to delete review"
        );
      }
    };

    // =========================================
    // LOADING
    // =========================================

    if (loading) {
      return (
        <div className="bookings-loading">
          <div className="loading-spinner"></div>
          <p>Loading your bookings...</p>
        </div>
      );
    }

    // =========================================
    // PAGE
    // =========================================

    return (
      <>
        <div className="bookings-wrapper">
          <div className="bookings-container">

            {/* PAGE HEADER */}

            <div className="bookings-page-header">
              <div>
                <span className="page-eyebrow">
                  YOUR ACTIVITY
                </span>

                <h1 className="bookings-title">
                  My Bookings
                </h1>

                <p className="bookings-subtitle">
                  Manage your turf bookings and share
                  your experience.
                </p>
              </div>

              <div className="booking-count">
                {bookings.length}{" "}
                {bookings.length === 1
                  ? "Booking"
                  : "Bookings"}
              </div>
            </div>

            {/* EMPTY STATE */}

            {bookings.length === 0 ? (
              <div className="bookings-empty-card">
                <div className="empty-icon">📅</div>

                <h2>No Bookings Yet</h2>

                <p>
                  You haven't booked any turf yet.
                </p>
              </div>
            ) : (

              /* BOOKINGS */

              <div className="bookings-list">

                {bookings.map((booking) => {
                  const turf = booking?.turf;

                  const imageUrl = turf?.image
                    ? turf.image.startsWith("http")
                      ? turf.image
                      : `${BACKEND_URL}/uploads/${turf.image}`
                    : "https://placehold.co/640x480?text=No+Turf+Image";

                  const bookingStatus =
                    booking?.status?.toLowerCase() ||
                    "pending";

                  let statusClass = "pending";
                  let displayStatus = booking?.status || "Pending";

                  if (bookingStatus === "confirmed") {
                    statusClass = "confirmed";
                  } else if (
                    bookingStatus === "cancelled"
                  ) {
                    statusClass = "cancelled";
                  } else if (
                    bookingStatus === "completed"
                  ) {
                    statusClass = "completed";
                    displayStatus = "✅ Completed";
                  }

                  const existingReview =
                    myReviews[booking._id];

                  const canReview =
                    turf &&
                    (bookingStatus === "confirmed" ||
                      bookingStatus === "completed");

                  return (
                    <div
                      key={booking._id}
                      className="booking-card"
                    >

                      {/* IMAGE */}

                      <div className="booking-image-container">

                        <img
                          src={imageUrl}
                          alt={turf?.name || "Turf"}
                          className="booking-image"
                          onError={(e) => {
                            e.currentTarget.onerror = null;

                            e.currentTarget.src =
                              "https://placehold.co/640x480?text=No+Turf+Image";
                          }}
                        />

                      </div>

                      {/* DETAILS */}

                      <div className="booking-details">

                        <div>

                          {/* HEADER */}

                          <div className="booking-header">

                            <h2
                              className={`turf-name ${
                                !turf
                                  ? "turf-deleted"
                                  : ""
                              }`}
                            >
                              {turf?.name ||
                                "⚠ Turf No Longer Available"}
                            </h2>

                            <span
                              className={`status-badge ${statusClass}`}
                            >
                              {displayStatus}
                            </span>

                          </div>

                          {/* META */}

                          <div className="booking-meta">

                            <span className="booking-meta-item">
                              📍{" "}
                              {turf?.location ||
                                "Location unavailable"}
                            </span>

                            <span>•</span>

                            <span className="booking-meta-item">
                              ⚽{" "}
                              {turf?.sport ||
                                "General"}
                            </span>

                          </div>

                          {/* INFO */}

                          <div className="booking-info-grid">

                            <div>
                              <span className="info-label">
                                Date
                              </span>

                              <p className="info-value">
                                {booking?.bookingDate ||
                                  "-"}
                              </p>
                            </div>

                            <div>
                              <span className="info-label">
                                Time Slots
                              </span>

                              <p className="info-value">
                                {booking?.timeSlots
                                  ?.length
                                  ? booking.timeSlots.join(
                                      ", "
                                    )
                                  : "-"}
                              </p>
                            </div>

                            <div>
                              <span className="info-label">
                                Total Amount
                              </span>

                              <p className="info-value price">
                                ₹
                                {booking?.totalAmount ||
                                  0}
                              </p>
                            </div>

                          </div>

                          {/* EXISTING REVIEW */}

                          {existingReview && (
                            <div className="existing-review">

                              <div className="review-heading">
                                <span>
                                  Your Review
                                </span>

                                <span className="review-stars">
                                  {"⭐".repeat(
                                    existingReview.rating
                                  )}
                                </span>
                              </div>

                              <p>
                                "{existingReview.comment}"
                              </p>

                            </div>
                          )}

                        </div>

                        {/* ACTIONS */}

                        <div className="booking-actions">

                          {canReview && (
                            <button
                              type="button"
                              className={
                                existingReview
                                  ? "review-btn reviewed"
                                  : "review-btn"
                              }
                              onClick={() =>
                                openReviewModal(
                                  booking
                                )
                              }
                            >
                              {existingReview
                                ? "⭐ View Review"
                                : "⭐ Rate & Review"}
                            </button>
                          )}

                          {turf &&
                            bookingStatus !==
                              "cancelled" &&
                            bookingStatus !==
                              "completed" && (
                              <button
                                type="button"
                                className="cancel-btn"
                                onClick={() =>
                                  cancelBooking(
                                    booking._id
                                  )
                                }
                              >
                                Cancel Booking
                              </button>
                            )}

                        </div>

                      </div>

                    </div>
                  );
                })}

              </div>
            )}

          </div>
        </div>

        {/* =========================================
            REVIEW MODAL
        ========================================= */}

        {showReviewModal && selectedBooking && (
          <div
            className="review-modal-overlay"
            onClick={closeReviewModal}
          >
            <div
              className="review-modal"
              onClick={(e) =>
                e.stopPropagation()
              }
            >

              {/* MODAL HEADER */}

              <div className="review-modal-header">

                <div>
                  <span className="review-eyebrow">
                    SHARE YOUR EXPERIENCE
                  </span>

                  <h2>
                    {myReviews[selectedBooking._id]
                      ? "Your Review"
                      : "Rate This Turf"}
                  </h2>
                </div>

                <button
                  type="button"
                  className="review-close-btn"
                  onClick={closeReviewModal}
                >
                  ×
                </button>

              </div>

              {/* TURF NAME */}

              <div className="review-turf-info">
                <strong>
                  {selectedBooking.turf?.name}
                </strong>

                <span>
                  📍{" "}
                  {selectedBooking.turf?.location}
                </span>
              </div>

              {/* STAR RATING */}

              <div className="rating-section">

                <span className="rating-label">
                  Your Rating
                </span>

                <div className="star-selector">

                  {[1, 2, 3, 4, 5].map(
                    (star) => (
                      <button
                        key={star}
                        type="button"
                        className={
                          star <= rating
                            ? "star-btn active"
                            : "star-btn"
                        }
                        onClick={() =>
                          setRating(star)
                        }
                      >
                        ★
                      </button>
                    )
                  )}

                </div>

                <span className="rating-text">
                  {rating === 0
                    ? "Select a rating"
                    : `${rating} out of 5`}
                </span>

              </div>

              {/* COMMENT */}

              <div className="comment-section">

                <label>
                  Your Experience
                </label>

                <textarea
                  value={comment}
                  onChange={(e) =>
                    setComment(e.target.value)
                  }
                  placeholder="Tell others about your experience..."
                  maxLength={500}
                  disabled={
                    !!myReviews[
                      selectedBooking._id
                    ]
                  }
                />

                <div className="character-count">
                  {comment.length}/500
                </div>

              </div>

              {/* ACTIONS */}

              <div className="review-modal-actions">

                {myReviews[
                  selectedBooking._id
                ] ? (
                  <>
                    <button
                      type="button"
                      className="modal-secondary-btn"
                      onClick={closeReviewModal}
                    >
                      Close
                    </button>

                    <button
                      type="button"
                      className="modal-delete-btn"
                      onClick={() =>
                        deleteReview(
                          selectedBooking._id
                        )
                      }
                    >
                      Delete Review
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="modal-secondary-btn"
                      onClick={closeReviewModal}
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      className="modal-submit-btn"
                      onClick={submitReview}
                      disabled={
                        submittingReview ||
                        rating === 0 ||
                        comment.trim().length < 3
                      }
                    >
                      {submittingReview
                        ? "Submitting..."
                        : "Submit Review"}
                    </button>
                  </>
                )}

              </div>

            </div>
          </div>
        )}
      </>
    );
  }

  export default MyBookings;