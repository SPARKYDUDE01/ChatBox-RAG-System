import { useState, useEffect, useMemo, useRef } from "react";
import axios from "axios";

/* ══════════════════════════   HELPERS ══════════════════════════ */
const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const fmtTime = (iso) => {
  const d = new Date(iso);
  return (
    d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) +
    " · " +
    d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
  );
};

const initials = (name) =>
  name
    ?.split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "??";

const avatarGradient = (name) => {
  const g = [
    ["#63b3ed", "#3182ce"],
    ["#b794f4", "#805ad5"],
    ["#48c78e", "#2f855a"],
    ["#f6ad55", "#c05621"],
    ["#fc8181", "#c53030"],
  ];
  const i = (name?.charCodeAt(0) || 0) % g.length;
  return `linear-gradient(135deg,${g[i][0]},${g[i][1]})`;
};

const parseMB = (sizeStr) => parseFloat(sizeStr?.replace(/[^0-9.]/g, "") || 0);

/* ── Status badge ── */
const StatusBadge = ({ status }) => {
  const map = {
    indexed: { cls: "dm-s-indexed", label: "● Indexed" },
    processing: { cls: "dm-s-processing", label: "◌ Processing" },
    pending: { cls: "dm-s-pending", label: "○ Pending" },
    error: { cls: "dm-s-error", label: "✕ Error" },
  };
  const s = map[status?.toLowerCase()] || map.indexed;
  return <span className={`dm-status ${s.cls}`}>{s.label}</span>;
};

/* ── Visibility badge ── */
const VisBadge = ({ vis }) =>
  vis === "private" ? (
    <span className="dm-vis dm-vis--private">🔒 Private</span>
  ) : (
    <span className="dm-vis dm-vis--company">🏢 Company</span>
  );

/* ── Skeleton row ── */
const SkRow = () => (
  <tr className="dm-sk-row">
    {[150, 90, 80, 70, 55, 45, 80, 100].map((w, i) => (
      <td key={i}>
        <div className="dm-sk" style={{ width: w }} />
      </td>
    ))}
  </tr>
);

