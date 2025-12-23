import React, { useState, useEffect } from "react";
import api from "../api";
import "../styles/OrganizerDashboard.css";
import EventCard from "../components/EventCard";

export default function OrganizerDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await api.get("/events/organizer/events");
      setEvents(response.data);
    } catch (err) {
      console.error("Error fetching events:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (eventId) => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;

    try {
      await api.delete(`/events/${eventId}`);
      fetchEvents();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to delete event");
    }
  };

  if (loading) {
    return <div className="loading">Loading your events...</div>;
  }

  return (
    <div className="organizer-dashboard">
      <h1>My Events</h1>
      {events.length > 0 ? (
        <div className="events-grid">
          {events.map((event) => (
            <div key={event._id} className="event-wrapper">
              <EventCard event={event} />
              <div className="event-actions">
                <button className="edit-btn">Edit</button>
                <button
                  onClick={() => handleDelete(event._id)}
                  className="delete-btn"
                >
                  Delete
                </button>
                <div className="attendee-count">
                  Attendees: {event.attendeeCount}/{event.capacity}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="no-events">You haven't created any events yet.</p>
      )}
    </div>
  );
}
