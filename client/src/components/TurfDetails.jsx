import { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import { getAssetUrl } from "../config";
import LoadingImage from "./LoadingImage";
import {
  ReviewListSkeleton,
  TurfDetailsSkeleton,
} from "./skeletons/Skeleton";
import "./TurfDetails.css";

function TurfDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  // =====================================================
  // TURF
  // =====================================================

  const [turf, setTurf] = useState(null);
  const [loading, setLoading] = useState(true);
  const [turfError, setTurfError] = useState("");

  // =====================================================
  // REVIEWS
  // =====================================================

  const [reviews, setReviews] = useState([]);
  const [reviewLoading, setReviewLoading] = useState(true);
  const [reviewError, setReviewError] = useState("");

  // =====================================================
  // REVIEW FORM
  // =====================================================

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");

  const [submittingReview, setSubmittingReview] =
    useState(false);

  // =====================================================
  // USER
  // =====================================================

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);

  // =====================================================
  // GET USER LOGIN STATUS
  // =====================================================

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    let userId = null;

    try {
      const user = storedUser ? JSON.parse(storedUser) : null;
      userId = user?._id || user?.id || null;
    } catch {
      userId = null;
    }

    setIsLoggedIn(!!token);
    setCurrentUserId(userId?.toString() || null);
  }, []);

  // =====================================================
  // FETCH TURF
  // =====================================================

  const fetchTurf = useCallback(async () => {
    if (!id) return;

    try {
      setLoading(true);
      setTurfError("");
      const response = await API.get(`/turfs/${id}`);
      setTurf(response.data.turf || response.data);
    } catch (error) {
      console.error("❌ Fetch Turf Error:", error);
      setTurfError(error.response?.data?.message || "Unable to load turf details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTurf();
  }, [fetchTurf]);

  // =====================================================
  // FETCH REVIEWS
  // =====================================================

  const fetchReviews = useCallback(async () => {
    if (!id) return;

    try {
      setReviewLoading(true);
      setReviewError("");

      const response = await API.get(
        `/reviews/turf/${id}`
      );

      if (response.data.success) {
        setReviews(
          response.data.reviews || []
        );
      }
    } catch (error) {
      console.error(
        "❌ Fetch Reviews Error:",
        error
      );

      setReviewError(error.response?.data?.message || "Unable to load reviews.");
      setReviews([]);
    } finally {
      setReviewLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  // =====================================================
  // STAR SELECT
  // =====================================================

  const handleStarClick = (value) => {
    setRating(value);
  };

  // =====================================================
  // SUBMIT REVIEW
  // =====================================================

  const submitReview = async (e) => {
    e.preventDefault();

    if (!isLoggedIn) {
      alert(
        "Please login to submit a review."
      );

      navigate("/login");
      return;
    }

    if (rating === 0) {
      alert("Please select a rating.");
      return;
    }

    if (!comment.trim()) {
      alert("Please write a review.");
      return;
    }

    try {
      setSubmittingReview(true);

      /*
       * IMPORTANT:
       *
       * A review requires a bookingId.
       *
       * For now we check the user's bookings
       * and find a booking for this turf.
       */

      const bookingsResponse =
        await API.get("/bookings/my");

      const bookings =
        bookingsResponse.data.bookings || [];

      const eligibleBookings = bookings.filter((booking) => {
        const bookingTurf = booking.turf?._id || booking.turf;

        return (
          bookingTurf?.toString() === id?.toString() &&
          booking.status !== "Cancelled"
        );
      });

      const bookingsWithReviews = await Promise.all(
        eligibleBookings.map(async (booking) => {
          const reviewResponse = await API.get(
            `/reviews/my/${booking._id}`
          );

          return {
            booking,
            hasReview: Boolean(reviewResponse.data.review),
          };
        })
      );

      const eligibleBooking = bookingsWithReviews.find(
        ({ hasReview }) => !hasReview
      )?.booking;

      if (!eligibleBooking) {
        alert(
          "You can review this turf only after booking it."
        );

        return;
      }

      // =================================================
      // CREATE REVIEW
      // =================================================

      const response = await API.post(
        "/reviews",
        {
          turfId: id,
          bookingId:
            eligibleBooking._id,
          rating,
          comment:
            comment.trim(),
        }
      );

      if (response.data.success) {
        alert(
          "⭐ Review submitted successfully!"
        );

        setRating(0);
        setHoverRating(0);
        setComment("");

        // Refresh reviews

        await fetchReviews();

        // Update turf rating on page

        setTurf((prev) => ({
          ...prev,

          rating:
            response.data.rating ??
            prev.rating,

          totalReviews:
            response.data.totalReviews ??
            prev.totalReviews,
        }));
      }
    } catch (error) {
      console.error(
        "❌ Submit Review Error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to submit review."
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  // =====================================================
  // DELETE REVIEW
  // =====================================================

  const deleteReview = async (
    reviewId
  ) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const response =
        await API.delete(
          `/reviews/${reviewId}`
        );

      if (response.data.success) {
        alert(
          "Review deleted successfully."
        );

        await fetchReviews();

        const remainingReviews = reviews.filter(
          (review) => review._id !== reviewId
        );

        const remainingRatingTotal = remainingReviews.reduce(
          (sum, review) => sum + Number(review.rating),
          0
        );

        setTurf((prev) => ({
          ...prev,
          rating: remainingReviews.length
            ? Number((remainingRatingTotal / remainingReviews.length).toFixed(1))
            : 0,
          totalReviews: remainingReviews.length,
        }));
      }
    } catch (error) {
      console.error(
        "❌ Delete Review Error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to delete review."
      );
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return <TurfDetailsSkeleton />;
  }

  // =====================================================
  // TURF NOT FOUND
  // =====================================================

  if (!turf) {
    return (
      <div className="turf-details-error">
        <h2>
          {turfError || "Turf not found"}
        </h2>

        <button
          onClick={fetchTurf}
        >
          Retry
        </button>
        <button onClick={() => navigate("/")}>Back to Turfs</button>
      </div>
    );
  }

  // =====================================================
  // RATING DISPLAY
  // =====================================================

  const turfRating =
    Number(turf.rating) || 0;

  const totalReviews =
    Number(turf.totalReviews) || 0;

  // =====================================================
  // IMAGE URL
  // =====================================================

  const imageUrl = turf.image
    ? getAssetUrl(turf.image)
    : "https://placehold.co/1000x600?text=Turf";

  // =====================================================
  // PAGE
  // =====================================================

  return (
    <div className="turf-details-page">

      {/* =================================================
          HERO
      ================================================= */}

      <section className="turf-details-hero">

        <LoadingImage
          src={imageUrl}
          alt={turf.name}
          className="turf-details-image"
          fallback="Turf image unavailable"
        />

        <div className="turf-details-overlay">

          <div className="hero-content">

            <span className="hero-sport">
              ⚽ {turf.sport}
            </span>

            <h1>
              {turf.name}
            </h1>

            <p>
              📍 {turf.location}
            </p>

            <div className="hero-rating">

              <span>
                ⭐
              </span>

              <strong>
                {turfRating.toFixed(1)}
              </strong>

              <span>
                ({totalReviews} reviews)
              </span>

            </div>

          </div>

        </div>

      </section>

      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <main className="turf-details-content">

        {/* =================================================
            INFO GRID
        ================================================= */}

        <section className="turf-info-grid">

          <div className="info-card">

            <span>
              💰
            </span>

            <div>
              <small>
                Price
              </small>

              <strong>
                ₹{turf.price} / hour
              </strong>
            </div>

          </div>

          <div className="info-card">

            <span>
              🕐
            </span>

            <div>
              <small>
                Timings
              </small>

              <strong>
                {turf.openingTime} -
                {turf.closingTime}
              </strong>
            </div>

          </div>

          <div className="info-card">

            <span>
              👥
            </span>

            <div>
              <small>
                Capacity
              </small>

              <strong>
                {turf.maxPlayers || 10} Players
              </strong>
            </div>

          </div>

        </section>

        {/* =================================================
            REVIEWS SECTION
        ================================================= */}

        <section className="reviews-section">

          {/* =================================================
              REVIEW HEADER
          ================================================= */}

          <div className="reviews-header">

            <div className="section-heading">

              <span>
                CUSTOMER REVIEWS
              </span>

              <h2>
                What players say
              </h2>

            </div>

            <div className="rating-summary">

              <div className="big-rating">
                {turfRating.toFixed(1)}
              </div>

              <div>

                <div className="summary-stars">
                  {"★★★★★".split("").map(
                    (_, index) => (
                      <span
                        key={index}
                        className={
                          index <
                          Math.round(
                            turfRating
                          )
                            ? "active"
                            : ""
                        }
                      >
                        ★
                      </span>
                    )
                  )}
                </div>

                <p>
                  Based on{" "}
                  {totalReviews}{" "}
                  reviews
                </p>

              </div>

            </div>

          </div>

          {/* =================================================
              WRITE REVIEW
          ================================================= */}

          <div className="review-form-card">

            <div className="review-form-heading">

              <div>

                <span>
                  SHARE YOUR EXPERIENCE
                </span>

                <h3>
                  Rate this turf
                </h3>

              </div>

            </div>

            {!isLoggedIn ? (
              <div className="login-review-box">

                <p>
                  Login to share your
                  experience and rate this
                  turf.
                </p>

                <button
                  onClick={() =>
                    navigate("/login")
                  }
                >
                  Login to Review
                </button>

              </div>
            ) : (
              <form
                onSubmit={submitReview}
              >

                {/* STAR SELECTOR */}

                <div className="star-selector">

                  <label>
                    Your Rating
                  </label>

                  <div className="stars">

                    {[1, 2, 3, 4, 5].map(
                      (star) => (
                        <button
                          key={star}
                          type="button"
                          className={
                            star <=
                            (hoverRating ||
                              rating)
                              ? "star active"
                              : "star"
                          }
                          onMouseEnter={() =>
                            setHoverRating(
                              star
                            )
                          }
                          onMouseLeave={() =>
                            setHoverRating(
                              0
                            )
                          }
                          onClick={() =>
                            handleStarClick(
                              star
                            )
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

                <div className="comment-field">

                  <label>
                    Your Review
                  </label>

                  <textarea
                    rows="5"
                    placeholder="Tell other players about your experience..."
                    value={comment}
                    maxLength={500}
                    onChange={(e) =>
                      setComment(
                        e.target.value
                      )
                    }
                  />

                  <span>
                    {comment.length}/500
                  </span>

                </div>

                <button
                  type="submit"
                  className="submit-review-btn"
                  disabled={
                    submittingReview ||
                    rating === 0 ||
                    !comment.trim()
                  }
                >
                  Submit Review →
                </button>

              </form>
            )}

          </div>

          {/* =================================================
              REVIEW LIST
          ================================================= */}

          <div className="review-list">

            {reviewLoading ? (
              <ReviewListSkeleton />
            ) : reviewError ? (
              <div className="no-reviews" role="alert">
                <h3>We could not load reviews</h3>
                <p>{reviewError}</p>
                <button type="button" onClick={fetchReviews}>Retry</button>
              </div>
            ) : reviews.length === 0 ? (
              <div className="no-reviews">

                <div>
                  ⭐
                </div>

                <h3>
                  No reviews yet
                </h3>

                <p>
                  Be the first player to
                  share your experience.
                </p>

              </div>
            ) : (
              reviews.map((review) => (

                <article
                  className="review-card"
                  key={review._id}
                >

                  <div className="review-top">

                    <div className="review-user">

                      <div className="user-avatar">
                        {(
                          review.user?.name ||
                          "U"
                        )
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div>

                        <h4>
                          {review.user?.name ||
                            "User"}
                        </h4>

                        <span>
                          {review.createdAt
                            ? new Date(
                                review.createdAt
                              ).toLocaleDateString(
                                "en-IN",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                }
                              )
                            : ""}
                        </span>

                      </div>

                    </div>

                    <div className="review-rating">

                      {"★★★★★".split("").map(
                        (_, index) => (
                          <span
                            key={index}
                            className={
                              index <
                              review.rating
                                ? "active"
                                : ""
                            }
                          >
                            ★
                          </span>
                        )
                      )}

                    </div>

                  </div>

                  <p className="review-comment">
                    {review.comment}
                  </p>

                  {currentUserId &&
                    (review.user?._id || review.user)?.toString() ===
                      currentUserId && (
                      <button
                        className="delete-review-btn"
                        onClick={() => deleteReview(review._id)}
                      >
                        Delete Review
                      </button>
                    )}

                </article>

              ))
            )}

          </div>

        </section>

        {/* =================================================
            BOOKING CTA
        ================================================= */}

        <section className="booking-cta">

          <div>

            <span>
              Ready to play?
            </span>
 nbh; 
            <h2>
              Reserve your slot now
            </h2>

            <p>
              Choose your preferred date
              and time slot.
            </p>

          </div>

          <button
            disabled={!turf.isAvailable}
            onClick={() =>
              navigate(
                `/booking/${turf._id}`
              )
            }
          >
            {turf.isAvailable
              ? "Book Now →"
              : "Currently Unavailable"}
          </button>

        </section>

      </main>

    </div>
  );
}

export default TurfDetails;