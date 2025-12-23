import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/Navbar.css";
import { FaSignOutAlt, FaUser } from "react-icons/fa";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-logo">
          <h1 onClick={() => navigate("/")}>🎉 EventEase</h1>
        </div>

        <div className="navbar-menu">
          {user ? (
            <>
              {user.role === "admin" && (
                <>
                  <button
                    onClick={() => navigate("/admin")}
                    className="nav-link"
                  >
                    Dashboard
                  </button>
                </>
              )}
              {user.role === "organizer" && (
                <>
                  <button onClick={() => navigate("/")} className="nav-link">
                    Browse Events
                  </button>
                  <button
                    onClick={() => navigate("/organizer")}
                    className="nav-link"
                  >
                    My Events
                  </button>
                  <button
                    onClick={() => navigate("/organizer/create")}
                    className="nav-link"
                  >
                    Create Event
                  </button>
                </>
              )}
              {user.role === "user" && (
                <>
                  <button onClick={() => navigate("/")} className="nav-link">
                    All Events
                  </button>
                  <button
                    onClick={() => navigate("/my-events")}
                    className="nav-link"
                  >
                    My Registrations
                  </button>
                </>
              )}
              <div className="user-info">
                <FaUser className="icon" />
                <span>{user.name}</span>
              </div>
              <button onClick={handleLogout} className="logout-btn">
                <FaSignOutAlt /> Logout
              </button>
            </>
          ) : (
            <>
              <button onClick={() => navigate("/login")} className="nav-link">
                Login
              </button>
              <button
                onClick={() => navigate("/register")}
                className="nav-link"
              >
                Register
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
