import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import "./Auth.css";

function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setMessage("");
    setSubmitting(true);
    try {
      const response = await API.post("/auth/register", formData);
      navigate("/login", {
        state: { message: response.data?.message || "Account created successfully. You can now sign in." },
      });
    } catch (error) {
      setMessage(error.response?.data?.message || "Registration failed.");
      setMessageType("error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="auth-eyebrow">TURFKART ACCOUNT</p>
        <h1>Create your account</h1>
        <p className="auth-intro">Join to discover and book your next game.</p>

        {message && (
          <p className={`auth-message ${messageType}`} role="status">{message}</p>
        )}

        <form className="auth-form" onSubmit={handleRegister}>
          <label htmlFor="register-name">Name</label>
          <input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Enter your name"
            value={formData.name}
            onChange={handleChange}
            pattern="[A-Za-z]+(?:[\s'-][A-Za-z]+)*"
            title="Use letters, spaces, apostrophes, and hyphens only."
            required
          />

          <label htmlFor="register-email">Email</label>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label htmlFor="register-phone">Phone number</label>
          <input
            id="register-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="numeric"
            maxLength={10}
            pattern="[789][0-9]{9}"
            title="Enter the valid phone number."
            onInvalid={(event) => event.currentTarget.setCustomValidity("Enter the valid phone number.")}
            onInput={(event) => event.currentTarget.setCustomValidity("")}
            placeholder="10-digit phone number"
            value={formData.phone}
            onChange={handleChange}
            required
          />

          <label htmlFor="register-password">Password</label>
          <input
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            pattern="(?=.*[A-Za-z])(?=.*[0-9]).{8,}"
            title="Use at least 8 characters, including a letter and a number."
            placeholder="At least 8 characters"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <p className="auth-hint">Use at least 8 characters with a letter and a number.</p>

          <button className="auth-primary" type="submit" disabled={submitting}>
            Create account
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </section>

    </main>
  );
}

export default Register;
