
import React from "react";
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

  const { user, isAuthenticated, isLoading } = useSelector(
    (state) => state.user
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

      console.log("RakshTag Login Successful:", result.data);

      dispatch(setUser(result.data.user));

      navigate("/dashboard", { replace: true });
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        (error.code === "ERR_NETWORK"
          ? "Unable to connect to RakshTag server. Please try again."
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

  // LOGOUT
  const handleLogout = async () => {
    try {
      dispatch(setUserLoading(true));

      const response = await authAPI.post("/api/auth/logout", {});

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

}