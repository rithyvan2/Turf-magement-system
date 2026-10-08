import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import TurfCard from "../components/TurfCard";
import "./Home.css";

function Home() {
  const [turfs, setTurfs] = useState([]);
  const [filteredTurfs, setFilteredTurfs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedSport, setSelectedSport] = useState("All");

  const getTurfs = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await API.get("/turfs");
      const turfData = response.data.turfs || [];
      setTurfs(turfData);
      setFilteredTurfs(turfData);
    } catch (error) {
      console.log(error);
      setError("Unable to load turfs. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getTurfs();
  }, []);

  useEffect(() => {
    const result = turfs.filter(
      (turf) => {
        const matchesSport =
          selectedSport === "All" ||
          turf.sport?.toLowerCase() === selectedSport.toLowerCase();

        const searchTerm = search.toLowerCase();
        const matchesSearch =
          turf.name?.toLowerCase().includes(searchTerm) ||
          turf.location?.toLowerCase().includes(searchTerm) ||
          turf.sport?.toLowerCase().includes(searchTerm);

        return matchesSport && matchesSearch;
      }
    );

    setFilteredTurfs(result);
  }, [search, selectedSport, turfs]);

  return (
    <div className="home">

      {/* Hero Section */}

      <section className="hero">

        <h1>⚽ Find Your Perfect Turf</h1>

        <p>
          Book Football, Cricket, Badminton & Volleyball Grounds
          in just a few clicks.
        </p>

        <input
          type="text"
          placeholder="🔍 Search by Turf, Location or Sport..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-box"
        />

      </section>

      {/* Sports */}

      <section className="sports">

        <button
          type="button"
          className={`sport-card ${selectedSport === "All" ? "active" : ""}`}
          onClick={() => setSelectedSport("All")}
        >
          All Sports
        </button>

        <button
          type="button"
          className={`sport-card ${selectedSport === "Football" ? "active" : ""}`}
          onClick={() => setSelectedSport("Football")}
        >
          ⚽ Football
        </button>

        <button
          type="button"
          className={`sport-card ${selectedSport === "Cricket" ? "active" : ""}`}
          onClick={() => setSelectedSport("Cricket")}
        >
          🏏 Cricket
        </button>

        <button
          type="button"
          className={`sport-card ${selectedSport === "Badminton" ? "active" : ""}`}
          onClick={() => setSelectedSport("Badminton")}
        >
          🏸 Badminton
        </button>

        <button
          type="button"
          className={`sport-card ${selectedSport === "Volleyball" ? "active" : ""}`}
          onClick={() => setSelectedSport("Volleyball")}
        >
          🏐 Volleyball
        </button>

      </section>

      {/* Turf List */}

      <h2 className="section-title">
        {selectedSport === "All"
          ? "🏟 Popular Turfs"
          : `🏟 ${selectedSport} Turfs`}
      </h2>

      {loading ? (
        <h2 className="loading">Loading Turfs...</h2>
      ) : error ? (
        <div className="state-card error-state">
          <h2>We could not load the turfs</h2>
          <p>{error}</p>
          <button type="button" onClick={getTurfs}>Try Again</button>
        </div>
      ) : filteredTurfs.length === 0 ? (
        <div className="state-card empty-state">
          <h2>No Turf Found</h2>
          <p>Try a different search or check back soon.</p>
        </div>
      ) : (
        <div className="turf-grid">
          {filteredTurfs.map((turf) => (
            <Link
              key={turf._id}
              to={`/turf/${turf._id}`}
              className="card-link"
            >
              <TurfCard turf={turf} />
            </Link>
          ))}
        </div>
      )}

      {/* Features */}

      <section className="features">

        <div className="features-heading">
          <span>WHY BOOK ONLINE</span>
          <h2>Everything you need for a better game</h2>
          <p>Find the right ground, reserve your time, and get ready to play.</p>
        </div>

        <div className="feature-card">
          ⚡
          <h3>Quick Booking</h3>
          <p>Reserve your favourite turf in just a few simple steps.</p>
        </div>

        <div className="feature-card">
          📅
          <h3>Live Availability</h3>
          <p>See open time slots clearly before you make a booking.</p>
        </div>

        <div className="feature-card">
          🛡
          <h3>Trusted Details</h3>
          <p>Compare turf location, sport, price, and facilities in one place.</p>
        </div>

        <div className="feature-card">
          ⭐
          <h3>Play With Confidence</h3>
          <p>Read player reviews and choose grounds that fit your game.</p>
        </div>

      </section>

    </div>
  );
}

export default Home;