import { useState, useEffect, useMemo } from "react";
import axios from "axios";


function ChatLogs() {
  const [chats,   setChats]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");
  const [search,  setSearch]  = useState("");
  const [modal,   setModal]   = useState(null);   // selected chat object

  useEffect(() => { fetchChats(); }, []);

  const fetchChats = async () => {
    setLoading(true); setError("");
    try {
      const { data } = await axios.get("http://localhost:5000/api/chat/all");
            setChats(data.chats || []);
    } catch {
      setError("Failed to load chat logs. Please check the backend.");
    } finally {
      setLoading(false);
    }
  };

  /* ── Derived stats ── */
  const todayStr = new Date().toDateString();
  const stats = useMemo(() => ({
    total:   chats.length,
    users:   new Set(chats.map(c => c.user_id)).size,
    today:   chats.filter(c => new Date(c.created_at).toDateString() === todayStr).length,
  }), [chats]);

  /* ── Filtered rows ── */
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return chats;
    return chats.filter(c =>
      c.username?.toLowerCase().includes(q) ||
      c.question?.toLowerCase().includes(q)
    );
  }, [chats, search]);

  /* ── Helpers ── */
  const fmtDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" }) +
           "  " + d.toLocaleTimeString("en-IN", { hour:"2-digit", minute:"2-digit" });
  };

  const initials = (name) => name ? name.slice(0,2).toUpperCase() : "?";

  const truncate = (str, n) => str?.length > n ? str.slice(0, n) + "…" : str;

  /* ── Skeleton row ── */
  const SkeletonRow = () => (
    <tr className="cl-skeleton-row">
      {[60, 180, 80, 70].map((w, i) => (
        <td key={i}><div className="cl-sk" style={{ width: w }} /></td>
      ))}
    </tr>
  );

  return (
    <div className="cl-root">

      {/* ── Page header ── */}
      <div className="cl-page-header">
        <div>
          <div className="cl-eyebrow">💬 AI Query Intelligence</div>
          <h1 className="cl-title">Chat <span>Logs</span></h1>
          <p className="cl-sub">Monitor all employee queries and AI responses across the knowledge base.</p>
        </div>
        <div className="cl-header-right">
          <div className="cl-search-wrap">
            <span className="cl-search-ico">🔍</span>
            <input
              className="cl-search"
              placeholder="Search by user or question…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button className="cl-search-clear" onClick={() => setSearch("")}>✕</button>
            )}
          </div>
          <button className="cl-refresh" onClick={fetchChats} title="Refresh">↺ Refresh</button>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <div className="cl-stats">
        <div className="cl-stat cl-stat--blue">
          <div className="cl-stat-icon">💬</div>
          <div>
            <p className="cl-stat-label">Total Chats</p>
            <p className="cl-stat-val">{loading ? "—" : stats.total.toLocaleString()}</p>
            <p className="cl-stat-hint">All time queries</p>
          </div>
          <div className="cl-stat-glow" />
        </div>
        <div className="cl-stat cl-stat--purple">
          <div className="cl-stat-icon">👥</div>
          <div>
            <p className="cl-stat-label">Unique Users</p>
            <p className="cl-stat-val">{loading ? "—" : stats.users}</p>
            <p className="cl-stat-hint">Distinct employees</p>
          </div>
          <div className="cl-stat-glow" />
        </div>
        <div className="cl-stat cl-stat--green">
          <div className="cl-stat-icon">📅</div>
          <div>
            <p className="cl-stat-label">Today's Chats</p>
            <p className="cl-stat-val">{loading ? "—" : stats.today}</p>
            <p className="cl-stat-hint">Queries today</p>
          </div>
          <div className="cl-stat-glow" />
        </div>
        <div className="cl-stat cl-stat--amber">
          <div className="cl-stat-icon">🤖</div>
          <div>
            <p className="cl-stat-label">AI Usage</p>
            <p className="cl-stat-val cl-online">● Active</p>
            <p className="cl-stat-hint">Gemini + FAISS</p>
          </div>
          <div className="cl-stat-glow" />
        </div>
      </div>

      {/* ── Error ── */}
      {error && (
        <div className="cl-error">
          <span>⚠️</span>
          <div>
            <p className="cl-error-title">Could not load chat logs</p>
            <p className="cl-error-sub">{error}</p>
          </div>
          <button className="cl-retry" onClick={fetchChats}>↺ Retry</button>
        </div>
      )}

      {/* ── Table card ── */}
      {!error && (
        <div className="cl-table-card">
          <div className="cl-table-header">
            <div className="cl-table-title">
              <span>📋</span>
              <div>
                <p className="cl-table-name">Query Logs</p>
                <p className="cl-table-count">
                  {loading ? "Loading…" : `${filtered.length} of ${chats.length} entries`}
                </p>
              </div>
            </div>
          </div>

          <div className="cl-table-wrap">
            <table className="cl-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>User</th>
                  <th>Question</th>
                  <th>Date & Time</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading
                  ? [...Array(6)].map((_, i) => <SkeletonRow key={i} />)
                  : filtered.length === 0
                  ? (
                    <tr>
                      <td colSpan={5}>
                        <div className="cl-empty">
                          <span>🔍</span>
                          <p>{search ? `No results for "${search}"` : "No chat logs found."}</p>
                          {search && <button className="cl-retry" onClick={() => setSearch("")}>Clear Search</button>}
                        </div>
                      </td>
                    </tr>
                  )
                  : filtered.map((c, i) => (
                    <tr key={c.id} className="cl-row" onClick={() => setModal(c)}>
                      <td className="cl-td-num">{i + 1}</td>
                      <td>
                        <div className="cl-user-cell">
                          <div className="cl-avatar">{initials(c.username)}</div>
                          <div>
                            <p className="cl-username">{c.username}</p>
                            <p className="cl-uid">ID #{c.user_id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="cl-td-q">{truncate(c.question, 72)}</td>
                      <td className="cl-td-date">{fmtDate(c.created_at)}</td>
                      <td>
                        <button
                          className="cl-view-btn"
                          onClick={(e) => { e.stopPropagation(); setModal(c); }}
                        >
                          View →
                        </button>
                      </td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Modal ── */}
      {modal && (
        <div className="cl-modal-backdrop" onClick={() => setModal(null)}>
          <div className="cl-modal" onClick={e => e.stopPropagation()}>

            <button className="cl-modal-close" onClick={() => setModal(null)}>✕</button>

            <div className="cl-modal-head">
              <div className="cl-modal-avatar">{initials(modal.username)}</div>
              <div>
                <p className="cl-modal-username">{modal.username}</p>
                <p className="cl-modal-meta">User ID #{modal.user_id} · {fmtDate(modal.created_at)}</p>
              </div>
              <div className="cl-modal-badge">Chat #{modal.id}</div>
            </div>

            <div className="cl-modal-section">
              <p className="cl-modal-section-label">🙋 Employee Question</p>
              <div className="cl-modal-q-box">{modal.question}</div>
            </div>

            <div className="cl-modal-section">
              <p className="cl-modal-section-label">🤖 KnowAI Answer</p>
              <div className="cl-modal-a-box">{modal.answer}</div>
            </div>

            <div className="cl-modal-footer">
              <span className="cl-modal-ts">⏱ {fmtDate(modal.created_at)}</span>
              <span className="cl-modal-powered">Powered by Gemini · FAISS · LangChain</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default ChatLogs;
