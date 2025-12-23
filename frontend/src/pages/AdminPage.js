import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api";
import AdminDashboard from "./AdminDashboard";

export default function AdminPage() {
  const { user, loading } = useAuth();
  const [seeded, setSeeded] = useState(false);
  const [seedError, setSeedError] = useState(null);

  useEffect(() => {
    const attemptAutoSeed = async () => {
      // Only attempt seed if: no user, not loading, dev mode enabled, and not already attempted
      if (
        !user &&
        !loading &&
        process.env.REACT_APP_DEV_AUTO_ADMIN === "true" &&
        !seeded
      ) {
        try {
          const email = process.env.REACT_APP_DEV_ADMIN_EMAIL;
          const password = process.env.REACT_APP_DEV_ADMIN_PASSWORD;

          console.log("Attempting to seed admin:", email);
          const resp = await api.post("/admin/seed", { email, password });

          console.log("Seed response:", resp?.data);

          // Save token if returned
          if (resp?.data?.token) {
            localStorage.setItem("token", resp.data.token);
            console.log("Token saved to localStorage");
            // Reload to let AuthProvider fetch the user with the token
            setTimeout(() => window.location.reload(), 500);
          } else {
            console.log("No token in response, redirecting to login");
            setSeedError(
              "Seed succeeded but no token returned. Please login with the credentials."
            );
            setSeeded(true);
          }
        } catch (err) {
          console.error("Seed error:", err?.response?.data || err?.message);
          setSeedError(
            err?.response?.data?.error ||
              err?.response?.data?.message ||
              "Failed to seed admin. Please try logging in manually."
          );
          setSeeded(true);
        }
      }
    };

    attemptAutoSeed();
  }, [user, loading, seeded]);

  // If loading auth state, show loading
  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  // If user exists and is admin, show dashboard
  if (user && user.role === "admin") {
    return <AdminDashboard />;
  }

  // If user exists but not admin, redirect to home
  if (user && user.role !== "admin") {
    return <Navigate to="/" />;
  }

  // If no user and seeding or error, show message
  if (!user && (seedError || seeded)) {
    return (
      <div className="loading" style={{ padding: "20px", textAlign: "center" }}>
        <h2>Admin Access</h2>
        {seedError && <p style={{ color: "red" }}>{seedError}</p>}
        <p>
          Please login with:{" "}
          <strong>{process.env.REACT_APP_DEV_ADMIN_EMAIL}</strong>
        </p>
        <a href="/login" style={{ marginTop: "10px", display: "block" }}>
          Go to Login
        </a>
      </div>
    );
  }

  // If no user and still attempting seed, show loading
  return <div className="loading">Initializing admin access...</div>;
}
