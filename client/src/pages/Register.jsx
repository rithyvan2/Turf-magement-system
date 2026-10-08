import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./Auth.css";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "user",
  });

  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Handle Input Change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Handle Register
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!/^[A-Za-z]+(?:[\s'-][A-Za-z]+)*$/.test(formData.name.trim())) {
      setMessage("Name can contain letters, spaces, apostrophes, and hyphens only.");
      return;
    }
    if (!/^\d{10}$/.test(formData.phone)) {
      setMessage("Phone number must contain exactly 10 digits.");
      return;
    }
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(formData.password)) {
      setMessage("Password must be at least 8 characters and include a number.");
      return;
    }
    setMessage("");
    setSubmitting(true);

    try {
      const res = await API.post("/auth/register", formData);

      setMessage(res.data.message);

      alert("Registration Successful!");

      navigate("/login");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Registration Failed"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="auth-page"
    >
      <div
      className="auth-card"
      style={{
        width: "400px",
        margin: "40px auto",
        padding: "30px",
        border: "1px solid #ddd",
        borderRadius: "10px",
        boxShadow: "0px 0px 10px rgba(0,0,0,0.1)",
      }}
    >
      <h2 style={{ textAlign: "center" }}>
        User Registration
      </h2>

      {message && (
        <p
          style={{
            color: "red",
            textAlign: "center",
          }}
        >
          {message}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <label>Name</label>

        <input
          type="text"
          name="name"
          placeholder="Enter Name"
          value={formData.name}
          onChange={handleChange}
          required
          pattern="[A-Za-z]+(?:[\s'-][A-Za-z]+)*"
          title="Use letters, spaces, apostrophes, and hyphens only."
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "15px",
          }}
        />

        <label>Email</label>

        <input
          type="email"
          name="email"
          placeholder="Enter Email"
          value={formData.email}
          onChange={handleChange}
          required
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "15px",
          }}
        />

        <label>Phone Number</label>

        <input
          type="text"
          name="phone"
          placeholder="Enter Phone Number"
          value={formData.phone}
          onChange={handleChange}
          required
          inputMode="numeric"
          maxLength={10}
          pattern="[0-9]{10}"
          title="Enter exactly 10 digits."
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "15px",
          }}
        />

        <label>Password</label>

        <input
          type="password"
          name="password"
          placeholder="Enter Password"
          value={formData.password}
          onChange={handleChange}
          required
          minLength={8}
          pattern="(?=.*[A-Za-z])(?=.*[0-9]).{8,}"
          title="Use at least 8 characters and include a number."
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "15px",
          }}
        />

        <label>Role</label>

        <select
          name="role"
          value={formData.role}
          onChange={handleChange}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "20px",
          }}
        >
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>

        <button
          type="submit"
          style={{
            width: "100%",
            padding: "12px",
            background: "#2563eb",
            color: "#fff",
            border: "none",
            cursor: "pointer",
            borderRadius: "5px",
            fontSize: "16px",
          }}
        >
          {submitting ? "Creating account..." : "Register"}
        </button>
      </form>
      </div>
    </div>
  );
}

export default Register;