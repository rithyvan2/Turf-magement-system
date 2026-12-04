import "./TurfCard.css";
import { useNavigate } from "react-router-dom";
import { getAssetUrl } from "../config";
import LoadingImage from "./LoadingImage";

function TurfCard({ turf }) {
  const navigate = useNavigate();

  const isAvailable = turf.isAvailable === true;

  const handleViewDetails = () => {
    if (!isAvailable) {
      return;
    }

    navigate(`/turf/${turf._id}`);
  };

  return (
    <article className="turf-card" aria-label={turf.name || "Turf listing"}>

      {/* IMAGE */}
      <div className="image-box">

        <LoadingImage
          src={turf.image ? getAssetUrl(turf.image) : null}
          alt={turf.name || "Turf"}
          fallback="Turf image unavailable"
        />

        {/* RATING */}
        <div className="rating">
          {Number(turf.rating) > 0
            ? `⭐ ${Number(turf.rating).toFixed(1)}`
            : "New"}
        </div>

        {/* AVAILABILITY */}
        <div
          className={
            isAvailable
              ? "availability-badge available"
              : "availability-badge unavailable"
          }
        >
          {isAvailable ? "✓ Available" : "✕ Unavailable"}
        </div>

      </div>

      {/* CARD BODY */}
      <div className="card-body">

        <h2>{turf.name}</h2>

        <p className="location">
          📍 {turf.location}
        </p>

        <div className="sport">
          ⚽ {turf.sport}
        </div>

        <div className="price">
          ₹ {Number(turf.price).toLocaleString()} / Hour
        </div>

        {/* BUTTON */}
        <button  
          type="button"
          className={
            isAvailable
              ? "book-btn"
              : "book-btn disabled"
          }
          onClick={handleViewDetails}
          disabled={!isAvailable}
        >
          {isAvailable
            ? "Book now →"
            : "Turf Unavailable"}
        </button>

      </div>

    </article>
  );
}

export default TurfCard;
