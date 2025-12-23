import React, { useState, useEffect } from "react";
import api from "../api";
import "../styles/UserDashboard.css";
import EventCard from "../components/EventCard";

export default function MyEvents() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    try {
      const response = await api.get("/registrations/my-registrations");
      setRegistrations(response.data);
    } catch (err) {
      console.error("Error fetching registrations:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (eventId) => {
    if (!window.confirm("Are you sure you want to cancel this registration?"))
      return;

    try {
      await api.delete(`/events/${eventId}/cancel-registration`);
      fetchRegistrations();
    } catch (err) {
      alert(err.response?.data?.error || "Cancellation failed");
    }
  };

  if (loading) {
    return <div className="loading">Loading your registrations...</div>;
  }

  return (
    <div className="my-events-page">
      <h1>My Event Registrations</h1>
      {registrations.length > 0 ? (
        <div className="registrations-list">
          {registrations.map((reg) => (
            <div key={reg._id} className="registration-item">
              <EventCard event={reg.event} />
              <div className="registration-actions">
                <span className={`status ${reg.status}`}>{reg.status}</span>
                {reg.status === "registered" && (
                  <button
                    onClick={() => handleCancel(reg.event._id)}
                    className="cancel-btn"
                  >
                    Cancel Registration
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="no-events">You haven't registered for any events yet.</p>
      )}
    </div>
  );
}
