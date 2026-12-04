import { useEffect, useState } from "react";
import API from "../services/api";
import { getAssetUrl } from "../config";
import { Link } from "react-router-dom";
import LoadingImage from "../components/LoadingImage";
import { TurfGridSkeleton } from "../components/skeletons/Skeleton";

function ManageTurfs() {
  const [turfs, setTurfs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchTurfs();
  }, []);

  const fetchTurfs = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await API.get("/turfs");
      setTurfs(res.data.turfs);
    } catch (err) {
      console.error("Failed to load turfs:", err);
      setError(err.response?.data?.message || "Unable to load turfs.");
    } finally {
      setLoading(false);
    }
  };

  const deleteTurf = async (id) => {
    const confirmDelete = window.confirm(
      "Delete this turf?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/turfs/${id}`);

      alert("Turf Deleted");

      fetchTurfs();
    } catch (err) {
      console.log(err);

      alert("Unable to delete turf");
    }
  };

  const filteredTurfs = turfs.filter((turf) =>
    turf.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <TurfGridSkeleton count={6} />;
  }

  return (
    <div
      style={{
        background: "#F4F7FC",
        minHeight: "100vh",
        padding: "40px",
      }}
    >
      <h1
        style={{
          textAlign: "center",
          color: "#1F2937",
          marginBottom: "30px",
        }}
      >
        🏟 Manage Turfs
      </h1>

      <input
        type="text"
        placeholder="🔍 Search Turf..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          width: "350px",
          display: "block",
          margin: "auto",
          padding: "12px",
          borderRadius: "10px",
          border: "1px solid #CBD5E1",
          marginBottom: "35px",
        }}
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit,minmax(320px,1fr))",
          gap: "25px",
        }}
      >
        {error ? (
          <div className="state-card error-state" role="alert">
            <h2>We could not load turfs</h2>
            <p>{error}</p>
            <button type="button" onClick={fetchTurfs}>Retry</button>
          </div>
        ) : filteredTurfs.length === 0 ? (
          <div className="state-card empty-state">
            <h2>No Turf Found</h2>
            <p>Try a different search or check back soon.</p>
          </div>
        ) : filteredTurfs.map((turf) => (
          <div
            key={turf._id}
            style={{
              background: "#EEF6FF",
              borderRadius: "18px",
              overflow: "hidden",
              boxShadow: "0 10px 20px rgba(0,0,0,.1)",
            }}
          >
            <LoadingImage
              src={getAssetUrl(turf.image)}
              alt={turf.name}
              containerStyle={{ width: "100%", height: "220px" }}
              style={{ objectFit: "cover" }}
              fallback="Turf image unavailable"
            />

            <div style={{ padding: "20px" }}>
              <h2>{turf.name}</h2>

              <p>📍 {turf.location}</p>

              <p>⚽ {turf.sport}</p>

              <h3
                style={{
                  color: "#10B981",
                }}
              >
                ₹ {turf.price}/Hour
              </h3>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: "20px",
                }}
              >
                <Link to={`/admin/edit-turf/${turf._id}`}>
                  <button
                    style={{
                      background: "#3B82F6",
                      color: "#fff",
                      border: "none",
                      padding: "10px 20px",
                      borderRadius: "8px",
                      cursor: "pointer",
                    }}
                  >
                    ✏ Edit
                  </button>
                </Link>

                <button
                  onClick={() => deleteTurf(turf._id)}
                  style={{
                    background: "#EF4444",
                    color: "#fff",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: "8px",
                    cursor: "pointer",
                  }}
                >
                  🗑 Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ManageTurfs;