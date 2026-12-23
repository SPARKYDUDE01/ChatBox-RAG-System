import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./admin.css";
import AnalyticsSection from "./AnalyticsSection";
import { useState, useRef, useEffect } from "react";
const PIPELINE_STAGES = [
  { key: "uploaded", label: "Uploaded", icon: "📄", color: "#63b3ed" },
  { key: "extracted", label: "Extracted", icon: "📚", color: "#76e3ea" },
  { key: "chunking", label: "Chunked", icon: "✂️", color: "#9f7aea" },
  { key: "embedding", label: "Embedded", icon: "🧠", color: "#f6ad55" },
  { key: "indexing", label: "Indexed", icon: "🗄️", color: "#68d391" },
  { key: "ready", label: "AI Ready", icon: "✅", color: "#48c78e" },
];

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

function StatusBadge({ status }) {
  const map = {
    ready: { label: "AI Ready", cls: "status-ready" },
    indexing: { label: "Indexing", cls: "status-indexing" },
    embedding: { label: "Embedding", cls: "status-embedding" },
    chunking: { label: "Chunking", cls: "status-chunking" },
    extracted: { label: "Extracted", cls: "status-extracted" },
    uploaded: { label: "Uploaded", cls: "status-uploaded" },
  };
  const s = map[status] || map.uploaded;
  return <span className={`status-badge ${s.cls}`}>{s.label}</span>;
}

