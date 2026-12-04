import React, { useCallback, useEffect, useState } from "react";
import { FiCamera, FiUpload, FiX } from "react-icons/fi";
import API from "../services/api";
import { getAssetUrl } from "../config";
import LoadingImage from "../components/LoadingImage";
import { ProfileSkeleton } from "../components/skeletons/Skeleton";
import "./Profile.css";

function Profile() {
  const [user, setUser] = useState({
    name: "",
    email: "",
    phone: "",
    profilePicture: "",
    role: "",
    _id: "",
  });
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "" });
  const [selectedPicture, setSelectedPicture] = useState(null);
  const [picturePreview, setPicturePreview] = useState("");
  const [uploadingPicture, setUploadingPicture] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    if (!selectedPicture) {
      setPicturePreview("");
      return undefined;
    }

    const previewUrl = URL.createObjectURL(selectedPicture);
    setPicturePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [selectedPicture]);

  const syncUser = useCallback((updatedUser) => {
    const storedUser = JSON.parse(localStorage.getItem("user") || "null") || {};
    localStorage.setItem("user", JSON.stringify({ ...storedUser, ...updatedUser }));
    window.dispatchEvent(new Event("turfkart:user-updated"));
  }, []);

  const fetchProfile = useCallback(async () => {
    try {
      const res = await API.get("/profile");
      const userData = res.data.user || res.data;
      setProfileError(false);
      setUser(userData);
      syncUser(userData);
      setFormData({
        name: userData.name || "",
        email: userData.email || "",
        phone: userData.phone || "",
      });
    } catch (err) {
      console.error("Failed to load profile", err);
      setProfileError(true);
      setMessage({ type: "error", text: "Failed to fetch user data." });
    } finally {
      setLoading(false);
    }
  }, [syncUser]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePictureSelect = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) {
      return;
    }

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setMessage({ type: "error", text: "Choose a JPG or PNG image." });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: "error", text: "Choose an image smaller than 5 MB." });
      return;
    }

    setMessage({ type: "", text: "" });
    setSelectedPicture(file);
  };

  const handlePictureUpload = async () => {
    if (!selectedPicture) {
      return;
    }

    setUploadingPicture(true);
    setMessage({ type: "", text: "" });

    try {
      const pictureData = new FormData();
      pictureData.append("profilePicture", selectedPicture);
      const res = await API.put("/profile", pictureData);
      const updatedUser = res.data.user || res.data;

      setUser(updatedUser);
      syncUser(updatedUser);
      setSelectedPicture(null);
      setMessage({ type: "success", text: "Profile picture updated successfully!" });
    } catch (err) {
      console.error("Failed to upload profile picture", err);
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Error uploading profile picture.",
      });
    } finally {
      setUploadingPicture(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    try {
      const res = await API.put("/profile", formData);
      const updatedUser = res.data.user || res.data;
      
      setUser(updatedUser);
      syncUser(updatedUser);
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
    return <ProfileSkeleton />;
  }

  return (
    <div className="profile-container">
      <div className="profile-card">
        {/* Header Banner */}
        <div className="profile-header">
          <div className="profile-avatar-wrap">
            {picturePreview || user.profilePicture ? (
              <LoadingImage
                className="avatar-circle profile-avatar-image"
                src={picturePreview || getAssetUrl(user.profilePicture)}
                alt={`${user?.name || "User"} profile`}
                fallback="Profile image unavailable"
              />
            ) : (
              <div className="avatar-circle">
                {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
              </div>
            )}
          </div>
          <div className="profile-picture-actions">
            <label className="profile-picture-select" htmlFor="profile-picture-input">
              <FiCamera aria-hidden="true" />
              {selectedPicture ? "Choose another" : "Change picture"}
            </label>
            <input
              id="profile-picture-input"
              className="profile-picture-input"
              type="file"
              accept="image/jpeg,image/png"
              onChange={handlePictureSelect}
            />
            {selectedPicture && (
              <>
                <button
                  type="button"
                  className="profile-picture-upload"
                  onClick={handlePictureUpload}
                  disabled={uploadingPicture}
                >
                  <FiUpload aria-hidden="true" />
                  Upload
                </button>
                <button
                  type="button"
                  className="profile-picture-cancel"
                  onClick={() => setSelectedPicture(null)}
                  disabled={uploadingPicture}
                  aria-label="Cancel profile picture selection"
                >
                  <FiX aria-hidden="true" />
                </button>
              </>
            )}
          </div>
          <h2 className="profile-name">{user?.name || "User"}</h2>
          <p className="profile-email">{user?.email || "user@example.com"}</p>
        </div>

        {/* Status Messages */}
        {message.text && (
          <div className={`profile-alert ${message.type}`}>
            {message.text}
            {profileError && (
              <button type="button" onClick={fetchProfile}>Retry</button>
            )}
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