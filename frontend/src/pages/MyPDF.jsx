import { useState, useEffect } from "react";
import axios from "axios";

function MyPDF() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [deleted, setDeleted] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchDocs();
  }, []);

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const fetchDocs = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await axios.get(
        `http://localhost:5000/api/document/user/${user.id}`,
      );
      setDocs(data.documents || []);
    } catch {
      setError(
        "Failed to load documents. Please check the backend and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id) => {
    setDeleted((prev) => [...prev, id]);
  };

  const visible = docs
    .filter((doc) => !deleted.includes(doc.id))
    .filter((doc) => {
      if (filter === "all") return true;

      if (filter === "company") return doc.visibility === "company";

      if (filter === "private") return doc.visibility === "private";

      return true;
    })
    .filter((doc) => doc.title.toLowerCase().includes(search.toLowerCase()));
  const totalShown = visible.length;

  const companyCount = docs.filter((d) => d.visibility === "company").length;

  const privateCount = docs.filter((d) => d.visibility === "private").length;

  // ── Helpers ──────────────────────────────────────────────
  const getCategory = (name) => {
    const n = name.toLowerCase();
    if (n.includes("hr") || n.includes("human"))
      return { label: "Human Resources", color: "blue" };
    if (n.includes("safety") || n.includes("manual"))
      return { label: "Safety", color: "amber" };
    if (n.includes("leave") || n.includes("policy"))
      return { label: "Policy", color: "purple" };
    if (n.includes("handbook") || n.includes("emp"))
      return { label: "Onboarding", color: "green" };
    if (n.includes("sop") || n.includes("process"))
      return { label: "SOP", color: "teal" };
    if (n.includes("finance") || n.includes("reimb"))
      return { label: "Finance", color: "amber" };
    return { label: "Document", color: "blue" };
  };

  const getSize = (name) => {
    // deterministic fake size from filename length so it's consistent
    const kb = ((name.length * 137 + 800) % 9000) + 500;
    return kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
  };

  const getDate = (index) => {
    const dates = [
      "12 May 2026",
      "02 Apr 2026",
      "21 Mar 2026",
      "15 Jan 2026",
      "08 Jun 2026",
      "30 Nov 2025",
    ];
    return dates[index % dates.length];
  };

  // ── Skeleton ──────────────────────────────────────────────
  if (loading)
    return (
      <div className="mp-root">
        <div className="mp-header">
          <div>
            <div className="sk-line sk-title" />
            <div className="sk-line sk-sub" />
          </div>
          <div className="sk-searchbar" />
        </div>
        <div className="mp-grid">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="mp-card skeleton">
              <div className="sk-icon" />
              <div className="sk-line sk-name" />
              <div className="sk-line sk-meta" />
              <div className="sk-actions" />
            </div>
          ))}
        </div>
      </div>
    );

  // ── Error ──────────────────────────────────────────────────
  if (error)
    return (
      <div className="mp-root">
        <div className="mp-error-state">
          <span className="mp-error-icon">⚠️</span>
          <h3>Something went wrong</h3>
          <p>{error}</p>
          <button className="mp-retry-btn" onClick={fetchDocs}>
            ↺ Retry
          </button>
        </div>
      </div>
    );

  return (
    <div className="mp-root">
      {/* ── Header ── */}
      <div className="mp-header">
        <div className="mp-header-text">
          <div className="mp-badge">📁 Document Library</div>
          <h1 className="mp-title">
            My <span className="mp-title-accent">PDFs</span>
          </h1>
          <p className="mp-subtitle">
            {totalShown} document{totalShown !== 1 ? "s" : ""} available in your
            knowledge base
          </p>
        </div>

        <div className="mp-header-right">
          <div className="mp-searchbox">
            <span className="mp-search-icon">🔍</span>
            <input
              className="mp-search-input"
              placeholder="Search documents…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button className="mp-search-clear" onClick={() => setSearch("")}>
                ✕
              </button>
            )}

          </div>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="pdf-filter"
            >
              <option value="all">All Documents ({docs.length})</option>

              <option value="company">
                Company Documents ({companyCount})
              </option>

              <option value="private">My Documents ({privateCount})</option>
            </select>
        </div>
      </div>

      {/* ── Stats strip ── */}
      <div className="mp-stats-strip">
        <div className="mp-stat">
          <span className="mp-stat-val">{totalShown}</span>
          <span className="mp-stat-label">Total Documents</span>
        </div>
        <div className="mp-stat-divider" />
        <div className="mp-stat">
          <span className="mp-stat-val mp-stat-green">
            {docs.filter((n) => !deleted.includes(n)).length}
          </span>
          <span className="mp-stat-label">Indexed in FAISS</span>
        </div>
        <div className="mp-stat-divider" />
        <div className="mp-stat">
          <span className="mp-stat-val mp-stat-purple">{deleted.length}</span>
          <span className="mp-stat-label">Removed</span>
        </div>
        <div className="mp-stat-divider" />
        <div className="mp-stat">
          <div className="mp-ai-dot" />
          <span className="mp-stat-label mp-stat-online">AI Search Ready</span>
        </div>
      </div>

      {/* ── Empty state (search no match) ── */}
      {visible.length === 0 && search && (
        <div className="mp-empty-state">
          <span className="mp-empty-icon">🔍</span>
          <h3>No results for "{search}"</h3>
          <p>Try a different filename or clear the search.</p>
          <button className="mp-retry-btn" onClick={() => setSearch("")}>
            Clear Search
          </button>
        </div>
      )}

      {/* ── Empty state (no docs at all) ── */}
      {visible.length === 0 && !search && (
        <div className="mp-empty-state">
          <span className="mp-empty-icon">📭</span>
          <h3>No documents yet</h3>
          <p>Upload a PDF from the admin panel to get started.</p>
        </div>
      )}

      {/* ── Card Grid ── */}
      {visible.length > 0 && (
        <div className="mp-grid">
          {visible.map((doc, i) => {
            const cat = getCategory(doc.title);
            const size = getSize(doc.title);
            const date = getDate(i);
            return (
              <div
                key={doc.id}
                className={`mp-card mp-card-accent-${cat.color}`}
              >
                {/* Top row: icon + category badge */}
                <div className="mp-card-top">
                  <div className={`mp-pdf-icon-wrap bg-${cat.color}`}>
                    <span className="mp-pdf-icon">📄</span>
                  </div>
                  <span className={`mp-cat-badge badge-${cat.color}`}>
                    {cat.label}
                  </span>
                </div>

                {/* Filename */}
                <h4 className="mp-card-name" title={doc.title}>
                  {doc.title}
                </h4>

                {/* Meta */}
                <div className="mp-card-meta">
                  <span>💾 {size}</span>
                  <span>📅 {date}</span>
                </div>

                {/* FAISS indexed indicator */}
                <div className="mp-indexed-row">
                  <div className="mp-indexed-dot" />
                  <span>Indexed in FAISS</span>
                </div>

                {/* Actions */}
                <div className="mp-card-actions">
                  <button
                    className="mp-btn-open"
                    onClick={() =>
                      window.open(
                        `http://localhost:5000/${doc.file_url.replace(/\\/g, "/")}`,
                        "_blank",
                      )
                    }
                  >
                    👁 Open
                  </button>

                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Footer ── */}
      <div className="mp-footer">
        Mother Dairy Knowledge Hub · {totalShown} documents indexed · Powered by
        Gemini AI
      </div>
    </div>
  );
}

export default MyPDF;
