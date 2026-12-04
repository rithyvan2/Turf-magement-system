import { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import { getAssetUrl } from "../config";
import LoadingImage from "../components/LoadingImage";
import { FormSkeleton } from "../components/skeletons/Skeleton";

function EditTurf() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [preview, setPreview] = useState("");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    location: "",
    sport: "",
    price: "",
    description: "",
  });

  const fetchTurf = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await API.get(`/turfs/${id}`);

      setFormData({
        name: res.data.turf.name,
        location: res.data.turf.location,
        sport: res.data.turf.sport,
        price: res.data.turf.price,
        description: res.data.turf.description,
      });

      setPreview(getAssetUrl(res.data.turf.image));
    } catch (err) {
      console.error("Unable to load turf:", err);
      setError(err.response?.data?.message || "Unable to load turf.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTurf();
  }, [fetchTurf]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const imageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const updateTurf = async (e) => {
    e.preventDefault();

    try {
      const data = new FormData();

      data.append("name", formData.name);
      data.append("location", formData.location);
      data.append("sport", formData.sport);
      data.append("price", formData.price);
      data.append("description", formData.description);

      if (image) {
        data.append("image", image);
      }

      await API.put(`/turfs/${id}`, data);

      alert("Turf Updated Successfully");

      navigate("/admin/turfs");

    } catch (err) {
      console.log(err);
      alert("Update Failed");
    }
  };

  if (loading) {
    return <FormSkeleton fields={5} />;
  }

  if (error) {
    return (
      <div className="state-card error-state" role="alert">
        <h2>Unable to load turf</h2>
        <p>{error}</p>
        <button type="button" onClick={fetchTurf}>Retry</button>
      </div>
    );
  }

  return (
    <div
      style={{
        background: "#F4F7FC",
        minHeight: "100vh",
        padding: "50px",
      }}
    >
      <div
        style={{
          maxWidth: "750px",
          margin: "auto",
          background: "#EEF6FF",
          padding: "35px",
          borderRadius: "20px",
          boxShadow: "0 10px 25px rgba(0,0,0,.15)",
        }}
      >
        <h1
          style={{
            textAlign: "center",
            marginBottom: "30px",
            color: "#1F2937",
          }}
        >
          ✏ Edit Turf
        </h1>

        <form onSubmit={updateTurf}>

          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Turf Name"
            style={inputStyle}
          />

          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="Location"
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
            value={formData.price}
            onChange={handleChange}
            placeholder="Price"
            style={inputStyle}
          />

          <textarea
            rows="5"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Description"
            style={inputStyle}
          />

          <input
            type="file"
            onChange={imageChange}
            style={{ marginTop: "15px" }}
          />

          {preview && (
            <LoadingImage
              src={preview}
              alt="Preview"
              containerStyle={{ width: "100%", height: "250px", marginTop: "20px" }}
              style={{
                objectFit: "cover",
                borderRadius: "12px",
              }}
              fallback="Preview unavailable"
            />
          )}

          <button
            type="submit"
            style={{
              width: "100%",
              marginTop: "30px",
              padding: "15px",
              background: "#3B82F6",
              color: "#fff",
              border: "none",
              borderRadius: "10px",
              cursor: "pointer",
              fontSize: "17px",
            }}
          >
            💾 Save Changes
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
  boxSizing: "border-box",
};

export default EditTurf;    