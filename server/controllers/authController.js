const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const User = require("../models/User");

const OTP_TTL_MS = 10 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const CAPTCHA_VERIFICATION_TTL = "24h";
const pendingRegistrations = new Map();
const passwordResetOtps = new Map();
const passwordResetTokens = new Map();
const captchaChallenges = new Map();

const isValidEmail = (email) =>
  typeof email === "string" &&
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

const isValidPassword = (password) =>
  typeof password === "string" &&
  password.length >= 8 &&
  /[A-Za-z]/.test(password) &&
  /\d/.test(password);

const generateOtp = () => String(crypto.randomInt(100000, 1000000));

const clearExpiredEntries = (store) => {
  const now = Date.now();
  for (const [key, value] of store) {
    if (value.expiresAt <= now) store.delete(key);
  }
};

const validateOtp = (store, key, otp) => {
  clearExpiredEntries(store);
  const entry = store.get(key);
  if (!entry) return { valid: false, message: "Code expired or not found. Request a new code." };

  if (entry.attempts >= MAX_OTP_ATTEMPTS) {
    store.delete(key);
    return { valid: false, message: "Too many incorrect attempts. Request a new code." };
  }

  if (typeof otp !== "string" || !/^\d{6}$/.test(otp) || otp !== entry.otp) {
    entry.attempts += 1;
    if (entry.attempts >= MAX_OTP_ATTEMPTS) store.delete(key);
    return { valid: false, message: "The verification code is incorrect." };
  }

  store.delete(key);
  return { valid: true, entry };
};

const getMailTransport = () => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS || !SMTP_FROM) {
    const error = new Error("Password reset email is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, and SMTP_FROM.");
    error.status = 503;
    throw error;
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
};

const createCaptcha = (req, res) => {
  clearExpiredEntries(captchaChallenges);
  const first = crypto.randomInt(2, 10);
  const second = crypto.randomInt(1, 10);
  const id = crypto.randomBytes(18).toString("hex");
  captchaChallenges.set(id, {
    answer: String(first + second),
    attempts: 0,
    expiresAt: Date.now() + 5 * 60 * 1000,
  });
  return res.status(200).json({
    success: true,
    challengeId: id,
    question: `${first} + ${second} = ?`,
  });
};

const getCaptchaVerification = (token) => {
  if (typeof token !== "string" || !token) return null;

  try {
    const verification = jwt.verify(token, process.env.JWT_SECRET);
    return verification.captchaVerified === true ? token : null;
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return null;
    }
    throw error;
  }
};

const registerUser = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email ||
      typeof phone !== "string" ||
      !phone ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({ success: false, message: "Please fill all required fields." });
    }

    if (!/^[A-Za-z]+(?:[\s'-][A-Za-z]+)*$/.test(name.trim())) {
      return res.status(400).json({
        success: false,
        message: "Name can contain letters, spaces, apostrophes, and hyphens only.",
      });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: "Enter a valid email address." });
    }
    if (!/^([789])\d{9}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Enter the valid phone number.",
      });
    }
    if (!isValidPassword(password)) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters and include a letter and a number.",
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ success: false, message: "Email already exists." });
    }

    const otp = generateOtp();
    pendingRegistrations.set(email, {
      otp,
      attempts: 0,
      expiresAt: Date.now() + OTP_TTL_MS,
      user: {
        name: name.trim(),
        email,
        phone,
        password: await bcrypt.hash(password, 10),
        role: "user",
      },
    });
    console.info(`[Registration verification] ${email}: ${otp}`);

    return res.status(200).json({
      success: true,
      message: "Enter the 6-digit verification code.",
    });
  } catch (error) {
    console.error("Registration verification failed:", error);
    return res.status(500).json({ success: false, message: "Could not start registration." });
  }
};

const verifyRegistration = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!isValidEmail(email) || typeof otp !== "string") {
      return res.status(400).json({ success: false, message: "Enter a valid email and verification code." });
    }

    const result = validateOtp(pendingRegistrations, email, otp);
    if (!result.valid) {
      return res.status(400).json({ success: false, message: result.message });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ success: false, message: "Email already exists." });
    }

    const user = await User.create(result.entry.user);
    return res.status(201).json({
      success: true,
      message: "Email verified and registration completed.",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        profilePicture: user.profilePicture,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Registration code verification failed:", error);
    return res.status(500).json({ success: false, message: "Could not verify registration." });
  }
};

