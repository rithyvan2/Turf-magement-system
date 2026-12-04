import { useEffect, useState } from "react";
import { FiArrowUpRight, FiHeadphones, FiMail, FiPhone } from "react-icons/fi";
import API from "../services/api";
import TurfCard from "../components/TurfCard";
import { TurfGridSkeleton } from "../components/skeletons/Skeleton";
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
      const response = await API.get("/turfs", { timeout: 10000 });
      const turfData = response.data.turfs || [];
      setTurfs(turfData);
      setFilteredTurfs(turfData);
    } catch (error) {
      console.error("Failed to load turfs:", error);
      setError(
        error.response
          ? "Unable to load turfs. Please try again."
          : "The server is unavailable. Check that the backend is running, then try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getTurfs();
  }, []);

  useEffect(() => {
    const result = turfs.filter((turf) => {
      const matchesSport =
        selectedSport === "All" ||
        turf.sport?.toLowerCase() === selectedSport.toLowerCase();
      const searchTerm = search.toLowerCase();
      const matchesSearch =
        turf.name?.toLowerCase().includes(searchTerm) ||
        turf.location?.toLowerCase().includes(searchTerm) ||
        turf.sport?.toLowerCase().includes(searchTerm);
      return matchesSport && matchesSearch;
    });
    setFilteredTurfs(result);
  }, [search, selectedSport, turfs]);

  return (
    <div className="home">
      <section className="hero">
        <span className="hero-eyebrow">YOUR NEXT GAME STARTS HERE</span>
        <h1>Find your perfect turf</h1>
        <p>Explore great grounds and book your next game in just a few clicks.</p>
        <input
          type="text"
          placeholder="Search turfs, locations or sports..."
          aria-label="Search turfs by name, location or sport"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="search-box"
        />
      </section>

      <section className="sports">
        <button type="button" className={`sport-card ${selectedSport === "All" ? "active" : ""}`} onClick={() => setSelectedSport("All")}>All Sports</button>
        <button type="button" className={`sport-card ${selectedSport === "Football" ? "active" : ""}`} onClick={() => setSelectedSport("Football")}>⚽ Football</button>
        <button type="button" className={`sport-card ${selectedSport === "Cricket" ? "active" : ""}`} onClick={() => setSelectedSport("Cricket")}>🏏 Cricket</button>
        <button type="button" className={`sport-card ${selectedSport === "Badminton" ? "active" : ""}`} onClick={() => setSelectedSport("Badminton")}>🏸 Badminton</button>
        <button type="button" className={`sport-card ${selectedSport === "Volleyball" ? "active" : ""}`} onClick={() => setSelectedSport("Volleyball")}>🏐 Volleyball</button>
      </section>

      <h2 className="section-title">
        {selectedSport === "All" ? "🏟 Popular Turfs" : `🏟 ${selectedSport} Turfs`}
      </h2>

      {loading ? (
        <TurfGridSkeleton />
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
          {filteredTurfs.map((turf) => <TurfCard key={turf._id} turf={turf} />)}
        </div>
      )}

      <section className="features">
        <div className="features-heading">
          <span>WHY BOOK ONLINE</span>
          <h2>Everything you need for a better game</h2>
          <p>Find the right ground, reserve your time, and get ready to play.</p>
        </div>
        <div className="feature-card">⚡<h3>Quick Booking</h3><p>Reserve your favourite turf in just a few simple steps.</p></div>
        <div className="feature-card">📅<h3>Live Availability</h3><p>See open time slots clearly before you make a booking.</p></div>
        <div className="feature-card">🛡<h3>Trusted Details</h3><p>Compare turf location, sport, price, and facilities in one place.</p></div>
        <div className="feature-card">⭐<h3>Play With Confidence</h3><p>Read player reviews and choose grounds that fit your game.</p></div>
      </section>

      <section className="home-support" aria-labelledby="home-support-title">
        <div className="home-support-intro">
          <span className="home-support-icon" aria-hidden="true">
            <FiHeadphones />
          </span>
          <div>
            <span className="home-support-eyebrow">TURFKART SUPPORT</span>
            <h2 id="home-support-title">Need a hand?</h2>
            <p>We’re just a call or message away.</p>
          </div>
        </div>

        <div className="home-support-links">
          <a className="home-support-link" href="mailto:rithy@gmail.com">
            <span className="home-support-link-icon" aria-hidden="true"><FiMail /></span>
            <span className="home-support-link-copy">
              <small>Email us</small>
              <strong>rithy@gmail.com</strong>
            </span>
            <FiArrowUpRight className="home-support-arrow" aria-hidden="true" />
          </a>

          <a className="home-support-link" href="tel:9025090250">
            <span className="home-support-link-icon" aria-hidden="true"><FiPhone /></span>
            <span className="home-support-link-copy">
              <small>Call us</small>
              <strong>9025090250</strong>
            </span>
            <FiArrowUpRight className="home-support-arrow" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}

export default Home;
