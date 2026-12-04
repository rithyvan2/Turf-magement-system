import { useState } from "react";
import API from "../services/api";
import LoadingImage from "../components/LoadingImage";
import "./AddTurf.css";

function AddTurf() {
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    sport: "Football",
    price: "",
    description: "",

    ownerName: "",
    ownerPhone: "",
    ownerEmail: "",

    googleMapLink: "",

    openingTime: "06:00",
    closingTime: "23:00",

    parking: false,
    washroom: false,
    drinkingWater: false,
    floodLights: false,
    changingRoom: false,
    cafeteria: false,
    wifi: false,
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImage = (e) => {
    const file = e.target.files[0];

    setImage(file);

    if (file) {
      setPreview(URL.createObjectURL(file));
    }
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    try {
      const data = new FormData();

      data.append("name", formData.name);
      data.append("location", formData.location);
      data.append("sport", formData.sport);
      data.append("price", formData.price);
      data.append("description", formData.description);

      data.append("ownerName", formData.ownerName);
      data.append("ownerPhone", formData.ownerPhone);
      data.append("ownerEmail", formData.ownerEmail);

      data.append("googleMapLink", formData.googleMapLink);

      data.append("openingTime", formData.openingTime);
      data.append("closingTime", formData.closingTime);

      data.append("parking", formData.parking);
      data.append("washroom", formData.washroom);
      data.append("drinkingWater", formData.drinkingWater);
      data.append("floodLights", formData.floodLights);
      data.append("changingRoom", formData.changingRoom);
      data.append("cafeteria", formData.cafeteria);
      data.append("wifi", formData.wifi);

      if (image) {
        data.append("image", image);
      }

      await API.post("/turfs", data);

      alert("✅ Turf Added Successfully");

      setFormData({
        name: "",
        location: "",
        sport: "Football",
        price: "",
        description: "",

        ownerName: "",
        ownerPhone: "",
        ownerEmail: "",

        googleMapLink: "",

        openingTime: "06:00",
        closingTime: "23:00",

        parking: false,
        washroom: false,
        drinkingWater: false,
        floodLights: false,
        changingRoom: false,
        cafeteria: false,
        wifi: false,
      });

      setImage(null);
      setPreview(null);

    } catch (err) {
      console.log("Full Error:", err);
      console.log("Response:", err.response?.data);

      alert(err.response?.data?.message || "Unable to Add Turf");
    }
  };

  return (
    <div
      className="admin-add-turf-page"
      style={{
        background: "#F4F7FC",
        minHeight: "100vh",
        padding: "50px",
      }}
    >
      <div
        className="admin-add-turf-card"
        style={{
          maxWidth: "700px",
          margin: "auto",
          background: "#EEF6FF",
          padding: "35px",
          borderRadius: "20px",
          boxShadow: "0 10px 25px rgba(0,0,0,.12)",
        }}
      >
        <div className="add-turf-hero">
          <div>
            <span className="add-turf-eyebrow">VENUE MANAGEMENT / NEW LISTING</span>
            <h1
          style={{
            textAlign: "center",
            color: "#1F2937",
            marginBottom: "30px",
          }}
            >
              Add a new turf
            </h1>
            <p>Bring a new playing experience to your community.</p>
          </div>
          <div className="add-turf-hero-mark">+</div>
        </div>

        <form className="add-turf-form" onSubmit={submitHandler}>

          <input
            type="text"
            name="name"
            placeholder="Turf Name"
            value={formData.name}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <input
            type="text"
            name="location"
            placeholder="Location"
            value={formData.location}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <select
            name="sport"
            value={formData.sport}
            onChange={handleChange}
            style={inputStyle}
          >
            <option>Football</option>
            <option>Cricket</option>
            <option>Badminton</option>
            <option>Volleyball</option>
          </select>

          <input
            type="number"
            name="price"
            placeholder="Price Per Hour"
            value={formData.price}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <textarea
            rows="5"
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleChange}
            style={inputStyle}
          />

          <h2 className="add-turf-section-title" style={{ marginTop: "30px" }}>Owner details</h2>

          <input
            type="text"
            name="ownerName"
            placeholder="Owner Name"
            value={formData.ownerName}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <input
            type="text"
            name="ownerPhone"
            placeholder="Owner Phone"
            value={formData.ownerPhone}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <input
            type="email"
            name="ownerEmail"
            placeholder="Owner Email"
            value={formData.ownerEmail}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <h2 className="add-turf-section-title" style={{ marginTop: "30px" }}>Turf timings</h2>

          <label className="add-turf-field-label" style={{ display: "block", marginTop: "10px" }}>Opening time</label>
          <input
            type="time"
            name="openingTime"
            value={formData.openingTime}
            onChange={handleChange}
            style={inputStyle}
          />

          <label className="add-turf-field-label" style={{ display: "block", marginTop: "10px" }}>Closing time</label>
          <input
            type="time"
            name="closingTime"
            value={formData.closingTime}
            onChange={handleChange}
            style={inputStyle}
          />

          <h2 className="add-turf-section-title" style={{ marginTop: "30px" }}>Location link</h2>

          <input
            type="text"
            name="googleMapLink"
            placeholder="Paste Google Map Link"
            value={formData.googleMapLink}
            onChange={handleChange}
            style={inputStyle}
          />

          <h2 className="add-turf-section-title" style={{ marginTop: "30px" }}>Facilities</h2>

          <div
            className="admin-add-turf-facilities"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: "10px",
              marginTop: "20px",
            }}
          >
            <label style={facilityStyle}>
              <input
                type="checkbox"
                name="parking"
                checked={formData.parking}
                onChange={handleChange}
              />
              Parking
            </label>

            <label style={facilityStyle}>
              <input
                type="checkbox"
                name="washroom"
                checked={formData.washroom}
                onChange={handleChange}
              />
              Washroom
            </label>

            <label style={facilityStyle}>
              <input
                type="checkbox"
                name="drinkingWater"
                checked={formData.drinkingWater}
                onChange={handleChange}
              />
              Drinking Water
            </label>

            <label style={facilityStyle}>
              <input
                type="checkbox"
                name="floodLights"
                checked={formData.floodLights}
                onChange={handleChange}
              />
              Flood Lights
            </label>

            <label style={facilityStyle}>
              <input
                type="checkbox"
                name="changingRoom"
                checked={formData.changingRoom}
                onChange={handleChange}
              />
              Changing Room
            </label>

            <label style={facilityStyle}>
              <input
                type="checkbox"
                name="cafeteria"
                checked={formData.cafeteria}
                onChange={handleChange}
              />
              Cafeteria
            </label>

            <label style={facilityStyle}>
              <input
                type="checkbox"
                name="wifi"
                checked={formData.wifi}
                onChange={handleChange}
              />
              Free WiFi
            </label>
          </div>

          <div className="add-turf-upload">
            <div>
              <strong>Venue photography</strong>
              <span>Add a clear cover image for your listing</span>
            </div>
            <input
            type="file"
            accept="image/*"
            onChange={handleImage}
            style={{ marginTop: "15px" }}
            />
          </div>

          {preview && (
            <LoadingImage
              src={preview}
              alt="Preview"
              className="add-turf-preview"
              containerStyle={{ width: "100%", height: "250px", marginTop: "20px" }}
              style={{
                objectFit: "cover",
                borderRadius: "10px",
              }}
              fallback="Preview unavailable"
            />
          )}

          <button
            className="add-turf-submit"
            type="submit"
            style={{
              marginTop: "30px",
              width: "100%",
              padding: "15px",
              background: "#3B82F6",
              color: "#fff",
              border: "none",
              borderRadius: "10px",
              fontSize: "18px",
              cursor: "pointer",
            }}
          >
            ➕ Add Turf
          </button>

        </form>
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "14px",
  marginTop: "18px",
  borderRadius: "10px",
  border: "1px solid #CBD5E1",
  fontSize: "16px",
  outline: "none",
  boxSizing: "border-box",
};

const facilityStyle = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  padding: "10px",
  background: "#fff",
  borderRadius: "10px",
  border: "1px solid #CBD5E1",
};

export default AddTurf;