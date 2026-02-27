import { useEffect, useRef, useState } from "react";
import { googleLogin } from "../services/interviewApi";
import { authStore } from "../store/authStore";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: any) => void;
          renderButton: (element: HTMLElement, config: any) => void;
        };
      };
    };
  }
}

// Replace with your Google Client ID (must match backend GOOGLE_CLIENT_ID)
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

export default function Login({ onLogin }: { onLogin: () => void }) {
  const googleBtnRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Load Google Identity Services script
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initializeGoogle;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const initializeGoogle = () => {
    if (!window.google || !GOOGLE_CLIENT_ID) {
      setError(
        GOOGLE_CLIENT_ID
          ? "Google Sign-In failed to load"
          : "Google Client ID not configured. Set VITE_GOOGLE_CLIENT_ID in frontend/.env"
      );
      return;
    }

    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: handleGoogleResponse,
    });

    if (googleBtnRef.current) {
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "filled_black",
        size: "large",
        shape: "pill",
        width: 300,
        text: "signin_with",
      });
    }
  };

  const handleGoogleResponse = async (response: any) => {
    setLoading(true);
    setError("");

    try {
      const data = await googleLogin(response.credential);
      authStore.login(data.access_token, data.user);
      onLogin();
    } catch (err: any) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page page--login">
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <h1 className="login-header__title">
              AI Interview<span className="accent">er</span>
            </h1>
            <p className="login-header__subtitle">
              Practice interviews with AI. Get real-time feedback on your
              answers.
            </p>
          </div>

          <div className="login-body">
            <h2 className="login-body__heading">Sign in to continue</h2>
            <p className="login-body__text">
              Sign in with your Google account to start practicing
            </p>

            {loading ? (
              <div className="login-loading">
                <div className="spinner"></div>
                <p>Signing you in...</p>
              </div>
            ) : (
              <div className="google-btn-wrapper">
                <div ref={googleBtnRef}></div>
              </div>
            )}

            {error && <div className="error-message">⚠️ {error}</div>}
          </div>

          <div className="login-features">
            <div className="login-feature">
              <span>🎯</span>
              <span>Resume-based questions</span>
            </div>
            <div className="login-feature">
              <span>🗣️</span>
              <span>Voice interaction</span>
            </div>
            <div className="login-feature">
              <span>📊</span>
              <span>Detailed scoring</span>
            </div>
            <div className="login-feature">
              <span>📁</span>
              <span>Interview history</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
