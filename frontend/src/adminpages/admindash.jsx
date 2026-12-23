import axios from "axios";
import "./admin.css";
import { useState, useRef, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";

function Admindash() {
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();

  const NAV_ITEMS = [
    {
      icon: "⊞",
      label: "Dashboard",
      route: "/admin/dashboard",
    },
    {
      icon: "📄",
      label: "Documents",
      route: "/admin/documents",
    },
    {
      icon: "👤",
      label: "User details",
      route: "/admin/userdetails",
    },
    {
      icon: "🗄️",
      label: "Chat Logs",
      route: "/admin/chatlogs",
    },

  ];

  return (
    <div className="ad-root">
      <video
        className="bg-video"
        src="/galaxy.mp4"
        autoPlay
        loop
        muted
        playsInline
      />
      <div className="bg-overlay" />

      {/* ── Sidebar ── */}
      <aside className={`ad-sidebar ${sidebarOpen ? "open" : "collapsed"}`}>
        <div className="sidebar-logo">
          <span className="logo-icon">🧠</span>
          {sidebarOpen && (
            <span className="logo-text">
              Know<span>AI</span>
            </span>
          )}
        </div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ icon, label, route }) => (
            <div
              key={label}
              className={`nav-item ${activeNav === label ? "active" : ""}`}
              onClick={() => {
                setActiveNav(label);
                navigate(route);
              }}
            >
              <span className="nav-icon-el">{icon}</span>

              {sidebarOpen && <span className="nav-label">{label}</span>}

              {activeNav === label && <div className="nav-glow" />}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sys-status-row">
            <div className="ai-dot" />
            {sidebarOpen && (
              <span className="sys-online">AI Service Online</span>
            )}
          </div>
          {sidebarOpen && (
            <div className="sys-stack">
              {["FastAPI", "LangChain", "FAISS", "Gemini"].map((t) => (
                <span key={t} className="sys-tag">
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      </aside>

      <div className="ad-main">
        <header className="ad-topbar">
          <div className="topbar-left">
            <button
              className="collapse-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? "◀" : "▶"}
            </button>
            <div>
              <h1 className="topbar-title">Knowledge Base Admin</h1>
            </div>
          </div>
          <div className="topbar-right">

            <div className="topbar-status">
              <div className="ai-dot small" /> <span>Systems Nominal</span>
            </div>
            <div className="notif-btn">
              🔔
              <span className="notif-dot" />
            </div>
            <div className="admin-profile">
              <div className="admin-avatar">AD</div>
              <div>
                <p className="admin-name">Admin</p>
                <p className="admin-role">Knowledge Manager</p>
              </div>
              <button className="logout-btn">Sign Out</button>
            </div>
          </div>
        </header>
        <div className="ad-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
export default Admindash;
