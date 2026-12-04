import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import API from "../services/api";
import { Skeleton, SkeletonStatus } from "../components/skeletons/Skeleton";
import "./Auth.css";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [captcha, setCaptcha] = useState(null);
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [captchaRequired, setCaptchaRequired] = useState(
    !localStorage.getItem("captchaVerificationToken")
  );
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const loadCaptcha = useCallback(async () => {
    if (localStorage.getItem("captchaVerificationToken")) {
      setCaptchaRequired(false);
      setCaptcha(null);
      return;
    }

    try {
      const response = await API.get("/auth/captcha");
      setCaptcha(response.data);
      setCaptchaRequired(true);
      setCaptchaAnswer("");
    } catch (error) {
      setCaptcha(null);
      setMessage(error.response?.data?.message || "Could not load CAPTCHA. Please refresh the page.");
    }
  }, []);

  useEffect(() => {
    const storedMessage = localStorage.getItem("authMessage");
    setMessage(location.state?.message || storedMessage || "");
    localStorage.removeItem("authMessage");
    loadCaptcha();
  }, [location.state, loadCaptcha]);

  const handleChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setMessage("");
    setSubmitting(true);

    try {
      const response = await API.post("/auth/login", {
        ...formData,
        ...(captchaRequired
          ? {
              captchaChallengeId: captcha?.challengeId,
              captchaAnswer,
            }
          : {
              captchaVerificationToken: localStorage.getItem("captchaVerificationToken"),
            }),
      });
      localStorage.setItem(
        "captchaVerificationToken",
        response.data.captchaVerificationToken
      );
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      if (response.data.user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/");
      }
    } catch (error) {
      const verificationToken = error.response?.data?.captchaVerificationToken;
      if (verificationToken) {
        localStorage.setItem("captchaVerificationToken", verificationToken);
        setCaptchaRequired(false);
        setCaptcha(null);
      } else if (error.response?.data?.message?.includes("CAPTCHA")) {
        localStorage.removeItem("captchaVerificationToken");
        setCaptchaRequired(true);
      }
      setMessage(error.response?.data?.message || "Login failed.");
    } finally {
      if (captchaRequired || !localStorage.getItem("captchaVerificationToken")) {
        await loadCaptcha();
      }
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="auth-eyebrow">WELCOME BACK</p>
        <h1>Sign in to TurfKart</h1>
        <p className="auth-intro">Your next game is just around the corner.</p>

        {message && <p className="auth-message" role="alert">{message}</p>}

        <form className="auth-form" onSubmit={handleLogin}>
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label htmlFor="login-password">Password</label>
          <div className="password-field">
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              title={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>

          <Link className="auth-forgot-link" to="/forgot-password">Forgot password?</Link>

          {captchaRequired && (
            <>
            <div className="captcha-panel">
              <div>
                <span className="captcha-label">Security check</span>
                <strong>
                  {captcha?.question || (
                    <SkeletonStatus className="captcha-loading">
                      <Skeleton width="180px" height="1rem" variant="text" />
                    </SkeletonStatus>
                  )}
                </strong>
              </div>
              <button className="captcha-refresh" type="button" onClick={loadCaptcha} aria-label="Refresh CAPTCHA">
                Refresh
              </button>
            </div>
            <label htmlFor="login-captcha">Answer</label>
            <input
              id="login-captcha"
              name="captchaAnswer"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="Enter the answer"
              value={captchaAnswer}
              onChange={(event) => setCaptchaAnswer(event.target.value)}
              required
            />
            </>
          )}

          <button className="auth-primary" type="submit" disabled={submitting || (captchaRequired && !captcha)}>
            Sign in
          </button>
        </form>

        <p className="auth-switch">
          New to TurfKart? <Link to="/register">Create an account</Link>
        </p>
      </section>
    </main>
  );
}

export default Login;
