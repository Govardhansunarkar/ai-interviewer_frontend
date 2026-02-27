import { useState, useEffect } from "react";
import Login from "./pages/Login";
import UploadResume from "./pages/UploadResume";
import Interview from "./pages/Interview";
import Report from "./pages/Report";
import { authStore } from "./store/authStore";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    authStore.getState().isAuthenticated
  );
  const [page, setPage] = useState<"upload" | "interview" | "report">("upload");

  useEffect(() => {
    return authStore.subscribe(() => {
      setIsAuthenticated(authStore.getState().isAuthenticated);
    });
  }, []);

  const handleLogout = () => {
    authStore.logout();
    setPage("upload");
  };

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div>
      {/* User bar */}
      <div className="user-bar">
        <div className="user-bar__info">
          {authStore.getState().user?.picture && (
            <img
              className="user-bar__avatar"
              src={authStore.getState().user!.picture}
              alt=""
              referrerPolicy="no-referrer"
            />
          )}
          <span className="user-bar__name">
            {authStore.getState().user?.name}
          </span>
        </div>
        <button className="btn btn--secondary btn--small" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {page === "upload" && (
        <UploadResume onNext={() => setPage("interview")} />
      )}
      {page === "interview" && (
        <Interview onFinish={() => setPage("report")} />
      )}
      {page === "report" && <Report />}
    </div>
  );
}