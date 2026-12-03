import { useState } from "react";
import Admin from "./pages/Admin.jsx";
import CheckIn from "./pages/CheckIn.jsx";
import Dashboard from "./pages/Dashboard.jsx";

export default function App() {
  const [page, setPage] = useState("dashboard");

  return (
    <>
      <nav className="nav">
        <span className="nav-brand">EmoPulse</span>
        <div className="nav-links">
          <button
            type="button"
            className={page === "dashboard" ? "active" : ""}
            onClick={() => setPage("dashboard")}
          >
            Dashboard
          </button>
          <button
            type="button"
            className={page === "checkin" ? "active" : ""}
            onClick={() => setPage("checkin")}
          >
            Check-In
          </button>
          <button
            type="button"
            className={page === "admin" ? "active" : ""}
            onClick={() => setPage("admin")}
          >
            Admin
          </button>
        </div>
      </nav>

      {page === "dashboard" && <Dashboard />}
      {page === "checkin" && <CheckIn />}
      {page === "admin" && <Admin />}
    </>
  );
}
