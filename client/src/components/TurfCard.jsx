import "./TurfCard.css";
import { useNavigate } from "react-router-dom";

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
    <div className="turf-card">

      {/* IMAGE */}
      <div className="image-box">

        <img
          src={
            turf.image
              ? turf.image.startsWith("http")
                ? turf.image
                : `http://localhost:5000/uploads/${turf.image}`
              : "https://placehold.co/600x400?text=Turf"
          }
          alt={turf.name}
        />

        {/* RATING */}
        <div className="rating">
          ⭐ {turf.rating ? Number(turf.rating).toFixed(1) : "0.0"}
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
          className={
            isAvailable
              ? "book-btn"
              : "book-btn disabled"
          }
          onClick={handleViewDetails}
          disabled={!isAvailable}
        >
          {isAvailable
            ? "View Details →"
            : "Turf Unavailable"}
        </button>

      </div>

    </div>
  );
}

export default TurfCard;