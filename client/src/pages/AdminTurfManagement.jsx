import React, { useEffect, useState } from "react";
import "./AdminTurfManagement.css";

const API_URL = "http://localhost:5000/api";
const SERVER_URL = "http://localhost:5000";

const AdminTurfManagement = () => {
  const [turfs, setTurfs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingTurf, setEditingTurf] = useState(null);

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  // =====================================================
  // FORM DATA
  // =====================================================

  const initialFormData = {
    name: "",
    location: "",
    sport: "Football",
    price: "",
    description: "",

    ownerName: "",
    ownerPhone: "",
    ownerEmail: "",

    googleMapLink: "",

    openingTime: "06:00 AM",
    closingTime: "11:00 PM",

    parking: false,
    washroom: false,
    drinkingWater: false,
    floodLights: false,
    changingRoom: false,
    cafeteria: false,
    wifi: false,

    isAvailable: true,
  };

  const [formData, setFormData] = useState(initialFormData);

  // =====================================================
  // GET TOKEN
  // =====================================================

  const getToken = () => {
    return (
      localStorage.getItem("token") ||
      localStorage.getItem("authToken")
    );
  };

  // =====================================================
  // IMAGE URL HELPER
  // =====================================================

  const getImageUrl = (image) => {
    if (!image) return "";

    // Cloud/full URL
    if (image.startsWith("http://") || image.startsWith("https://")) {
      return image;
    }

    // If backend stores /uploads/filename
    if (image.startsWith("/")) {
      return `${SERVER_URL}${image}`;
    }

    // If backend stores only filename
    return `${SERVER_URL}/uploads/${image}`;
  };

  // =====================================================
  // FETCH TURFS
  // =====================================================

  const fetchTurfs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/turfs`);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to fetch turfs"
        );
      }

      setTurfs(data.turfs || []);
    } catch (err) {
      console.error("Fetch Turfs Error:", err);

      setError(
        err.message || "Unable to load turfs"
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    fetchTurfs();
  }, []);

  // =====================================================
  // HANDLE INPUT CHANGE
  // =====================================================

  const handleChange = (e) => {
    const {
      name,
      value,
      type,
      checked,
    } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));
  };

  // =====================================================
  // IMAGE CHANGE
  // =====================================================

  const handleImageChange = (e) => {
    const selectedImage = e.target.files?.[0];

    if (!selectedImage) {
      setImage(null);
      return;
    }

    setImage(selectedImage);

    // Create preview
    const previewUrl =
      URL.createObjectURL(selectedImage);

    setImagePreview(previewUrl);
  };

  // =====================================================
  // RESET FORM
  // =====================================================

  const resetForm = () => {
    setFormData({
      ...initialFormData,
    });

    setImage(null);
    setImagePreview("");
    setEditingTurf(null);
  };

  // =====================================================
  // ADD TURF
  // =====================================================

  const handleAddTurf = () => {
    resetForm();
    setShowForm(true);
    setError("");
  };

  // =====================================================
  // EDIT TURF
  // =====================================================

  const handleEdit = (turf) => {
    setEditingTurf(turf);

    setFormData({
      name: turf.name || "",

      location:
        turf.location || "",

      sport:
        turf.sport || "Football",

      price:
        turf.price ?? "",

      description:
        turf.description || "",

      ownerName:
        turf.ownerName || "",

      ownerPhone:
        turf.ownerPhone || "",

      ownerEmail:
        turf.ownerEmail || "",

      googleMapLink:
        turf.googleMapLink || "",

      openingTime:
        turf.openingTime || "06:00 AM",

      closingTime:
        turf.closingTime || "11:00 PM",

      parking:
        Boolean(turf.parking),

      washroom:
        Boolean(turf.washroom),

      drinkingWater:
        Boolean(turf.drinkingWater),

      floodLights:
        Boolean(turf.floodLights),

      changingRoom:
        Boolean(turf.changingRoom),

      cafeteria:
        Boolean(turf.cafeteria),

      wifi:
        Boolean(turf.wifi),

      isAvailable:
        turf.isAvailable !== undefined
          ? Boolean(turf.isAvailable)
          : true,
    });

    setImage(null);

    // Existing image preview
    if (turf.image) {
      setImagePreview(
        getImageUrl(turf.image)
      );
    } else {
      setImagePreview("");
    }

    setShowForm(true);
    setError("");
  };

  // =====================================================
  // SUBMIT FORM
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    const token = getToken();

    if (!token) {
      setError(
        "Admin login token not found. Please login again."
      );
      return;
    }

    // Basic validation
    if (!formData.name.trim()) {
      setError("Please enter turf name.");
      return;
    }

    if (!formData.location.trim()) {
      setError("Please enter turf location.");
      return;
    }

    if (!formData.price || Number(formData.price) < 0) {
      setError("Please enter a valid turf price.");
      return;
    }

    try {
      setSaving(true);

      const data = new FormData();

      // =================================================
      // BASIC DATA
      // =================================================

      data.append(
        "name",
        formData.name.trim()
      );

      data.append(
        "location",
        formData.location.trim()
      );

      data.append(
        "sport",
        formData.sport
      );

      data.append(
        "price",
        formData.price
      );

      data.append(
        "description",
        formData.description.trim()
      );

      // =================================================
      // OWNER
      // =================================================

      data.append(
        "ownerName",
        formData.ownerName.trim()
      );

      data.append(
        "ownerPhone",
        formData.ownerPhone.trim()
      );

      data.append(
        "ownerEmail",
        formData.ownerEmail.trim()
      );

      data.append(
        "googleMapLink",
        formData.googleMapLink.trim()
      );

      // =================================================
      // TIMING
      // =================================================

      data.append(
        "openingTime",
        formData.openingTime
      );

      data.append(
        "closingTime",
        formData.closingTime
      );

      // =================================================
      // FACILITIES
      // =================================================

      data.append(
        "parking",
        String(formData.parking)
      );

      data.append(
        "washroom",
        String(formData.washroom)
      );

      data.append(
        "drinkingWater",
        String(formData.drinkingWater)
      );

      data.append(
        "floodLights",
        String(formData.floodLights)
      );

      data.append(
        "changingRoom",
        String(formData.changingRoom)
      );

      data.append(
        "cafeteria",
        String(formData.cafeteria)
      );

      data.append(
        "wifi",
        String(formData.wifi)
      );

      // =================================================
      // AVAILABILITY
      // =================================================

      data.append(
        "isAvailable",
        String(formData.isAvailable)
      );

      // =================================================
      // IMAGE
      // =================================================

      if (image) {
        data.append("image", image);
      }

      // =================================================
      // URL + METHOD
      // =================================================

      const url = editingTurf
        ? `${API_URL}/turfs/${editingTurf._id}`
        : `${API_URL}/turfs`;

      const method = editingTurf
        ? "PUT"
        : "POST";

      // =================================================
      // REQUEST
      // =================================================

      const response = await fetch(url, {
        method,

        headers: {
          Authorization: `Bearer ${token}`,
        },

        body: data,
      });

      const result =
        await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            `Failed to ${
              editingTurf
                ? "update"
                : "create"
            } turf`
        );
      }

      // =================================================
      // SUCCESS
      // =================================================

      alert(
        editingTurf
          ? "✅ Turf updated successfully!"
          : "✅ Turf added successfully!"
      );

      setShowForm(false);

      resetForm();

      await fetchTurfs();

    } catch (err) {
      console.error(
        "Save Turf Error:",
        err
      );

      setError(
        err.message ||
          "Unable to save turf"
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // DELETE TURF
  // =====================================================

  const handleDelete = async (id) => {
    if (!id) return;

    const confirmDelete =
      window.confirm(
        "Are you sure you want to delete this turf?"
      );

    if (!confirmDelete) return;

    const token = getToken();

    if (!token) {
      setError(
        "Admin login token not found. Please login again."
      );
      return;
    }

    try {
      setDeletingId(id);
      setError("");

      const response = await fetch(
        `${API_URL}/turfs/${id}`,
        {
          method: "DELETE",

          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      const result =
        await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            "Failed to delete turf"
        );
      }

      alert(
        "🗑️ Turf deleted successfully!"
      );

      // Remove immediately from UI
      setTurfs((prev) =>
        prev.filter(
          (turf) => turf._id !== id
        )
      );

    } catch (err) {
      console.error(
        "Delete Turf Error:",
        err
      );

      setError(
        err.message ||
          "Unable to delete turf"
      );
    } finally {
      setDeletingId(null);
    }
  };

  // =====================================================
  // CLOSE FORM
  // =====================================================

  const closeForm = () => {
    setShowForm(false);
    resetForm();
    setError("");
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="admin-turf-loading">
        <div className="turf-spinner"></div>

        <p>
          Loading turfs...
        </p>
      </div>
    );
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="admin-turf-page">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="admin-turf-header">

        <div className="admin-turf-title">

          <span>🏟️</span>

          <div>
            <h1>
              Turf Management
            </h1>

            <p>
              Add, update and manage
              your sports turfs
            </p>
          </div>

        </div>

        <button
          className="add-turf-btn"
          onClick={handleAddTurf}
        >
          <span>＋</span>
          Add New Turf
        </button>

      </div>

      {/* =================================================
          ERROR
      ================================================= */}

      {error && (
        <div className="admin-turf-error">

          <span>⚠️</span>

          <div>
            <strong>
              Error
            </strong>

            <p>
              {error}
            </p>
          </div>

          <button
            onClick={() =>
              setError("")
            }
          >
            ✕
          </button>

        </div>
      )}

      {/* =================================================
          STATISTICS
      ================================================= */}

      <div className="turf-stats">

        {/* TOTAL */}

        <div className="stat-card">

          <div className="stat-icon blue">
            🏟️
          </div>

          <div>
            <span>
              Total Turfs
            </span>

            <strong>
              {turfs.length}
            </strong>
          </div>

        </div>

        {/* AVAILABLE */}

        <div className="stat-card">

          <div className="stat-icon green">
            ✅
          </div>

          <div>
            <span>
              Available
            </span>

            <strong>
              {
                turfs.filter(
                  (turf) =>
                    turf.isAvailable
                ).length
              }
            </strong>
          </div>

        </div>

        {/* UNAVAILABLE */}

        <div className="stat-card">

          <div className="stat-icon orange">
            ⏸️
          </div>

          <div>
            <span>
              Unavailable
            </span>

            <strong>
              {
                turfs.filter(
                  (turf) =>
                    !turf.isAvailable
                ).length
              }
            </strong>
          </div>

        </div>

        {/* SPORTS */}

        <div className="stat-card">

          <div className="stat-icon purple">
            ⚽
          </div>

          <div>
            <span>
              Sports
            </span>

            <strong>
              {
                new Set(
                  turfs.map(
                    (turf) =>
                      turf.sport
                  )
                ).size
              }
            </strong>
          </div>

        </div>

      </div>

      {/* =================================================
          TURF LIST
      ================================================= */}

      {turfs.length === 0 ? (

        <div className="empty-turf">

          <div className="empty-turf-icon">
            🏟️
          </div>

          <h2>
            No Turfs Found
          </h2>

          <p>
            You haven't added
            any turf yet.
          </p>

          <button
            className="add-turf-btn"
            onClick={handleAddTurf}
          >
            ＋ Add Your First Turf
          </button>

        </div>

      ) : (

        <div className="turf-grid">

          {turfs.map((turf) => (

            <div
              className="admin-turf-card"
              key={turf._id}
            >

              {/* =================================================
                  IMAGE
              ================================================= */}

              <div className="admin-turf-image">

                {turf.image ? (

                  <img
                    src={getImageUrl(
                      turf.image
                    )}
                    alt={
                      turf.name
                    }
                    onError={(e) => {
                      e.currentTarget.style.display =
                        "none";
                    }}
                  />

                ) : (

                  <div className="no-turf-image">
                    🏟️
                  </div>

                )}

                <span
                  className={`availability-badge ${
                    turf.isAvailable
                      ? "available"
                      : "unavailable"
                  }`}
                >
                  {turf.isAvailable
                    ? "Available"
                    : "Unavailable"}
                </span>

              </div>

              {/* =================================================
                  CONTENT
              ================================================= */}

              <div className="admin-turf-content">

                <div className="turf-card-heading">

                  <div>

                    <h2>
                      {turf.name}
                    </h2>

                    <span className="sport-badge">
                      {turf.sport}
                    </span>

                  </div>

                  <div className="rating">
                    ⭐{" "}
                    {turf.rating
                      ? Number(
                          turf.rating
                        ).toFixed(1)
                      : "0.0"}
                  </div>

                </div>

                {/* LOCATION */}

                <div className="turf-location">
                  📍 {turf.location}
                </div>

                {/* PRICE */}

                <div className="turf-price">

                  ₹
                  {Number(
                    turf.price || 0
                  ).toLocaleString(
                    "en-IN"
                  )}

                  <span>
                    / hour
                  </span>

                </div>

                {/* OWNER */}

                <div className="turf-owner">

                  <strong>
                    Owner
                  </strong>

                  <p>
                    {turf.ownerName ||
                      "Not available"}
                  </p>

                  <small>
                    📞{" "}
                    {turf.ownerPhone ||
                      "N/A"}
                  </small>

                  {turf.ownerEmail && (
                    <small>
                      ✉️{" "}
                      {
                        turf.ownerEmail
                      }
                    </small>
                  )}

                </div>

                {/* =================================================
                    ACTIONS
                ================================================= */}

                <div className="turf-actions">

                  <button
                    className="edit-btn"
                    onClick={() =>
                      handleEdit(turf)
                    }
                    disabled={
                      deletingId ===
                      turf._id
                    }
                  >
                    ✏️ Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() =>
                      handleDelete(
                        turf._id
                      )
                    }
                    disabled={
                      deletingId ===
                      turf._id
                    }
                  >
                    {deletingId ===
                    turf._id
                      ? "Deleting..."
                      : "🗑️ Delete"}
                  </button>

                </div>

              </div>

            </div>

          ))}

        </div>

      )}

      {/* =================================================
          ADD / EDIT MODAL
      ================================================= */}

      {showForm && (

        <div
          className="turf-modal-overlay"
          onMouseDown={(e) => {

            if (
              e.target ===
              e.currentTarget
            ) {
              closeForm();
            }

          }}
        >

          <div className="turf-modal">

            {/* =================================================
                MODAL HEADER
            ================================================= */}

            <div className="turf-modal-header">

              <div>

                <h2>
                  {editingTurf
                    ? "Edit Turf"
                    : "Add New Turf"}
                </h2>

                <p>
                  Enter turf details
                  below
                </p>

              </div>

              <button
                className="modal-close"
                onClick={closeForm}
                disabled={saving}
              >
                ✕
              </button>

            </div>

            {/* =================================================
                FORM
            ================================================= */}

            <form
              onSubmit={
                handleSubmit
              }
              className="turf-form"
            >

              {/* =================================================
                  BASIC DETAILS
              ================================================= */}

              <div className="form-section">

                <h3>
                  🏟️ Basic Details
                </h3>

                <div className="form-grid">

                  {/* NAME */}

                  <div className="form-group">

                    <label>
                      Turf Name *
                    </label>

                    <input
                      type="text"
                      name="name"
                      value={
                        formData.name
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Example: Next Arena"
                      required
                    />

                  </div>

                  {/* SPORT */}

                  <div className="form-group">

                    <label>
                      Sport *
                    </label>

                    <select
                      name="sport"
                      value={
                        formData.sport
                      }
                      onChange={
                        handleChange
                      }
                      required
                    >

                      <option value="Football">
                        Football
                      </option>

                      <option value="Cricket">
                        Cricket
                      </option>

                      <option value="Badminton">
                        Badminton
                      </option>

                      <option value="Volleyball">
                        Volleyball
                      </option>

                    </select>

                  </div>

                  {/* LOCATION */}

                  <div className="form-group">

                    <label>
                      Location *
                    </label>

                    <input
                      type="text"
                      name="location"
                      value={
                        formData.location
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Erode"
                      required
                    />

                  </div>

                  {/* PRICE */}

                  <div className="form-group">

                    <label>
                      Price / Hour *
                    </label>

                    <input
                      type="number"
                      name="price"
                      value={
                        formData.price
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="1000"
                      min="0"
                      required
                    />

                  </div>

                  {/* DESCRIPTION */}

                  <div className="form-group full">

                    <label>
                      Description
                    </label>

                    <textarea
                      name="description"
                      value={
                        formData.description
                      }
                      onChange={
                        handleChange
                      }
                      rows="3"
                      placeholder="Describe your turf..."
                    />

                  </div>

                </div>

              </div>

              {/* =================================================
                  OWNER DETAILS
              ================================================= */}

              <div className="form-section">

                <h3>
                  👤 Owner Details
                </h3>

                <div className="form-grid">

                  <div className="form-group">

                    <label>
                      Owner Name
                    </label>

                    <input
                      type="text"
                      name="ownerName"
                      value={
                        formData.ownerName
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Owner name"
                    />

                  </div>

                  <div className="form-group">

                    <label>
                      Owner Phone
                    </label>

                    <input
                      type="tel"
                      name="ownerPhone"
                      value={
                        formData.ownerPhone
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="9876543210"
                    />

                  </div>

                  <div className="form-group">

                    <label>
                      Owner Email
                    </label>

                    <input
                      type="email"
                      name="ownerEmail"
                      value={
                        formData.ownerEmail
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="owner@gmail.com"
                    />

                  </div>

                  <div className="form-group">

                    <label>
                      Google Maps Link
                    </label>

                    <input
                      type="url"
                      name="googleMapLink"
                      value={
                        formData.googleMapLink
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="https://maps.google.com/..."
                    />

                  </div>

                </div>

              </div>

              {/* =================================================
                  OPERATING HOURS
              ================================================= */}

              <div className="form-section">

                <h3>
                  ⏰ Operating Hours
                </h3>

                <div className="form-grid">

                  <div className="form-group">

                    <label>
                      Opening Time
                    </label>

                    <input
                      type="text"
                      name="openingTime"
                      value={
                        formData.openingTime
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="06:00 AM"
                    />

                  </div>

                  <div className="form-group">

                    <label>
                      Closing Time
                    </label>

                    <input
                      type="text"
                      name="closingTime"
                      value={
                        formData.closingTime
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="11:00 PM"
                    />

                  </div>

                </div>

              </div>

              {/* =================================================
                  IMAGE
              ================================================= */}

              <div className="form-section">

                <h3>
                  📷 Turf Image
                </h3>

                <div className="image-upload">

                  <input
                    type="file"
                    accept="image/*"
                    onChange={
                      handleImageChange
                    }
                  />

                  {imagePreview && (

                    <div className="image-preview">

                      <img
                        src={
                          imagePreview
                        }
                        alt="Turf Preview"
                      />

                    </div>

                  )}

                  {image && (
                    <p>
                      Selected:{" "}
                      <strong>
                        {image.name}
                      </strong>
                    </p>
                  )}

                  {!image &&
                    editingTurf &&
                    editingTurf.image && (
                      <p>
                        Current image will
                        remain unchanged
                        if you don't
                        select a new one.
                      </p>
                    )}

                </div>

              </div>

              {/* =================================================
                  FACILITIES
              ================================================= */}

              <div className="form-section">

                <h3>
                  ✨ Facilities
                </h3>

                <div className="facility-grid">

                  {[
                    [
                      "parking",
                      "🅿️ Parking",
                    ],
                    [
                      "washroom",
                      "🚻 Washroom",
                    ],
                    [
                      "drinkingWater",
                      "💧 Drinking Water",
                    ],
                    [
                      "floodLights",
                      "💡 Flood Lights",
                    ],
                    [
                      "changingRoom",
                      "🚪 Changing Room",
                    ],
                    [
                      "cafeteria",
                      "☕ Cafeteria",
                    ],
                    [
                      "wifi",
                      "📶 Wi-Fi",
                    ],
                  ].map(
                    ([key, label]) => (

                      <label
                        className="facility-item"
                        key={key}
                      >

                        <input
                          type="checkbox"
                          name={key}
                          checked={
                            formData[key]
                          }
                          onChange={
                            handleChange
                          }
                        />

                        <span>
                          {label}
                        </span>

                      </label>

                    )
                  )}

                </div>

              </div>

              {/* =================================================
                  STATUS
              ================================================= */}

              <div className="form-section">

                <h3>
                  ⚙️ Status
                </h3>

                <label className="status-toggle">

                  <input
                    type="checkbox"
                    name="isAvailable"
                    checked={
                      formData.isAvailable
                    }
                    onChange={
                      handleChange
                    }
                  />

                  <span>
                    Turf is available
                    for booking
                  </span>

                </label>

              </div>

              {/* =================================================
                  FORM ACTIONS
              ================================================= */}

              <div className="form-actions">

                <button
                  type="button"
                  className="cancel-form-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-turf-btn"
                  disabled={saving}
                >

                  {saving
                    ? "⏳ Saving..."
                    : editingTurf
                    ? "💾 Update Turf"
                    : "➕ Add Turf"}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
};

export default AdminTurfManagement;