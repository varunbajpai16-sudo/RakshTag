import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";

import {
  setUser,
  setUserLoading,
  setUserError,
  clearUser,
} from "../features/auth.slice.js";

import {
  ShieldCheck,
  HeartHandshake,
  CheckCircle2,
  Sparkles,
  Fingerprint,
  Mail,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";

// Production / development API configuration
const API_BASE_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");

if (!API_BASE_URL) {
  console.error("VITE_API_URL is missing. Check your environment variables.");
}

const authAPI = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export default function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [authMethod, setAuthMethod] = useState("google");
  const [authMode, setAuthMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { user, isAuthenticated, isLoading, error } = useSelector(
    (state) => state.user,
  );

  // GOOGLE LOGIN
  const handleGoogleSuccess = async (response) => {
    try {
      if (!response?.credential) {
        throw new Error("Google did not return a valid credential.");
      }

      if (!API_BASE_URL) {
        throw new Error("API URL is not configured.");
      }

      dispatch(setUserLoading(true));

      const result = await authAPI.post("/auth/google", {
        credential: response.credential,
      });

      if (!result.data?.user) {
        throw new Error("User information was not returned by the server.");
      }

      console.log("KavachTag Login Successful:", result.data);

      dispatch(setUser(result.data.user));

      navigate("/dashboard", { replace: true });
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        (error.code === "ERR_NETWORK"
          ? "Unable to connect to KavachTag server. Please try again."
          : error.message || "Authentication failed.");

      console.error("Authentication Failed:", error);

      dispatch(setUserError(errorMessage));
    } finally {
      dispatch(setUserLoading(false));
    }
  };

  // GOOGLE LOGIN ERROR
  const handleGoogleError = () => {
    dispatch(setUserError("Google authentication failed. Please try again."));
  };

  // EMAIL + PASSWORD LOGIN
  const handleEmailLogin = async (event) => {
    event.preventDefault();

    if (!email.trim() || !password) {
      dispatch(setUserError("Please enter both your email and password."));
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


    if (!emailPattern.test(email.trim())) {
      dispatch(setUserError("Please enter a valid email address."));
      return;
    }

    if (!API_BASE_URL) {
      dispatch(setUserError("API URL is not configured."));
      return;
    }

    try {
      dispatch(setUserError(null));
      dispatch(setUserLoading(true));

      // Backend should expose POST /auth/login and return { user: {...} }.
      const result = await authAPI.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });

      if (!result.data?.user) {
        throw new Error("User information was not returned by the server.");
      }

      dispatch(setUser(result.data.user));
      navigate("/dashboard", { replace: true });
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        (error.code === "ERR_NETWORK"
          ? "Unable to connect to KavachTag server. Please try again."
          : error.message || "Email or password is incorrect.");

      dispatch(setUserError(errorMessage));
    } finally {
      dispatch(setUserLoading(false));
    }
  };

  // EMAIL + PASSWORD SIGN UP
  const handleEmailSignup = async (event) => {
    event.preventDefault();

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      dispatch(setUserError("Please complete all fields."));
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      dispatch(setUserError("Please enter a valid email address."));
      return;
    }

    if (password.length < 8) {
      dispatch(
        setUserError("Your password must be at least 8 characters long."),
      );
      return;
    }

    if (password !== confirmPassword) {
      dispatch(setUserError("Your passwords do not match."));
      return;
    }

    if (!API_BASE_URL) {
      dispatch(setUserError("API URL is not configured."));
      return;
    }

    try {
      dispatch(setUserError(null));
      dispatch(setUserLoading(true));

      // Backend should expose POST /auth/register and return { user: {...} }.
      const result = await authAPI.post("/auth/register", {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      if (!result.data?.user) {
        throw new Error("User information was not returned by the server.");
      }

      dispatch(setUser(result.data.user));
      navigate("/dashboard", { replace: true });
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        (error.code === "ERR_NETWORK"
          ? "Unable to connect to KavachTag server. Please try again."
          : error.message || "Unable to create your account.");

      dispatch(setUserError(errorMessage));
    } finally {
      dispatch(setUserLoading(false));
    }
  };

  // LOGOUT
  const handleLogout = async () => {
    try {
      dispatch(setUserLoading(true));

      const response = await authAPI.post("/auth/logout", {});

      if (response.data.success) {
        dispatch(clearUser());
        navigate("/get-started", { replace: true });
      } else {
        throw new Error(response.data.message || "Logout failed.");
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || error.message || "Logout failed.";

      dispatch(setUserError(errorMessage));

      console.error("Logout failed:", error);
    } finally {
      dispatch(setUserLoading(false));
    }
  };

  return (
    <main className="login-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

        .login-page {
          --primary: #079be8;
          --dark: #101a39;
          --muted: #71809c;
          font-family: 'Inter', sans-serif;
          background: #f7faff;
          color: var(--dark);
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        .login-page * { box-sizing: border-box; }

        .login-header {
          width: min(1180px, calc(100% - 48px));
          height: 85px;
          margin: auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .login-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          font-family: 'Inter', sans-serif;
          font-size: 21px;
          font-weight: 800;
          color: var(--dark);
        }

        .login-brand-icon {
          width: 43px;
          height: 43px;
          display: block;
          object-fit: contain;
          flex-shrink: 0;
        }

        .login-brand-name {
          color: #101a39;
          letter-spacing: -0.7px;
        }

        .login-brand-name span { color: #079be8; }

        .login-header-right {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 15px;
          color: #71809c;
        }

        .login-header-right a {
          color: var(--primary);
          text-decoration: none;
          font-weight: 800;
        }

        .login-main {
          flex: 1;
          width: min(1180px, calc(100% - 48px));
          margin: 20px auto 55px;
          display: grid;
          grid-template-columns: 1fr 0.85fr;
          align-items: center;
          gap: 75px;
        }

        /* LEFT PANEL */

        .login-left {
          position: relative;
          padding: 30px 0;
        }

        .login-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 15px;
          border-radius: 30px;
          background: #e7f5fd;
          color: #079be8;
          font-size: 12.5px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .login-left h1 {
          font-family: 'Inter', sans-serif;
          font-size: clamp(38px, 4.5vw, 56px);
          line-height: 1.15;
          letter-spacing: -2.2px;
          margin: 25px 0 18px;
          font-weight: 800;
        }

        .login-left h1 span { color: #079be8; }

        .login-left > p {
          color: var(--muted);
          font-size: 16.5px;
          line-height: 1.75;
          max-width: 480px;
          margin-bottom: 30px;
        }

        .login-visual {
          position: relative;
          height: 330px;
          display: grid;
          place-items: center;
          margin: 10px 0;
        }

        .login-visual-circle {
          position: absolute;
          width: 300px;
          height: 300px;
          border-radius: 50%;
          background: radial-gradient(
            circle,
            #dff2ff 0%,
            #edf8ff 58%,
            #f7faff 75%
          );
        }

        .login-qr-card {
          position: relative;
          z-index: 2;
          width: 215px;
          padding: 22px;
          text-align: center;
          border-radius: 23px;
          background: #ffffffdf;
          border: 1px solid white;
          backdrop-filter: blur(15px);
          box-shadow: 0 25px 60px #315b9b20;
          animation: loginFloat 4s ease-in-out infinite;
        }

        @keyframes loginFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        .login-qr-brand {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          color: #079be8;
          font-size: 13px;
          font-weight: 800;
          margin-bottom: 16px;
        }

        .login-qr-pattern {
          width: 145px;
          height: 145px;
          margin: auto;
          padding: 10px;
          background: white;
          border: 1px solid #e6ebf4;
          border-radius: 12px;
          display: grid;
          grid-template-columns: repeat(9, 1fr);
          gap: 3px;
        }

        .login-qr-pattern span {
          background: #101a39;
          border-radius: 2px;
        }

        .login-qr-pattern span:nth-child(3n),
        .login-qr-pattern span:nth-child(7n) {
          opacity: .15;
        }

        .login-qr-pattern span:nth-child(2n) {
          background: #079be8;
        }

        .login-qr-caption {
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1px;
          color: #70809a;
          margin-top: 14px;
        }

        .login-floating {
          position: absolute;
          z-index: 3;
          display: flex;
          align-items: center;
          gap: 9px;
          background: white;
          padding: 13px 16px;
          border-radius: 13px;
          box-shadow: 0 12px 35px #304b791c;
          font-size: 13px;
          font-weight: 800;
          animation: loginFloat 4s ease-in-out infinite;
        }

        .login-floating svg { color: #079be8; }

        .login-floating.one {
          top: 35px;
          right: 0;
        }

        .login-floating.two {
          bottom: 30px;
          left: 0;
          animation-delay: 1s;
        }

        .login-trust {
          display: flex;
          gap: 22px;
          flex-wrap: wrap;
          margin-top: 15px;
        }

        .login-trust span {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #637390;
          font-size: 13px;
          font-weight: 700;
        }

        .login-trust svg { color: #16a36b; }

        /* RIGHT PANEL */

        .login-card {
          background: white;
          border: 1px solid #e8edf6;
          border-radius: 25px;
          padding: 39px;
          box-shadow: 0 20px 65px #304b790c;
        }

        .login-card-icon {
          width: 55px;
          height: 55px;
          display: grid;
          place-items: center;
          border-radius: 16px;
          background: #e7f5fd;
          color: #079be8;
          margin-bottom: 23px;
        }

        .login-card h2 {
          font-family: 'Inter', sans-serif;
          font-size: 29px;
          font-weight: 800;
          letter-spacing: -1px;
          margin: 0 0 9px;
        }

        .login-card-subtitle {
          color: var(--muted);
          font-size: 14.5px;
          line-height: 1.7;
          margin-bottom: 27px;
        }

        .login-label {
          display: block;
          font-size: 14px;
          font-weight: 800;
          margin-bottom: 9px;
          color: #263653;
        }

        .login-input-wrap {
          display: flex;
          align-items: center;
          gap: 11px;
          height: 51px;
          padding: 0 15px;
          border: 1px solid #e2e9f3;
          border-radius: 11px;
          background: #fbfcff;
          transition: .25s;
          margin-bottom: 20px;
        }

        .login-input-wrap:focus-within {
          border-color: #079be8;
          box-shadow: 0 0 0 3px #079be814;
          background: white;
        }

        .login-input-wrap > svg {
          color: #91a0b7;
          flex-shrink: 0;
        }

        .login-input-wrap input {
          width: 100%;
          min-width: 0;
          height: 100%;
          border: none;
          outline: none;
          background: transparent;
          font-family: inherit;
          font-size: 14.5px;
          color: var(--dark);
        }

        .login-input-wrap input::placeholder {
          color: #a7b2c4;
        }

        .login-password-toggle {
          border: none;
          background: transparent;
          color: #8290a8;
          cursor: pointer;
          display: grid;
          place-items: center;
          padding: 4px;
        }

        .login-options {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin: 3px 0 23px;
        }

        .login-remember {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 11px;
          color: #71809c;
          cursor: pointer;
        }

        .login-remember input {
          accent-color: #079be8;
          width: 14px;
          height: 14px;
        }

        .login-forgot {
          color: #079be8;
          font-size: 11px;
          font-weight: 800;
          text-decoration: none;
        }

        .login-submit {
          width: 100%;
          height: 51px;
          border: none;
          border-radius: 11px;
          background: linear-gradient(110deg, #079be8, #087fc0);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
          box-shadow: 0 8px 20px #079be82c;
          transition: .25s;
        }

        .login-submit:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 25px #079be844;
        }

        .login-divider {
          display: flex;
          align-items: center;
          gap: 13px;
          margin: 24px 0;
          color: #a2aec0;
          font-size: 10px;
          font-weight: 700;
        }

        .login-divider::before,
        .login-divider::after {
          content: "";
          flex: 1;
          height: 1px;
          background: #e9eef6;
        }

        .login-google {
          width: 100%;
          height: 49px;
          border: 1px solid #e2e9f3;
          border-radius: 11px;
          background: white;
          color: #34415a;
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 11px;
          cursor: pointer;
          transition: .25s;
        }

        .login-google:hover {
          background: #f7faff;
          border-color: #b9cbea;
        }

        .login-card-eyebrow {
          display: inline-block;
          color: #079be8;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.4px;
          margin-bottom: 10px;
        }

        .login-google-primary {
          height: 56px;
          border: 1px solid #dce5f1;
          border-radius: 13px;
          color: #24324b;
          font-size: 13px;
          font-weight: 800;
          box-shadow: 0 8px 22px #304b790c;
          position: relative;
        }

        .login-google-primary:hover {
          background: #f8fbff;
          border-color: #079be8;
          box-shadow: 0 12px 26px #079be81c;
          transform: translateY(-2px);
        }

        .login-google-arrow {
          position: absolute;
          right: 18px;
          font-size: 20px;
          color: #079be8;
          transition: transform .2s ease;
        }

        .login-google-primary:hover .login-google-arrow {
          transform: translateX(3px);
        }

        .login-method-switch {
          display: flex;
          gap: 6px;
          padding: 5px;
          margin: 4px 0 20px;
          background: #f1f6fc;
          border: 1px solid #e7edf6;
          border-radius: 12px;
        }

        .login-method-switch button {
          flex: 1;
          min-height: 40px;
          border: 0;
          border-radius: 8px;
          background: transparent;
          color: #71809c;
          font: inherit;
          font-size: 11px;
          font-weight: 800;
          cursor: pointer;
          transition: .2s;
        }

        .login-method-switch button.active {
          color: #087fc0;
          background: white;
          box-shadow: 0 2px 8px #304b7912;
        }

        .email-login-form { width: 100%; }

        .email-login-form .login-label { margin-top: 3px; }

        .email-login-form .login-submit:disabled {
          opacity: .65;
          cursor: not-allowed;
          transform: none;
        }

        .signup-prompt {
          margin: 19px 0 0;
          text-align: center;
          color: #8290a8;
          font-size: 11px;
        }

        .signup-prompt button {
          border: 0;
          padding: 0;
          margin-left: 4px;
          background: transparent;
          color: #079be8;
          font: inherit;
          font-weight: 800;
          cursor: pointer;
        }

        .signup-prompt button:hover { text-decoration: underline; }

        .login-error {
          padding: 11px 13px;
          margin: 0 0 16px;
          border: 1px solid #fecaca;
          border-radius: 10px;
          background: #fff5f5;
          color: #b91c1c;
          font-size: 11px;
          line-height: 1.5;
        }

        .login-google-note {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 19px;
          color: #71809c;
          font-size: 11px;
          font-weight: 600;
        }

        .login-google-note svg {
          color: #16a36b;
        }

        .login-google-icon {
          font-family: Arial, sans-serif;
          font-weight: 800;
          font-size: 19px;
          background: conic-gradient(
            from -45deg,
            #4285f4 0deg 90deg,
            #34a853 90deg 180deg,
            #fbbc05 180deg 270deg,
            #ea4335 270deg 360deg
          );
          color: transparent;
          background-clip: text;
          -webkit-background-clip: text;
        }

        .login-signup {
          text-align: center;
          color: #8290a8;
          font-size: 11px;
          margin-top: 25px;
        }

        .login-signup a {
          color: #079be8;
          font-weight: 800;
          text-decoration: none;
        }

        .login-security {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          margin-top: 21px;
          color: #98a5b9;
          font-size: 10px;
        }

        .login-footer {
          width: min(1180px, calc(100% - 48px));
          margin: 0 auto;
          border-top: 1px solid #e7edf7;
          padding: 22px 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          color: #8290a8;
          font-size: 11px;
        }

        .login-footer a {
          text-decoration: none;
          color: #71809c;
        }

        @media (max-width: 950px) {
          .login-main {
            gap: 35px;
            grid-template-columns: 1fr .9fr;
          }

          .login-card { padding: 29px; }
          .login-floating.one { right: -5px; }
        }

        @media (max-width: 700px) {
          .login-header {
            width: calc(100% - 32px);
            height: 75px;
          }

          .login-main {
            width: calc(100% - 32px);
            grid-template-columns: 1fr;
            gap: 15px;
            margin-top: 20px;
          }

          .login-left {
            text-align: center;
            padding: 20px 0 0;
          }

          .login-left h1 {
            font-size: 39px;
            letter-spacing: -1.8px;
          }

          .login-left > p {
            margin: auto;
            font-size: 13px;
          }

          .login-visual {
            height: 300px;
            max-width: 450px;
            margin: 15px auto;
            width: 100%;
          }

          .login-visual-circle {
            width: 255px;
            height: 255px;
          }

          .login-trust { justify-content: center; }

          .login-card {
            padding: 28px 22px;
            border-radius: 20px;
          }

          .login-card h2 { font-size: 26px; }

          .login-footer {
            width: calc(100% - 32px);
            flex-direction: column;
            text-align: center;
          }
        }

        @media (max-width: 380px) {
          .login-floating {
            padding: 10px;
            font-size: 10px;
          }

          .login-header-right { font-size: 11px; }
          .login-left h1 { font-size: 34px; }
        }

        .google-login-wrapper {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-inline: auto;
  transition: all 0.25s ease;
  border-radius: 12px;
}

.google-login-wrapper:hover {
  transform: translateY(-2px);
  filter: drop-shadow(0 7px 12px #079be81c);
}

/* Keep Google's rendered button centered inside the login card. */
.google-login-wrapper > div {
  width: min(300px, 100%) !important;
  max-width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-inline: auto;
}

.google-login-wrapper iframe {
  max-width: 100%;
}

.logged-in-card {
  width: 100%;
}

.logged-in-profile {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 20px;
  margin-bottom: 22px;
  border: 1px solid #e2e9f3;
  background: #f8fbff;
  border-radius: 14px;
}

.logged-in-profile img {
  width: 58px;
  height: 58px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #079be8;
}

.logged-in-profile h3 {
  margin: 6px 0 4px;
  font-size: 15px;
  color: #101a39;
}

.logged-in-profile p {
  margin: 0;
  font-size: 11px;
  color: #71809c;
  word-break: break-word;
}

.logged-in-status {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #16a36b;
  font-size: 10px;
  font-weight: 800;
}

.logout-button {
  width: 100%;
  height: 48px;
  margin-top: 12px;
  border: 1px solid #fee2e2;
  border-radius: 11px;
  background: #fff5f5;
  color: #dc2626;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
  transition: .2s;
}

.logout-button:hover {
  background: #fee2e2;
}

.logout-button:disabled {
  opacity: .6;
  cursor: not-allowed;
}

/* Authentication Loading */
.auth-loading {
  width: 100%;
  min-height: 160px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  background: #f8fbff;
  border: 1px solid #e5edf7;
  border-radius: 15px;
  animation: fadeIn .3s ease;
}

.auth-spinner {
  width: 42px;
  height: 42px;
  border: 4px solid #dceefa;
  border-top-color: #079be8;
  border-radius: 50%;
  animation: authSpin .8s linear infinite;
}

.auth-loading-text {
  font-size: 12px;
  font-weight: 700;
  color: #34415a;
}

.auth-loading-subtext {
  font-size: 10px;
  color: #8290a8;
  margin-top: -10px;
}

@keyframes authSpin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
      `}</style>

      {/* HEADER */}
      <header className="login-header">
        <a href="/" className="login-brand">
          <img
            className="login-brand-icon"
            src="/raksh-tag-shield-transparent.png"
            alt="KavachTag"
          />
          <span className="login-brand-name">
            Kavach<span>Tag</span>
          </span>
        </a>
      </header>

      {/* MAIN */}
      <div className="login-main">
        {/* LEFT */}
        <section className="login-left">
          <span className="login-eyebrow">
            <Sparkles size={14} />
            YOUR SAFETY, OUR PRIORITY
          </span>

          <h1>
            Welcome back to
            <br />
            <span>safer connections.</span>
          </h1>

          <p>
            Sign in to manage your QR profiles, protect your belongings, and
            keep your loved ones connected wherever life takes them.
          </p>

          <div className="login-visual">
            <div className="login-visual-circle" />

            <div className="login-floating one">
              <ShieldCheck size={20} />
              Secure & Protected
            </div>

            <div className="login-qr-card">
              <div className="login-qr-brand">
                <img
                  src="/raksh-tag-shield-transparent.png"
                  alt=""
                  style={{ width: 22, height: 22, objectFit: "contain" }}
                />
                <span>
                  Kavach<span style={{ color: "#079be8" }}>Tag</span>
                </span>
              </div>

              <div className="login-qr-pattern">
                {Array.from({ length: 81 }, (_, i) => (
                  <span key={i} />
                ))}
              </div>

              <div className="login-qr-caption">SCAN TO CONNECT</div>
            </div>

            <div className="login-floating two">
              <HeartHandshake size={21} />
              Help is one scan away
            </div>
          </div>

          <div className="login-trust">
            <span>
              <CheckCircle2 size={15} /> Privacy focused
            </span>
            <span>
              <CheckCircle2 size={15} /> Easy to manage
            </span>
            <span>
              <CheckCircle2 size={15} /> Family friendly
            </span>
          </div>
        </section>

        {/* RIGHT LOGIN FORM */}
        <section className="login-card">
          <div className="login-card-icon">
            <Fingerprint size={29} />
          </div>

          <span className="login-card-eyebrow">SECURE ACCESS</span>
          <h2>
            {authMode === "signup"
              ? "Create your account"
              : "Welcome to KavachTag"}
          </h2>

          <p className="login-card-subtitle">
            {authMode === "signup"
              ? "Create your KavachTag account to start protecting your loved ones and belongings."
              : "Sign in to manage your QR profiles, protect your belongings, and keep your loved ones connected."}
          </p>

          {!isAuthenticated && !isLoading && (
            <div
              className="login-method-switch"
              role="tablist"
              aria-label="Login method"
            >
              <button
                type="button"
                className={authMethod === "google" ? "active" : ""}
                onClick={() => {
                  setAuthMethod("google");
                  dispatch(setUserError(null));
                }}
                role="tab"
                aria-selected={authMethod === "google"}
              >
                Continue with Google
              </button>
              <button
                type="button"
                className={authMethod === "email" ? "active" : ""}
                onClick={() => {
                  setAuthMethod("email");
                  dispatch(setUserError(null));
                }}
                role="tab"
                aria-selected={authMethod === "email"}
              >
                Email & Password
              </button>
            </div>
          )}

          {isLoading ? (
            <div className="auth-loading">
              <div className="auth-spinner" />
              <span className="auth-loading-text">
                {isAuthenticated ? "Logging you out..." : "Signing you in..."}
              </span>
              <span className="auth-loading-subtext">
                Please wait while we secure your connection.
              </span>
            </div>
          ) : isAuthenticated && user ? (
            <div className="logged-in-card">
              <div className="logged-in-profile">
                <img
                  src={user.avatar || user.picture || "/default-avatar.png"}
                  alt={user.name || "User"}
                  onError={(e) => {
                    e.currentTarget.src = "/default-avatar.png";
                  }}
                />
                <div>
                  <span className="logged-in-status">
                    <CheckCircle2 size={13} /> You're logged in
                  </span>
                  <h3>{user.name || "KavachTag User"}</h3>
                  <p>{user.email}</p>
                </div>
              </div>
              <button
                className="login-submit"
                onClick={() => navigate("/dashboard")}
                type="button"
              >
                Go to Dashboard
              </button>
              <button
                className="logout-button"
                onClick={handleLogout}
                type="button"
              >
                Logout
              </button>
            </div>
          ) : authMethod === "email" ? (
            <form
              className="email-login-form"
              onSubmit={
                authMode === "signup" ? handleEmailSignup : handleEmailLogin
              }
            >
              {authMode === "signup" && (
                <>
                  <label className="login-label" htmlFor="signup-name">
                    Full name
                  </label>
                  <div className="login-input-wrap">
                    <Fingerprint size={17} />
                    <input
                      id="signup-name"
                      type="text"
                      autoComplete="name"
                      placeholder="Enter your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                </>
              )}

              <label className="login-label" htmlFor="login-email">
                Email address
              </label>
              <div className="login-input-wrap">
                <Mail size={17} />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <label className="login-label" htmlFor="login-password">
                Password
              </label>
              <div className="login-input-wrap">
                <Lock size={17} />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    authMode === "signup" ? "new-password" : "current-password"
                  }
                  placeholder={
                    authMode === "signup"
                      ? "Create a password (8+ characters)"
                      : "Enter your password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={authMode === "signup" ? 8 : undefined}
                  required
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>

              {authMode === "signup" && (
                <>
                  <label
                    className="login-label"
                    htmlFor="signup-confirm-password"
                  >
                    Confirm password
                  </label>
                  <div className="login-input-wrap">
                    <Lock size={17} />
                    <input
                      id="signup-confirm-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      minLength={8}
                      required
                    />
                  </div>
                </>
              )}

              <button
                className="login-submit"
                type="submit"
                disabled={isLoading}
              >
                {authMode === "signup"
                  ? "Create KavachTag Account"
                  : "Sign in with Email"}
              </button>

              <p className="signup-prompt">
                {authMode === "signup"
                  ? "Already have an account?"
                  : "Don't have an account yet?"}
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode(authMode === "signup" ? "login" : "signup");
                    dispatch(setUserError(null));
                    setPassword("");
                    setConfirmPassword("");
                  }}
                >
                  {authMode === "signup" ? "Sign in" : "Create account"}
                </button>
              </p>
            </form>
          ) : (
            <div className="google-login-wrapper">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                theme="outline"
                size="large"
                shape="rectangular"
                text="continue_with"
                width={300}
                logo_alignment="center"
              />
            </div>
          )}

          {error && !isLoading && !isAuthenticated && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <div className="login-google-note">
            <ShieldCheck size={16} />
            <span>
              {authMethod === "google"
                ? "Secure sign-in powered by Google"
                : "Your credentials are sent securely"}
            </span>
          </div>

          <div className="login-security">
            <ShieldCheck size={13} />
            Your login credentials are protected by KavachTag.
          </div>
        </section>
      </div>

      {/* FOOTER */}
      <footer className="login-footer">
        <a href="/" className="login-brand" style={{ fontSize: 15 }}>
          <img
            className="login-brand-icon"
            src="/raksh-tag-shield-transparent.png"
            alt="KavachTag"
            style={{ width: 31, height: 31 }}
          />
          <span className="login-brand-name">
            Kavach<span>Tag</span>
          </span>
        </a>

        <span>© {new Date().getFullYear()} KavachTag. All rights reserved.</span>

        <span>
          <a href="/privacy">Privacy Policy</a>
          {" · "}
          <a href="/terms">Terms of Service</a>
        </span>
      </footer>
    </main>
  );
}
