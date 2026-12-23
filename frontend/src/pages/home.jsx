import "./home.css";
import UploadModal from "./UploadModal";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";

function Home() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const initials = user?.username
    ? user.username.slice(0, 2).toUpperCase()
    : "YO";

  const navItems = [
    { icon: "🏠", label: "Home", active: true },
    { icon: "📝", label: "Chat Box", active: false },
    { icon: "📞", label: "History", active: false },
    { icon: "❓", label: "My PDF", active: false },

  ];

  const [showMenu, setShowMenu] = useState(false);
  const [search, setSearch] = useState("");
  const [documentLibrary, setDocumentLibrary] = useState([]);
  const [showUpload, setShowUpload] = useState(false);

  useEffect(() => {
    // fetchUsers();
    fetchDocuments();
  }, []);
  // const fetchUsers = async () => {
  //   try {
  //     const token = localStorage.getItem("token");

  //     const res = await axios.get("http://localhost:5000/api/auth/users", {
  //       headers: {
  //         Authorization: `Bearer ${token}`,
  //       },
  //     });
  //   } catch (e) {
  //     console.log(e);
  //   }
  // };

  const fetchDocuments = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/document/user/${user.id}`,
      );

      if (res.data.success) {
        setDocumentLibrary(res.data.documents.slice(0, 6));
      }
    } catch (err) {
      console.log(err);
    }
  };
  const navigate = useNavigate();

  const handleLogout = () => {
    Swal.fire({
      title: "Logout?",
      text: "Do you want to logout?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Logout",
    }).then(async (result) => {
      if (result.isConfirmed) {
        const u = JSON.parse(localStorage.getItem("user"));
        try {
          const res = await axios.post(
            "http://localhost:5000/api/auth/logout",
            { id: u.id },
          );
          if (res.data.success) {
            localStorage.removeItem("user");
            localStorage.removeItem("token");
            navigate("/");
          }
        } catch (e) {
          console.log(e);
        }
      }
    });
  };

  const exampleQueries = [
    "What is Mother Dairy's Food Safety and Quality Policy?",
    "What are the responsibilities of workers under the Health and Safety Policy?",
    "Does Mother Dairy allow child labour?",
  ];

  const quickActions = [
    {
      icon: "↗️",
      label: "Upload Documents",
      sub: "Add your files",
      // route:
    },

    {
      icon: "🤖",
      label: "Open AI Assistant",
      sub: "Ask anything instantly",
      route: "/chatbox",
    },
    {
      icon: "🕒",
      label: "Chat History",
      sub: "Review past AI answers",
      route: "/history",
    },
    {
      icon: "⚙️",
      label: "Settings",
      sub: "Your bookmarked files",
      route: "/mypdf",
    },
  ];

  const recommendedQuestions = [
    { q: "How many casual leaves do I have?", icon: "🌴" },
    { q: "What is the notice period?", icon: "📅" },
    { q: "Can I apply for maternity leave?", icon: "🤰" },
    { q: "What is the reimbursement process?", icon: "💰" },
  ];

  const handleSearch = () => {
    if (search.trim()) navigate("/chatbox");
  };
  const handleKey = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <div className="dashboard">
      <video
        className="bg-video"
        src="/galaxy.mp4"
        autoPlay
        loop
        muted
        playsInline
      />
      <div className="bg-overlay" />

      <nav className="navbar">
        <div className="nav-left">
          <h2>
            🧠 KNOW<span>AI</span>
          </h2>
        </div>
        <div className="nav-center">
          <h2>Knowledge Hub</h2>
        </div>
        <div className="nav-right">
          <h3>{user?.username}</h3>
          <div className="user-avatar" onClick={() => setShowMenu(!showMenu)}>
            {initials}
          </div>
          {showMenu && (
            <div className="profile-menu">
              <div className="menu-item">👤 Profile</div>

              <div className="menu-item logout" onClick={handleLogout}>
                🚪 Logout
              </div>
            </div>
          )}
        </div>
      </nav>

      <div className="body-container">
        {/* ── SIDEBAR ── */}
        <aside className="sidebar">
          <ul>
            {navItems.map(({ icon, label, active }) => (
              <li
                key={label}
                className={active ? "active" : ""}
                onClick={() => {
                  if (label === "Home") navigate("/home");
                  if (label === "Chat Box") navigate("/chatbox");
                  if (label === "History") navigate("/history");
                  if (label === "My PDF") navigate("/mypdf");
                }}
              >
                <span className="nav-icon">{icon}</span>
                {label}
              </li>
            ))}
          </ul>
        </aside>

        {/* ── MAIN ── */}
        <main className="content">
          {/* S1 — HERO */}
          <section className="hero-section">
            <div className="hero-text">
              <div className="content-badge">Knowledge Hub</div>
              <h1>
                Welcome back,{" "}
                <span className="highlight">
                  {user?.username || "Employee"}
                </span>
              </h1>
              <p>Access company knowledge instantly using AI</p>
            </div>
          </section>

          {/* S2 — SEARCH */}
          <section className="search-section glass-card">
            <div className="search-bar-wrap">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                className="search-input"
                placeholder="Search company documents or ask a question..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={handleKey}
              />
              <button className="search-btn" onClick={handleSearch}>
                ✨ Ask AI
              </button>
            </div>
            <div className="example-row">
              {exampleQueries.map((q, i) => (
                <button
                  className="example-chip"
                  key={i}
                  onClick={() => {
                    setSearch(q);
                    navigate("/chatbox");
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
          </section>

          {/* S3 — QUICK ACTIONS */}
          <section className="actions-grid">
            {quickActions.map((a, i) => (
              <div
                className="glass-card action-card"
                key={i}
                onClick={() => {
                  if (a.label === "Upload Documents") {
                    setShowUpload(true);
                  } else {
                    navigate(a.route);
                  }
                }}
              >
                <div className="action-icon">{a.icon}</div>
                <div className="action-label">{a.label}</div>
                <div className="action-sub">{a.sub}</div>
                <span className="action-arrow">→</span>
              </div>
            ))}
          </section>

          <div className="two-col-grid">
            <section className="col-main">
              <div className="section-header-row">
                <h3>Document Library</h3>
                <button className="link-btn" onClick={() => navigate("/mypdf")}>
                  View all →
                </button>
              </div>
              <div className="doc-grid">
                {documentLibrary.map((doc, i) => (
                  <div className="glass-card doc-card" key={i}>
                    <div className="doc-icon-wrap">📄</div>
                    <div className="doc-info">
                      <div className="doc-name">{doc.title}</div>
                      <div className="doc-meta">
                        Uploaded by {doc.uploaded_by}
                        {new Date(doc.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="doc-actions">
                      <button
                        className="doc-open-btn"
                        onClick={() =>
                          window.open(
                            `http://localhost:5000/${doc.file_url}`,
                            "_blank",
                          )
                        }
                      >
                        Open
                      </button>
                      <button className="doc-icon-btn" aria-label="Download">
                        ⬇
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Recommended Questions */}
            <aside className="col-side">
              <div className="glass-card side-card">
                <div className="section-header-row">
                  <h3>Ask AI</h3>
                  <span className="ai-live-badge">● Live</span>
                </div>
                <p className="side-hint">
                  Tap a question to get an instant AI answer.
                </p>
                <div className="question-list">
                  {recommendedQuestions.map(({ q, icon }, i) => (
                    <button
                      className="question-chip"
                      key={i}
                      onClick={() => navigate("/chatbox")}
                    >
                      <span className="q-icon">{icon}</span>
                      <span>{q}</span>
                      <span className="q-arrow">→</span>
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          </div>

          {showUpload && (
            <UploadModal
              onClose={() => setShowUpload(false)}
              onSuccess={fetchDocuments}
            />
          )}

          <footer className="dashboard-footer">
            Mother Dairy Knowledge Hub © 2026 — Powered by Gemini AI
          </footer>
        </main>
      </div>
    </div>
  );
}

export default Home;
