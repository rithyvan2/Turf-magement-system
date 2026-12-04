import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api";
import { getAssetUrl } from "../config";
import LoadingImage from "../components/LoadingImage";
import { TurfDetailsSkeleton } from "../components/skeletons/Skeleton";
import "../components/TurfDetails.css";

function TurfDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [turf, setTurf] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTurf = async () => {
      try {
        const res = await API.get(`/turfs/${id}`);
        setTurf(res.data.turf);
      } catch (err) {
        console.log(err);
        alert("Unable to load turf details");
      } finally {
        setLoading(false);
      }
    };

    fetchTurf();
  }, [id]);

  if (loading) {
    return <TurfDetailsSkeleton />;
  }

  if (!turf) {
    return <h2 className="loading">Turf Not Found</h2>;
  }

  return (
    <div className="details-page">
      <div className="details-container">
        <div className="left-card">
          <LoadingImage
            src={
              turf.image
                ? getAssetUrl(turf.image)
                : "https://via.placeholder.com/600x500?text=No+Image"
            }
            alt={turf.name}
            containerStyle={{ height: "100%" }}
            fallback="Turf image unavailable"
          />
        </div>

        <div className="right-card">
          <div className="content">
            <div className="title">
              <div>
                <span className="rating-badge">⭐ 4.8 Rating</span>
                <h1>{turf.name}</h1>
              </div>
            </div>

            <div className="meta-grid">
              <div className="meta-item">
                <span className="meta-label">📍 Location</span>
                <p>{turf.location}</p>
              </div>

              <div className="meta-item">
                <span className="meta-label">⚽ Sport</span>
                <p>{turf.sport}</p>
              </div>
            </div>

            <div className="description-box">
              <p>{turf.description}</p>
            </div>

            <div className="price-box">
              <span>Starting from</span>
              <h2>₹ {Number(turf.price).toLocaleString()} / Hour</h2>
            </div>

            <div className="cta-group">
              {user?.role !== "admin" && (
                <button className="book-btn" onClick={() => navigate(`/booking/${id}`)}>
                  📅 Book Now
                </button>
              )}

              <button className="contact-btn">📞 Contact Owner</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TurfDetails;