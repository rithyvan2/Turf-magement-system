import "./Navbar.css";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { GiCricketBat } from "react-icons/gi";
import {
  FiCalendar,
  FiGrid,
  FiHome,
  FiLogIn,
  FiLogOut,
  FiUser,
  FiUserPlus,
} from "react-icons/fi";

const navLinkClass = ({ isActive }) =>
  `nav-item${isActive ? " is-active" : ""}`;

function Navbar() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  return (
    <nav className="navbar" aria-label="Main navigation">
      <Link to="/" className="logo" aria-label="TurfKart home">
        <span className="logo-mark">
          <span className="logo-monogram">R</span>
          <GiCricketBat className="logo-bat" aria-hidden="true" />
        </span>
        <span className="logo-copy">
          <span className="logo-wordmark">TurfKart</span>
          <span className="logo-tagline">THE GAME STARTS HERE</span>
        </span>
      </Link>

      <div className="nav-links">
        <NavLink to="/" end className={navLinkClass}>
          <FiHome aria-hidden="true" />
          <span>Home</span>
        </NavLink>

        {!token && (
          <>
            <NavLink to="/login" className={({ isActive }) => `nav-item login-btn${isActive ? " is-active" : ""}`}>
              <FiLogIn aria-hidden="true" />
              Login
            </NavLink>

            <NavLink to="/register" className={({ isActive }) => `nav-item register-btn${isActive ? " is-active" : ""}`}>
              <FiUserPlus aria-hidden="true" />
              Register
            </NavLink>
          </>
        )}

        {token && (
          <>
            {user?.role === "user" && (
              <NavLink to="/my-bookings" className={navLinkClass}>
                <FiCalendar aria-hidden="true" />
                My Bookings
              </NavLink>
            )}

            <NavLink to="/profile" className={navLinkClass}>
              <FiUser aria-hidden="true" />
              Profile
            </NavLink>

            {user?.role === "admin" && (
              <NavLink to="/admin/dashboard" className={navLinkClass}>
                <FiGrid aria-hidden="true" />
                Dashboard
              </NavLink>
            )}

            <span className="nav-user" title={user?.name || "Account"}>
              <span className="nav-user-avatar" aria-hidden="true">
                {user?.name?.trim()?.charAt(0)?.toUpperCase() || "U"}
              </span>
              <span className="nav-user-name">{user?.name || "Account"}</span>
            </span>

            <button
              onClick={logout}
              className="logout-btn"
              type="button"
            >
              <FiLogOut aria-hidden="true" />
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;