/* ══════════════════════════   VIEW MODAL ══════════════════════════ */
function ViewModal({ doc, onClose }) {
  if (!doc) return null;
  return (
    <div className="dm-backdrop" onClick={onClose}>
      <div className="dm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="dm-modal-orb dm-modal-orb--tl" />
        <div className="dm-modal-orb dm-modal-orb--br" />
        <button className="dm-modal-x" onClick={onClose}>
          ✕
        </button>
        {/* Icon + name */}
        <div className="dm-modal-head">
          <div className="dm-modal-ico">📄</div>
          <div>
            <h2 className="dm-modal-docname">{doc.title}</h2>
            <p className="dm-modal-id">Document #{doc.id}</p>
          </div>
          <StatusBadge status={doc.status} />
        </div>
        {/* Info grid */}
        <div className="dm-modal-grid">
          {[
            { label: "Uploaded By", val: doc.uploaded_by },
            { label: "Upload Date", val: fmtDate(doc.created_at) },
            {
              label: "Visibility",
              val: doc.visibility === "private" ? "🔒 Private" : "🏢 Company",
            },
            {
              label: "Index Status",
              val: doc.status?.charAt(0).toUpperCase() + doc.status?.slice(1),
            },
            { label: "Total Queries", val: `${doc.total_queries} queries` },
          ].map(({ label, val }) => (
            <div key={label} className="dm-modal-field">
              <p className="dm-modal-field-lbl">{label}</p>
              <p className="dm-modal-field-val">{val}</p>
            </div>
          ))}
        </div>
        {/* Preview area */}
        <div className="dm-preview-area">
          <p className="dm-preview-label">📄 Document Preview</p>
          <div className="dm-preview-placeholder">
            <span>📄</span>
            <p>Preview not available in this view.</p>
            <p className="dm-preview-sub">
              Download the file to view full content.
            </p>
          </div>
        </div>
        {/* Footer */}
        <div className="dm-modal-footer">
          <button
            className="dm-modal-dl-btn"
            onClick={() =>
              window.open(`http://localhost:5000/${doc.file_url}`, "_blank")
            }
          >
            ⬇ Download PDF
          </button>
          <button className="dm-modal-close-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════   DELETE CONFIRM ══════════════════════════ */
function DeleteModal({ doc, onConfirm, onClose }) {
  const deleteDocument = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this document?",
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost:5000/api/document/${id}`);

      fetchDocuments();
    } catch (err) {
      console.log(err);

      alert("Failed to delete document");
    }
  };
  if (!doc) return null;
  return (
    <div className="dm-backdrop" onClick={onClose}>
      <div className="dm-confirm" onClick={(e) => e.stopPropagation()}>
        <span className="dm-confirm-ico">🗑️</span>
        <h3>Delete Document?</h3>
        <p>
          <strong>{doc.title}</strong> will be permanently removed from the
          knowledge base and FAISS index.
        </p>
        <div className="dm-confirm-actions">
          <button className="dm-confirm-cancel" onClick={onClose}>
            Cancel
          </button>
          <button
            className="dm-confirm-delete"
            onClick={() => onConfirm(doc.id)}
          >
            Yes, Delete
          </button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════   DETAIL SIDE PANEL ══════════════════════════ */
function DetailPanel({ doc, onClose }) {
  if (!doc) return null;
  return (
    <div className="dm-panel">
      <div className="dm-panel-head">
        <div className="dm-panel-ico">📄</div>
        <div>
          <p className="dm-panel-name">{doc.title}</p>{" "}
          <p className="dm-panel-sub">Document #{doc.id}</p>
        </div>
        <button className="dm-panel-close" onClick={onClose}>
          ✕
        </button>
      </div>
      <div className="dm-panel-section">
        <p className="dm-panel-section-title">Document Information</p>
        {[
          ["Filename", doc.title],
          ["Uploader", doc.uploaded_by],
          [
            "Visibility",
            doc.visibility === "private" ? "🔒 Private" : "🏢 Company",
          ],
          ["Upload Date", fmtDate(doc.created_at)],

          ["Index Status", doc.status],
        ].map(([k, v]) => (
          <div key={k} className="dm-panel-row">
            <span className="dm-panel-key">{k}</span>
            <span className="dm-panel-val">{v}</span>
          </div>
        ))}
      </div>
      <div className="dm-panel-section">
        <p className="dm-panel-section-title">Document Usage</p>
        <div className="dm-panel-usage">
          <div className="dm-usage-stat">
            <p className="dm-usage-val">{doc.total_queries}</p>
            <p className="dm-usage-lbl">Total Queries</p>
          </div>
          <div className="dm-usage-divider" />
          <div className="dm-usage-stat"></div>
        </div>
        <div className="dm-panel-last-q">
          <p className="dm-panel-key">Last Question Asked</p>
          <p className="dm-panel-q-text">
            {doc.last_question || "No queries yet"}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════   MAIN PAGE ══════════════════════════ */
export default function Documents() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [visFilter, setVisFilter] = useState("all");
  const [sort, setSort] = useState("latest");
  const [viewDoc, setViewDoc] = useState(null);
  const [deleteDoc, setDeleteDoc] = useState(null);
  const [selected, setSelected] = useState(null);

  const fetchDocs = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(
        "http://localhost:5000/api/document/admin-documents",
      );
      if (res.data.success) {
        setDocs(
          res.data.documents.map((d) => ({
            id: d.id,
            title: d.title,
            uploaded_by: d.uploaded_by,
            created_at: d.created_at,
            visibility: d.visibility || "company",

            status: d.status || "indexed",
            total_queries: d.total_queries || 0,

            file_url: d.file_url,
          })),
        );
      }
    } catch {
      // fallback to mock
      setDocs(MOCK);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/document/${id}`);
    } catch {}
    setDocs((prev) => prev.filter((d) => d.id !== id));
    setDeleteDoc(null);
    if (selected?.id === id) setSelected(null);
  };

  /* ── Stats ── */
  const stats = useMemo(
    () => ({
      total: docs.length,
      company: docs.filter((d) => d.visibility === "company").length,
      private: docs.filter((d) => d.visibility === "private").length,
    }),
    [docs],
  );

  /* ── Filtered + sorted ── */
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    let list = docs.filter(
      (d) =>
        (!q ||
          d.title?.toLowerCase().includes(q) ||
          d.uploaded_by?.toLowerCase().includes(q) ||
          d.visibility?.toLowerCase().includes(q)) &&
        (visFilter === "all" || d.visibility === visFilter),
    );

    if (sort === "latest")
      list = [...list].sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at),
      );
    if (sort === "oldest")
      list = [...list].sort(
        (a, b) => new Date(a.created_at) - new Date(b.created_at),
      );
    if (sort === "accessed")
      list = [...list].sort((a, b) => b.total_queries - a.total_queries);
    if (sort === "size")
      list = [...list].sort((a, b) => parseMB(b.size) - parseMB(a.size));
    return list;
  }, [docs, search, visFilter, sort]);

  const hasSidepanel = !!selected;

  return (
    <div className="dm-root">
      {/* ── Page header ── */}
      <div className="dm-header">
        <div>
          <div className="dm-eyebrow">📄 Document Management</div>
          <h1 className="dm-title">
            Documents <span>Repository</span>
          </h1>
          <p className="dm-subtitle">
            Manage company knowledge base documents, monitor uploads, and
            control document access.
          </p>
        </div>
        <button className="dm-refresh-btn" onClick={fetchDocs} title="Refresh">
          ↺ Refresh
        </button>
      </div>

      {/* ── Stats ── */}
      <div className="dm-stats">
        {[
          {
            icon: "📄",
            label: "Total Documents",
            val: stats.total,
            hint: "All uploads",
            color: "blue",
          },
          {
            icon: "🏢",
            label: "Company Documents",
            val: stats.company,
            hint: "Shared access",
            color: "purple",
          },
          {
            icon: "🔒",
            label: "Private Documents",
            val: stats.private,
            hint: "Employee-owned",
            color: "green",
          },
        ].map((s) => (
          <div key={s.label} className={`dm-stat dm-glass dm-stat--${s.color}`}>
            <div className="dm-stat-icon">{s.icon}</div>
            <div>
              <p className="dm-stat-label">{s.label}</p>
              <p className="dm-stat-val">{loading ? "—" : s.val}</p>
              <p className="dm-stat-hint">{s.hint}</p>
            </div>
            <div className="dm-stat-glow" />
          </div>
        ))}
      </div>

      {/* ── Search + filters ── */}
      <div className="dm-filters dm-glass">
        <div className="dm-search-wrap">
          <span className="dm-search-ico">🔍</span>
          <input
            className="dm-search"
            placeholder="Search by filename, uploader, or visibility…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="dm-search-clear" onClick={() => setSearch("")}>
              ✕
            </button>
          )}
        </div>

        <div className="dm-filter-group">
          <label className="dm-filter-lbl">Visibility</label>
          <select
            className="dm-select"
            value={visFilter}
            onChange={(e) => setVisFilter(e.target.value)}
          >
            <option value="all">All Documents</option>
            <option value="company">Company</option>
            <option value="private">Private</option>
          </select>
        </div>

        <div className="dm-filter-group">
          <label className="dm-filter-lbl">Sort By</label>
          <select
            className="dm-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="latest">Latest First</option>
            <option value="oldest">Oldest First</option>
            <option value="accessed">Most Accessed</option>
            <option value="size">Largest Size</option>
          </select>
        </div>

        <div className="dm-filter-count">
          {loading
            ? "Loading…"
            : `${filtered.length} of ${docs.length} documents`}
        </div>
      </div>

      {/* ── Error ── */}
      {error && (
        <div className="dm-error">
          <span>⚠️</span>
          <div>
            <p className="dm-error-title">Could not load documents</p>
            <p className="dm-error-sub">{error}</p>
          </div>
          <button className="dm-retry" onClick={fetchDocs}>
            ↺ Retry
          </button>
        </div>
      )}

      {/* ── Main area: table + side panel ── */}
      <div
        className={`dm-workspace ${hasSidepanel ? "dm-workspace--split" : ""}`}
      >
        {/* Table */}
        <div className="dm-table-card dm-glass">
          <div className="dm-table-top">
            <div className="dm-table-title-row">
              <span className="dm-table-ico">📁</span>
              <div>
                <p className="dm-table-name">Document Registry</p>
                <p className="dm-table-count">
                  {loading ? "Loading…" : `${filtered.length} documents`}
                </p>
              </div>
            </div>
          </div>

          <div className="dm-table-scroll">
            <table className="dm-table">
              <thead>
                <tr>
                  <th>Document</th>
                  <th>Uploaded By</th>
                  <th>Upload Date</th>
                  <th>Visibility</th>

                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(6)].map((_, i) => <SkRow key={i} />)
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8}>
                      <div className="dm-empty">
                        <div className="dm-empty-orb" />
                        <span className="dm-empty-ico">📭</span>
                        <h3>
                          {search || visFilter !== "all"
                            ? "No results found"
                            : "No documents uploaded yet"}
                        </h3>
                        <p>
                          {search || visFilter !== "all"
                            ? "Try adjusting your search or filters."
                            : "Upload a PDF to start building your knowledge base."}
                        </p>
                        {(search || visFilter !== "all") && (
                          <button
                            className="dm-retry"
                            onClick={() => {
                              setSearch("");
                              setVisFilter("all");
                            }}
                          >
                            Reset Filters
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filtered.map((doc) => (
                    <tr
                      key={doc.id}
                      className={`dm-row ${selected?.id === doc.id ? "dm-row--selected" : ""}`}
                      onClick={() =>
                        setSelected((prev) =>
                          prev?.id === doc.id ? null : doc,
                        )
                      }
                    >
                      <td>
                        <div className="dm-doc-cell">
                          <div className="dm-doc-badge">📄</div>
                          <div>
                            <p className="dm-doc-name">{doc.title}</p>
                            <p className="dm-doc-id">ID #{doc.id}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="dm-uploader-cell">
                          <div
                            className="dm-uploader-av"
                            style={{
                              background: avatarGradient(doc.uploaded_by),
                            }}
                          >
                            {initials(doc.uploaded_by)}
                          </div>
                          <span className="dm-uploader-name">
                            {doc.uploaded_by}
                          </span>
                        </div>
                      </td>
                      <td className="dm-td-muted">{fmtDate(doc.created_at)}</td>
                      <td>
                        <VisBadge vis={doc.visibility} />
                      </td>

                      <td>
                        <StatusBadge status={doc.status} />
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <div className="dm-actions">
                          <button
                            className="dm-act dm-act--view"
                            onClick={() => setViewDoc(doc)}
                            title="View"
                          >
                            👁
                          </button>
                          <button
                            className="dm-act dm-act--dl"
                            onClick={() =>
                              window.open(
                                `http://localhost:5000/${doc.file_url}`,
                                "_blank",
                              )
                            }
                            title="Download"
                          >
                            ⬇
                          </button>
                          <button
                            className="dm-act dm-act--del"
                            onClick={() => setDeleteDoc(doc)}
                            title="Delete"
                          >
                            🗑
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Side panel */}
        {hasSidepanel && (
          <DetailPanel doc={selected} onClose={() => setSelected(null)} />
        )}
      </div>

      {/* ── Modals ── */}
      {viewDoc && <ViewModal doc={viewDoc} onClose={() => setViewDoc(null)} />}
      {deleteDoc && (
        <DeleteModal
          doc={deleteDoc}
          onConfirm={handleDelete}
          onClose={() => setDeleteDoc(null)}
        />
      )}
    </div>
  );
}
