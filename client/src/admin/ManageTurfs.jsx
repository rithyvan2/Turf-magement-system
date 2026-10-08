import { useEffect, useState } from "react";
import API from "../services/api";
import { Link } from "react-router-dom";

function ManageTurfs() {
  const [turfs, setTurfs] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchTurfs();
  }, []);

  const fetchTurfs = async () => {
    try {
      const res = await API.get("/turfs");
      setTurfs(res.data.turfs);
    } catch (err) {
      console.log(err);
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
        {filteredTurfs.map((turf) => (
          <div
            key={turf._id}
            style={{
              background: "#EEF6FF",
              borderRadius: "18px",
              overflow: "hidden",
              boxShadow: "0 10px 20px rgba(0,0,0,.1)",
            }}
          >
            <img
              src={turf.image}
              alt={turf.name}
              style={{
                width: "100%",
                height: "220px",
                objectFit: "cover",
              }}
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