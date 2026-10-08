import React, { useEffect, useState } from "react";
import API from "../services/api";
import "./Profile.css";

function Profile() {
  const [user, setUser] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    _id: "",
  });
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "" });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await API.get("/profile");
      const userData = res.data.user || res.data;
      setUser(userData);
      setFormData({
        name: userData.name || "",
        email: userData.email || "",
        phone: userData.phone || "",
      });
    } catch (err) {
      console.error("Failed to load profile", err);
      setMessage({ type: "error", text: "Failed to fetch user data." });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    try {
      const res = await API.put("/profile", formData);
      const updatedUser = res.data.user || res.data;
      
      setUser(updatedUser);
      setIsEditing(false);
      setMessage({ type: "success", text: "Profile updated successfully!" });
    } catch (err) {
      console.error("Failed to update profile", err);
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Error updating profile.",
      });
    }
  };

  if (loading) {
    return (
      <div className="profile-container">
        <div className="profile-loading">Loading Profile...</div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-card">
        {/* Header Banner */}
        <div className="profile-header">
          <div className="avatar-circle">
            {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
          </div>
          <h2 className="profile-name">{user?.name || "User"}</h2>
          <p className="profile-email">{user?.email || "user@example.com"}</p>
        </div>

        {/* Status Messages */}
        {message.text && (
          <div className={`profile-alert ${message.type}`}>
            {message.text}
          </div>
        )}

        {/* Dynamic Display / Edit Form */}
        {!isEditing ? (
          <>
            <div className="profile-body">
              <div className="info-row">
                <span className="info-label">FULL NAME</span>
                <span className="info-value">{user?.name || "N/A"}</span>
              </div>

              <div className="info-row">
                <span className="info-label">EMAIL ADDRESS</span>
                <span className="info-value">{user?.email || "N/A"}</span>
              </div>

              <div className="info-row">
                <span className="info-label">PHONE NUMBER</span>
                <span className="info-value">{user?.phone || "Not provided"}</span>
              </div>

              <div className="info-row">
                <span className="info-label">ROLE</span>
                <span className="role-badge">
                  {(user?.role || "USER").toUpperCase()}
                </span>
              </div>

              <div className="info-row">
                <span className="info-label">USER ID</span>
                <span className="info-value id-code">{user?._id || "N/A"}</span>
              </div>
            </div>

            <div className="profile-footer">
              <button className="edit-btn" onClick={() => setIsEditing(true)}>
                ✏️ Edit Profile
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleUpdate} className="profile-form">
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <div className="button-group">
              <button type="submit" className="save-btn">
                Save Changes
              </button>
              <button
                type="button"
                className="cancel-btn"
                onClick={() => {
                  setIsEditing(false);
                  setFormData({
                    name: user.name || "",
                    email: user.email || "",
                    phone: user.phone || "",
                  });
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default Profile;