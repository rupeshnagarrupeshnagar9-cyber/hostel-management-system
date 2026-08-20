import { Link, useLocation } from "react-router-dom";
import "./navbar.css";

function Navbar() {
  const location = useLocation();

  function isActive(path) {
    return location.pathname === path;
  }

  return (
    <nav className="navbar">

      {/* ================= LOGO ================= */}

      <Link to="/" className="navbar-logo">
        <div className="logo-icon">
          🏨
        </div>

        <div>
          <strong>HostelHub</strong>
          <span>Smart Management</span>
        </div>
      </Link>


      {/* ================= NAVIGATION ================= */}

      <div className="navbar-links">

        <Link
          to="/"
          className={isActive("/") ? "nav-link active" : "nav-link"}
        >
          <span>⌂</span>
          Home
        </Link>

        <Link
          to="/student"
          className={
            isActive("/student")
              ? "nav-link active"
              : "nav-link"
          }
        >
          <span>👨‍🎓</span>
          Students
        </Link>

        <Link
          to="/rooms"
          className={
            isActive("/rooms")
              ? "nav-link active"
              : "nav-link"
          }
        >
          <span>🏨</span>
          Rooms
        </Link>

        <Link
          to="/admin"
          className={
            isActive("/admin")
              ? "nav-link active"
              : "nav-link"
          }
        >
          <span>📊</span>
          Admin
        </Link>

        <Link
          to="/contact"
          className={
            isActive("/contact")
              ? "nav-link active"
              : "nav-link"
          }
        >
          <span>📞</span>
          Contact
        </Link>

      </div>


      {/* ================= RIGHT SIDE ================= */}

      <Link to="/rooms" className="navbar-book">
        Book a Room →
      </Link>

    </nav>
  );
}

export default Navbar;