function UploadZone() {
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const inputRef = useRef();

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f && f.type === "application/pdf") {
      setFile(f);
      setDone(false);
      setProgress(0);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    try {
      setUploading(true);

      const formData = new FormData();

      formData.append("pdf", file);

      const response = await axios.post(
        "http://localhost:5000/api/document/upload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },

          onUploadProgress: (event) => {
            const percent = Math.round((event.loaded * 100) / event.total);

            setProgress(percent);
          },
        },
      );

      console.log(response.data);

      setDone(true);

      alert("PDF Uploaded Successfully");
    } catch (error) {
      console.log(error);

      alert("Upload Failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-card glass-card">
      <div className="card-header">
        <span className="card-icon">⬆️</span>
        <div>
          <h3>Upload Document</h3>
          <p className="card-sub">
            PDF only · Max 50 MB · Stored in Local Storage → FastAPI Pipeline
          </p>
        </div>
      </div>

      <div
        className={`drop-zone ${dragging ? "dragging" : ""} ${file ? "has-file" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf"
          style={{ display: "none" }}
          onChange={(e) => {
            setFile(e.target.files[0]);
            setDone(false);
            setProgress(0);
          }}
        />
        {file ? (
          <div className="file-preview">
            <span className="file-icon">📄</span>
            <div className="file-meta">
              <p className="file-name">{file.name}</p>
              <p className="file-size">
                {(file.size / 1024 / 1024).toFixed(2)} MB · PDF · Ready to
                Upload
              </p>
            </div>
            <button
              className="remove-file"
              onClick={(e) => {
                e.stopPropagation();
                setFile(null);
                setDone(false);
                setProgress(0);
              }}
            >
              ✕
            </button>
          </div>
        ) : (
          <div className="drop-placeholder">
            <div className="drop-icon">☁️</div>
            <p className="drop-title">Drag & drop PDF here</p>
            <p className="drop-sub">or click to browse · PDF only</p>
          </div>
        )}
      </div>

      {(uploading || (done && progress === 100)) && (
        <div className="upload-progress-wrap">
          <div className="upload-progress-bar">
            <div
              className="upload-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="upload-progress-label">{Math.round(progress)}%</span>
        </div>
      )}

      {done ? (
        <div className="upload-success">
          ✅ Uploaded to GCS · FastAPI pipeline initiated · Chunking started
        </div>
      ) : (
        <button
          className={`upload-btn ${uploading ? "loading" : ""}`}
          onClick={handleUpload}
          disabled={!file || uploading}
        >
          {uploading ? (
            <>
              <span className="spinner" />
              Processing…
            </>
          ) : (
            <>⬆️ Upload & Process Document</>
          )}
        </button>
      )}

      <div className="pipeline-preview">
        {PIPELINE_STAGES.map((s, i) => (
          <div key={s.key} className="pipe-step">
            <div
              className="pipe-dot"
              style={{ background: s.color, boxShadow: `0 0 8px ${s.color}55` }}
            />
            <span className="pipe-label">
              {s.icon} {s.label}
            </span>
            {i < PIPELINE_STAGES.length - 1 && (
              <span className="pipe-arrow">→</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function PipelineVisual({ doc }) {
  const stageOrder = [
    "uploaded",
    "extracted",
    "chunking",
    "embedding",
    "indexing",
    "ready",
  ];
  const currentIdx = stageOrder.indexOf(doc.status);
  return (
    <div className="vert-pipeline">
      {PIPELINE_STAGES.map((s, i) => {
        const done = i <= currentIdx;
        const active = i === currentIdx;
        return (
          <div key={s.key} className="vert-stage">
            <div
              className={`vert-dot ${done ? "vdone" : ""} ${active ? "vactive" : ""}`}
              style={
                done
                  ? { background: s.color, boxShadow: `0 0 10px ${s.color}77` }
                  : {}
              }
            />
            {i < PIPELINE_STAGES.length - 1 && (
              <div
                className={`vert-line ${done ? "vdone" : ""}`}
                style={
                  done
                    ? {
                        background: `linear-gradient(180deg,${s.color},${PIPELINE_STAGES[i + 1].color})`,
                      }
                    : {}
                }
              />
            )}
          </div>
        );
      })}
    </div>
  );
}


function AdminDashboard() {
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedDoc, setExpandedDoc] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [stats, setStats] = useState({
    totalDocuments: 0,
    totalQueries: 0,
    activeUsers: 0,
    storageUsed: "0 MB",
  });

  const [analytics, setAnalytics] = useState({
    topDocs: [],
    topUsers: [],
  });

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/chat/analytics")
      .then((res) => {
        setAnalytics(res.data.analytics);
      })
      .catch(console.log);
  }, []);

  const STATS = [
  {
    label: "TOTAL DOCUMENTS",
    value: stats.totalDocuments,
    delta: `${stats.totalDocuments} uploaded`,
    color: "blue",
    icon: "📄",
  },

  {
    label: "TOTAL QUERIES",
    value: stats.totalQueries,
    delta: "Questions asked to KnowAI",
    color: "green",
    icon: "💬",
  },

  {
    label: "ACTIVE USERS",
    value: stats.activeUsers,
    delta: "Currently online employees",
    color: "yellow",
    icon: "👥",
  },

  {
    label: "STORAGE USED",
    value: stats.storageUsed,
    delta: "PDF Upload Storage",
    color: "purple",
    icon: "💾",
  },
];



  const fetchDocuments = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/document/all",
      );

      const formattedDocs = response.data.documents.map((doc) => ({
        id: doc.id,
        name: doc.title,
        dept: "General",
        date: doc.created_at,
        size: "Unknown",
        pages: 0,
        chunks: 0,
        status: "uploaded",
        uploaded_by: doc.uploaded_by,
        file_url: doc.file_url,
      }));

      setDocuments(formattedDocs);
      console.log("Documents Loaded:", formattedDocs);

      setStats({ totalDocuments: formattedDocs.length });
    } catch (error) {
      console.log(error);
    }
  };

  const fetchDashboardStats = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/dashboard/dashboard",
      );

      if (response.data.success) {
        setStats(response.data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchDocuments();

    fetchDashboardStats();
  }, []);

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
          <div className="welcome-banner glass-card">
            <div className="welcome-text">
              <h2 className="welcome-title">
                Knowledge base is <span>active</span>
              </h2>
              <p className="welcome-sub">
                FastAPI · LangChain · Sentence Transformers · FAISS · Gemini ·
                Local Storage
              </p>
            </div>
          </div>

          <div className="stats-grid">
            {STATS.map((s) => (
              <div
                key={s.label}
                className={`stat-card glass-card accent-${s.color}`}
              >
                <div className="stat-icon">{s.icon}</div>
                <div className="stat-body">
                  <p className="stat-label">{s.label}</p>
                  <p className="stat-value">{s.value}</p>
                  <p className="stat-delta">{s.delta}</p>
                </div>
                <div className="stat-bg-glow" />
              </div>
            ))}
          </div>

          <div className="two-col">
            <UploadZone />

            <div className="activity-card glass-card">
              <div className="card-header">
                <span className="card-icon">🕐</span>
                <div>
                  <h3>Recent Uploads</h3>
                  <p className="card-sub">
                    Latest documents entering the pipeline
                  </p>
                </div>
              </div>
              <div className="activity-list">
                {documents.slice(0, 5).map((u, index) => (
                  <div key={index} className="activity-item">
                    <div className="activity-icon-wrap color-blue">📄</div>
                    <div className="activity-body">
                      <p className="activity-action">{u.name}</p>
                      <p className="activity-time">
                        {" "}
                        {new Date(u.date).toLocaleString()}
                      </p>
                    </div>
                    <StatusBadge status={u.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <AnalyticsSection analytics={analytics} />
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