const loginUser = async (req, res) => {
  try {
    const {
      email,
      password,
      captchaChallengeId,
      captchaAnswer,
      captchaVerificationToken,
    } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Please enter email and password." });
    }
    if (typeof email !== "string" || !isValidEmail(email)) {
      return res.status(400).json({ success: false, message: "Enter a valid email address." });
    }

    let validCaptchaToken = getCaptchaVerification(captchaVerificationToken);
    if (!validCaptchaToken) {
      clearExpiredEntries(captchaChallenges);
      const captcha = captchaChallenges.get(captchaChallengeId);
      if (!captcha || captcha.expiresAt <= Date.now()) {
        captchaChallenges.delete(captchaChallengeId);
        return res.status(400).json({ success: false, message: "CAPTCHA expired. Please try again." });
      }
      if (typeof captchaAnswer !== "string" || captchaAnswer.trim() !== captcha.answer) {
        captcha.attempts += 1;
        if (captcha.attempts >= MAX_OTP_ATTEMPTS) captchaChallenges.delete(captchaChallengeId);
        return res.status(400).json({ success: false, message: "CAPTCHA answer is incorrect." });
      }
      captchaChallenges.delete(captchaChallengeId);
      validCaptchaToken = jwt.sign(
        { captchaVerified: true },
        process.env.JWT_SECRET,
        { expiresIn: CAPTCHA_VERIFICATION_TTL }
      );
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
        captchaVerificationToken: validCaptchaToken,
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
        captchaVerificationToken: validCaptchaToken,
      });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      captchaVerificationToken: validCaptchaToken,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        profilePicture: user.profilePicture,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login failed:", error);
    return res.status(500).json({ success: false, message: "Could not log in." });
  }
};

const requestPasswordReset = async (req, res) => {
  const genericResponse = {
    success: true,
    message: "If the email belongs to an account, a reset code has been sent.",
  };

  try {
    const { email } = req.body;
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: "Enter a valid email address." });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(200).json(genericResponse);

    const otp = generateOtp();
    const transport = getMailTransport();
    await transport.sendMail({
      from: process.env.SMTP_FROM,
      to: user.email,
      subject: "Your Turf Management password reset code",
      text: `Your password reset code is ${otp}. It expires in 10 minutes.`,
    });
    passwordResetOtps.set(email, {
      otp,
      userId: String(user._id),
      attempts: 0,
      expiresAt: Date.now() + OTP_TTL_MS,
    });
    return res.status(200).json(genericResponse);
  } catch (error) {
    console.error("Password reset code delivery failed:", error);
    return res.status(error.status || 500).json({
      success: false,
      message: error.status ? error.message : "Could not send the password reset email.",
    });
  }
};

const verifyPasswordResetOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!isValidEmail(email) || typeof otp !== "string") {
      return res.status(400).json({ success: false, message: "Enter a valid email and verification code." });
    }

    const result = validateOtp(passwordResetOtps, email, otp);
    if (!result.valid) return res.status(400).json({ success: false, message: result.message });

    const resetToken = crypto.randomBytes(32).toString("hex");
    passwordResetTokens.set(resetToken, {
      userId: result.entry.userId,
      expiresAt: Date.now() + OTP_TTL_MS,
    });
    return res.status(200).json({
      success: true,
      message: "Code verified. Create a new password.",
      resetToken,
    });
  } catch (error) {
    console.error("Password reset code verification failed:", error);
    return res.status(500).json({ success: false, message: "Could not verify the reset code." });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { resetToken, newPassword } = req.body;
    if (typeof resetToken !== "string" || !resetToken) {
      return res.status(400).json({ success: false, message: "Verify your email code before resetting the password." });
    }
    if (!isValidPassword(newPassword)) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters and include a letter and a number.",
      });
    }

    clearExpiredEntries(passwordResetTokens);
    const resetSession = passwordResetTokens.get(resetToken);
    if (!resetSession) {
      return res.status(400).json({ success: false, message: "Reset session expired. Request a new code." });
    }

    const user = await User.findById(resetSession.userId);
    if (!user) {
      passwordResetTokens.delete(resetToken);
      return res.status(404).json({ success: false, message: "Account not found." });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    passwordResetTokens.delete(resetToken);
    return res.status(200).json({ success: true, message: "Password updated. You can now log in." });
  } catch (error) {
    console.error("Password reset failed:", error);
    return res.status(500).json({ success: false, message: "Could not reset the password." });
  }
};

module.exports = {
  createCaptcha,
  registerUser,
  verifyRegistration,
  loginUser,
  requestPasswordReset,
  verifyPasswordResetOtp,
  resetPassword,
};
