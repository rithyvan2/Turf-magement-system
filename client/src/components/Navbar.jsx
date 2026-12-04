import "./Navbar.css";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { GiCricketBat } from "react-icons/gi";
import {
  FiCalendar,
  FiGrid,
  FiHome,
  FiLogIn,
  FiLogOut,
  FiMenu,
  FiMoon,
  FiSun,
  FiUser,
  FiUserPlus,
  FiX,
} from "react-icons/fi";
import { useTheme } from "../contexts/ThemeContext";
import { getAssetUrl } from "../config";
import LoadingImage from "./LoadingImage";

const navLinkClass = ({ isActive }) =>
  `nav-item${isActive ? " is-active" : ""}`;

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("user") || "null")
  );

  const token = localStorage.getItem("token");

  useEffect(() => {
    const syncUser = () => {
      setUser(JSON.parse(localStorage.getItem("user") || "null"));
    };

    window.addEventListener("turfkart:user-updated", syncUser);
    window.addEventListener("storage", syncUser);

    return () => {
      window.removeEventListener("turfkart:user-updated", syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  useEffect(() => {
    setUser(JSON.parse(localStorage.getItem("user") || "null"));
  }, [location.key]);

  const logout = () => {
    const storedUser = JSON.parse(localStorage.getItem("user") || "null");
    const chatStorageKey = `turfkart-ai-chat:${storedUser?.id || storedUser?._id || "user"}`;
    sessionStorage.removeItem(chatStorageKey);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setMobileMenuOpen(false);

    navigate("/login");
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <nav className="navbar" aria-label="Main navigation">
      <Link to="/" className="logo" aria-label="TurfKart home" onClick={closeMobileMenu}>
        <span className="logo-mark">
          <span className="logo-monogram">R</span>
          <GiCricketBat className="logo-bat" aria-hidden="true" />
        </span>
        <span className="logo-copy">
          <span className="logo-wordmark">TurfKart</span>
          <span className="logo-tagline">THE GAME STARTS HERE</span>
        </span>
      </Link>

      <button
        type="button"
        className="mobile-menu-toggle"
        aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={mobileMenuOpen}
        aria-controls="primary-navigation-links"
        onClick={() => setMobileMenuOpen((isOpen) => !isOpen)}
      >
        {mobileMenuOpen ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
      </button>

      <div
        className={`nav-links${mobileMenuOpen ? " is-open" : ""}`}
        id="primary-navigation-links"
      >
        <NavLink to="/" end className={navLinkClass} onClick={closeMobileMenu}>
          <FiHome aria-hidden="true" />
          <span>Home</span>
        </NavLink>

        {!token && (
          <>
            <NavLink to="/login" onClick={closeMobileMenu} className={({ isActive }) => `nav-item login-btn${isActive ? " is-active" : ""}`}>
              <FiLogIn aria-hidden="true" />
              Login
            </NavLink>

            <NavLink to="/register" onClick={closeMobileMenu} className={({ isActive }) => `nav-item register-btn${isActive ? " is-active" : ""}`}>
              <FiUserPlus aria-hidden="true" />
              Register
            </NavLink>
          </>
        )}

        {token && (
          <>
            {user?.role === "user" && (
              <NavLink to="/my-bookings" className={navLinkClass} onClick={closeMobileMenu}>
                <FiCalendar aria-hidden="true" />
                My Bookings
              </NavLink>
            )}

            <NavLink to="/profile" className={navLinkClass} onClick={closeMobileMenu}>
              <FiUser aria-hidden="true" />
              Profile
            </NavLink>

            {user?.role === "admin" && (
              <NavLink to="/admin/dashboard" className={navLinkClass} onClick={closeMobileMenu}>
                <FiGrid aria-hidden="true" />
                Dashboard
              </NavLink>
            )}

            <span className="nav-user" title={user?.name || "Account"}>
              {user?.profilePicture ? (
                <LoadingImage
                  className="nav-user-avatar nav-user-image"
                  src={getAssetUrl(user.profilePicture)}
                  alt=""
                  containerStyle={{ width: "30px", height: "30px", flex: "0 0 30px" }}
                  fallback=" "
                />
              ) : (
                <span className="nav-user-avatar" aria-hidden="true">
                  {user?.name?.trim()?.charAt(0)?.toUpperCase() || "U"}
                </span>
              )}
              <span className="nav-user-name">{user?.name || "Account"}</span>
            </span>

            <button
              type="button"
              onClick={logout}
              className="logout-btn"
            >
              <FiLogOut aria-hidden="true" />
              Logout
            </button>
          </>
        )}

        <button
          type="button"
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          aria-pressed={theme === "dark"}
        >
          <span className="theme-toggle-icon" aria-hidden="true">
            {theme === "dark" ? <FiSun /> : <FiMoon />}
          </span>
          <span className="theme-toggle-label">
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </span>
        </button>
      </div>
    </nav>
  );
}

export default Navbar;