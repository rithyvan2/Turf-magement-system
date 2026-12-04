import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import API from "../services/api";
import "./Auth.css";

function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const email = searchParams.get("email") || "";
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState(location.state?.message || "");
  const [submitting, setSubmitting] = useState(false);

  const handleVerifyCode = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setMessage("");
    setSubmitting(true);
    try {
      const response = await API.post("/auth/password/verify", { email, otp });
      setResetToken(response.data.resetToken);
      setMessage(response.data.message);
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not verify the code.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (event) => {
    event.preventDefault();
    if (submitting) return;
    if (newPassword !== confirmPassword) {
      setMessage("The passwords do not match.");
      return;
    }
    setMessage("");
    setSubmitting(true);
    try {
      const response = await API.post("/auth/password/reset", {
        resetToken,
        newPassword,
      });
      navigate("/login", { state: { message: response.data.message } });
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not reset the password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="auth-eyebrow">ACCOUNT RECOVERY</p>
        <h1>{resetToken ? "Create a new password" : "Verify your email"}</h1>
        <p className="auth-intro">
          {resetToken
            ? "Choose a secure password for your account."
            : `Enter the code sent to ${email || "your email address"}.`}
        </p>
        {message && <p className="auth-message" role="status">{message}</p>}

        {!email ? (
          <p className="auth-message">The reset link is missing an email address. <Link to="/forgot-password">Request a new code</Link>.</p>
        ) : resetToken ? (
          <form className="auth-form" onSubmit={handleResetPassword}>
            <label htmlFor="new-password">New password</label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              pattern="(?=.*[A-Za-z])(?=.*[0-9]).{8,}"
              title="Use at least 8 characters, including a letter and a number."
              placeholder="At least 8 characters"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              required
            />
            <label htmlFor="confirm-password">Confirm new password</label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              placeholder="Enter the password again"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
            />
            <p className="auth-hint">Use at least 8 characters with a letter and a number.</p>
            <button className="auth-primary" type="submit" disabled={submitting}>
              Update password
            </button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleVerifyCode}>
            <label htmlFor="reset-otp">Email verification code</label>
            <input
              id="reset-otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              pattern="[0-9]{6}"
              placeholder="6-digit code"
              value={otp}
              onChange={(event) => setOtp(event.target.value)}
              required
            />
            <button className="auth-primary" type="submit" disabled={submitting}>
              Verify code
            </button>
          </form>
        )}

        <p className="auth-switch"><Link to="/login">Back to sign in</Link></p>
      </section>
    </main>
  );
}

export default ResetPassword;
