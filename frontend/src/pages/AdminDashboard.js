import React, { useState, useEffect } from "react";
import api from "../api";
import "../styles/AdminDashboard.css";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [activeTab, setActiveTab] = useState("stats");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === "stats") {
        const response = await api.get("/admin/dashboard/stats");
        setStats(response.data);
      } else if (activeTab === "users") {
        const response = await api.get("/admin/users");
        setUsers(response.data);
      } else if (activeTab === "events") {
        const response = await api.get("/admin/events");
        setEvents(response.data);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveEvent = async (eventId) => {
    try {
      await api.put(`/admin/events/${eventId}/approve`);
      fetchData();
    } catch (err) {
      alert("Failed to approve event");
    }
  };

  const handleRejectEvent = async (eventId) => {
    try {
      await api.put(`/admin/events/${eventId}/reject`);
      fetchData();
    } catch (err) {
      alert("Failed to reject event");
    }
  };

  const handleBlockUser = async (userId) => {
    try {
      await api.put(`/admin/users/${userId}/block`);
      fetchData();
    } catch (err) {
      alert("Failed to block user");
    }
  };

  const handleUnblockUser = async (userId) => {
    try {
      await api.put(`/admin/users/${userId}/unblock`);
      fetchData();
    } catch (err) {
      alert("Failed to unblock user");
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="admin-dashboard">
      <h1>Admin Dashboard</h1>

      <div className="tabs">
        <button
          className={`tab ${activeTab === "stats" ? "active" : ""}`}
          onClick={() => setActiveTab("stats")}
        >
          Dashboard
        </button>
        <button
          className={`tab ${activeTab === "users" ? "active" : ""}`}
          onClick={() => setActiveTab("users")}
        >
          Users
        </button>
        <button
          className={`tab ${activeTab === "events" ? "active" : ""}`}
          onClick={() => setActiveTab("events")}
        >
          Events
        </button>
      </div>

      <div className="tab-content">
        {activeTab === "stats" && stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Total Users</h3>
              <p className="stat-number">{stats.totalUsers}</p>
            </div>
            <div className="stat-card">
              <h3>Total Events</h3>
              <p className="stat-number">{stats.totalEvents}</p>
            </div>
            <div className="stat-card">
              <h3>Upcoming Events</h3>
              <p className="stat-number">{stats.upcomingEvents}</p>
            </div>
            <div className="stat-card">
              <h3>Total Registrations</h3>
              <p className="stat-number">{stats.totalRegistrations}</p>
            </div>
          </div>
        )}

        {activeTab === "users" && (
          <div className="users-table">
            <h2>All Users</h2>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                    <td>
                      <span
                        className={`status ${
                          user.isBlocked ? "blocked" : "active"
                        }`}
                      >
                        {user.isBlocked ? "Blocked" : "Active"}
                      </span>
                    </td>
                    <td>
                      {user.isBlocked ? (
                        <button
                          onClick={() => handleUnblockUser(user._id)}
                          className="unblock-btn"
                        >
                          Unblock
                        </button>
                      ) : (
                        <button
                          onClick={() => handleBlockUser(user._id)}
                          className="block-btn"
                        >
                          Block
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "events" && (
          <div className="events-table">
            <h2>All Events</h2>
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Organizer</th>
                  <th>Status</th>
                  <th>Start Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event._id}>
                    <td>{event.title}</td>
                    <td>{event.organizer.name}</td>
                    <td>{event.status}</td>
                    <td>{new Date(event.startDate).toLocaleDateString()}</td>
                    <td>
                      {event.status === "pending" && (
                        <>
                          <button
                            onClick={() => handleApproveEvent(event._id)}
                            className="approve-btn"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleRejectEvent(event._id)}
                            className="reject-btn"
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
