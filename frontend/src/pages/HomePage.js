import React, { useState, useEffect } from "react";
import api from "../api";
import "../styles/HomePage.css";
import EventCard from "../components/EventCard";

export default function HomePage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await api.get("/events");
      setEvents(response.data);
    } catch (err) {
      console.error("Error fetching events:", err);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    "all",
    "concert",
    "workshop",
    "seminar",
    "conference",
    "meetup",
  ];

  const filteredEvents =
    filter === "all" ? events : events.filter((e) => e.category === filter);

  if (loading) {
    return <div className="loading">Loading events...</div>;
  }

  return (
    <div className="home-page">
      <div className="hero-section">
        <h1>Discover Amazing Events</h1>
        <p>Find and register for events happening near you</p>
      </div>

      <div className="filter-section">
        {categories.map((cat) => (
          <button
            key={cat}
            className={`filter-btn ${filter === cat ? "active" : ""}`}
            onClick={() => setFilter(cat)}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      <div className="events-grid">
        {filteredEvents.length > 0 ? (
          filteredEvents.map((event) => (
            <EventCard
              key={event._id}
              event={event}
              showRegister={true}
              onRegister={fetchEvents}
            />
          ))
        ) : (
          <p className="no-events">No events found</p>
        )}
      </div>
    </div>
  );
}
