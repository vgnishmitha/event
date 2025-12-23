import React, { useState } from "react";
import api from "../api";
import "../styles/EventCard.css";
import { FaMapMarkerAlt, FaCalendar, FaUsers } from "react-icons/fa";

export default function EventCard({
  event,
  onEventClick,
  showRegister,
  onRegister,
}) {
  const [isRegistering, setIsRegistering] = useState(false);

  const handleRegister = async (e) => {
    e.stopPropagation();
    setIsRegistering(true);
    try {
      await api.post(`/events/${event._id}/register`);
      onRegister && onRegister();
    } catch (err) {
      alert(err.response?.data?.error || "Registration failed");
    } finally {
      setIsRegistering(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="event-card" onClick={onEventClick}>
      <div className="event-image">
        <img
          src={event.image || "https://via.placeholder.com/300x200"}
          alt={event.title}
        />
        <span className={`status ${event.status}`}>{event.status}</span>
      </div>
      <div className="event-content">
        <h3>{event.title}</h3>
        <p className="category">{event.category}</p>
        <div className="event-details">
          <div className="detail">
            <FaCalendar /> {formatDate(event.startDate)}
          </div>
          <div className="detail">
            <FaMapMarkerAlt /> {event.location}
          </div>
          <div className="detail">
            <FaUsers /> {event.attendeeCount}/{event.capacity}
          </div>
        </div>
        {event.price > 0 && <div className="price">₹{event.price}</div>}
        {showRegister && (
          <button
            onClick={handleRegister}
            disabled={isRegistering}
            className="register-btn"
          >
            {isRegistering ? "Registering..." : "Register"}
          </button>
        )}
      </div>
    </div>
  );
}
