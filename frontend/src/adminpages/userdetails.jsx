import { useState, useMemo, useEffect } from "react";
import axios from "axios";
function getInitials(name = "") {
  return name
    .split(" ")
    .map((w) => w[0] || "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function fmtDate(iso) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function avatarColor(id) {
  const palette = [
    "#63b3ed",
    "#b794f4",
    "#68d391",
    "#f6ad55",
    "#fc8181",
    "#76e4f7",
    "#d6bcfa",
    "#9ae6b4",
    "#fbd38d",
    "#feb2b2",
  ];
  const idx = Number(id) % palette.length;
  return palette[idx];
}

function StatCard({ icon, label, value, accent }) {
  return (
    <div className={`ud-stat-card ud-stat--${accent}`}>
      <div className="ud-stat-icon">{icon}</div>
      <div className="ud-stat-body">
        <span className="ud-stat-value">{value}</span>
        <span className="ud-stat-label">{label}</span>
      </div>
      <div className="ud-stat-glow" />
    </div>
  );
}

function SkeletonRow() {
  return (
    <tr className="ud-skeleton-row">
      {[80, 160, 200, 90, 80, 100, 120].map((w, i) => (
        <td key={i}>
          <div className="ud-skel" style={{ width: w }} />
        </td>
      ))}
    </tr>
  );
}

function UserModal({ user, onClose }) {
  if (!user) return null;
  const color = avatarColor(user.id);
  return (
    <div className="ud-modal-backdrop" onClick={onClose}>
      <div className="ud-modal" onClick={(e) => e.stopPropagation()}>
        <button className="ud-modal-close" onClick={onClose}>
          ✕
        </button>

        <div className="ud-modal-top">
          <div
            className="ud-modal-avatar"
            style={{ background: `${color}22`, border: `2px solid ${color}55` }}
          >
            <span style={{ color }}>{getInitials(user.username)}</span>
            <div
              className={`ud-modal-status-dot ${user.status?.toLowerCase() === "active" ? "dot-active" : "dot-inactive"}`}
            />
          </div>
          <h2 className="ud-modal-name">{user.username}</h2>
          <p className="ud-modal-email">{user.email}</p>
          <div className="ud-modal-badges">
            <span className={`ud-role-badge role-${user.role.toLowerCase()}`}>
              {user.role}
            </span>
            <span
              className={`ud-status-pill status-${user.status.toLowerCase()}`}
            >
              {user.status}
            </span>
          </div>
        </div>

        <div className="ud-modal-grid">
          {[
            { label: "Employee ID", value: user.id, icon: "🪪" },

            { label: "Total Chats", value: user.chats, icon: "💬" },
            { label: "Docs Uploaded", value: user.documents, icon: "📄" },
          ].map(({ label, value, icon }) => (
            <div key={label} className="ud-modal-info-item">
              <span className="ud-info-icon">{icon}</span>
              <div>
                <p className="ud-info-label">{label}</p>
                <p className="ud-info-value">{value}</p>
              </div>
            </div>
          ))}
        </div>

        <button className="ud-modal-chat-btn">💬 View Chat History</button>
      </div>
    </div>
  );
}

export default function UserDetails() {
  const [search, setSearch] = useState("");
  const [roleF, setRoleF] = useState("All");
  const [statusF, setStatusF] = useState("All");
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(null);
  const [deleting, setDeleting] = useState(new Set());
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
  setLoading(true);

  try {
    const token = localStorage.getItem("token");

    const res = await axios.get(
      "http://localhost:5000/api/auth/users",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (res.data.success) {
      setUsers(res.data.users);
    }
  } catch (err) {
    console.log(err);
  } finally {
    setLoading(false);
  }
};
  const filtered = useMemo(
    () =>
      users.filter((u) => {
        const q = search.toLowerCase();
        const matchQ =
          u.username.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q);
        const matchR =
          roleF === "All" || u.role?.toLowerCase() === roleF.toLowerCase();
        const matchS =
          statusF === "All" ||
          u.status?.toLowerCase() === statusF.toLowerCase();
        return matchQ && matchR && matchS && !deleting.has(u.id);
      }),
    [users, search, roleF, statusF, deleting],
  );
  const totalDocs = users.reduce((sum, u) => sum + Number(u.documents), 0);

  const totalChats = users.reduce((sum, u) => sum + Number(u.chats), 0);
  const active = users.filter((u) => u.status?.toLowerCase() === "active");
  const admins = users.filter((u) => u.role?.toLowerCase() === "admin").length;
  const recent = 0;

  const handleDelete = (id) => {
    if (!window.confirm("Remove this user from view?")) return;
    setDeleting((prev) => new Set([...prev, id]));
  };

  return (
    <div className="ud-root">
      <div className="ud-header">
        <div className="ud-header-left">
          <div className="ud-header-icon-wrap">
            <span className="ud-header-icon">👥</span>
            <div className="ud-header-icon-ring" />
          </div>
          <div>
            <h1 className="ud-page-title">Employee Directory</h1>
            <p className="ud-page-sub">
              Manage and monitor all registered employees
            </p>
          </div>
        </div>
      </div>

      <div className="ud-stats">
        <StatCard
          icon="👥"
          label="Total Employees"
          value={users.length}
          accent="blue"
        />
        <StatCard
          icon="✅"
          label="Active Users"
          value={active.length}
          accent="green"
        />
        <StatCard
          icon="🛡️"
          label="Admin Users"
          value={1}
          accent="purple"
        />
        {/* <StatCard
          icon="📄"
          label="Documents"
          value={totalDocs}
          accent="orange"
        />

        <StatCard
          icon="💬"
          label="Chat Queries"
          value={totalChats}
          accent="cyan"
        /> */}
      </div>

      <div className="ud-controls">
        <div className="ud-search-wrap">
          <span className="ud-search-icon">🔍</span>
          <input
            className="ud-search"
            type="text"
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="ud-search-clear" onClick={() => setSearch("")}>
              ✕
            </button>
          )}
        </div>

        <div className="ud-filter-group">
          <div className="ud-select-wrap">
            <select
              className="ud-select"
              value={roleF}
              onChange={(e) => setRoleF(e.target.value)}
            >
              <option value="All">All Roles</option>
              <option value="employee">Employee</option>
              <option value="admin">Admin</option>
            </select>
            <span className="ud-select-arrow">▾</span>
          </div>

          <div className="ud-select-wrap">
            <select
              className="ud-select"
              value={statusF}
              onChange={(e) => setStatusF(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
            <span className="ud-select-arrow">▾</span>
          </div>

          <button
            className="ud-reset-btn"
            onClick={() => {
              setSearch("");
              setRoleF("All");
              setStatusF("All");
            }}
          >
            ↺ Reset
          </button>
        </div>
      </div>

      {(search || roleF !== "All" || statusF !== "All") && (
        <p className="ud-results-label">
          Showing <strong>{filtered.length}</strong> of{" "}
          <strong>{users.length - deleting.size}</strong> employees
        </p>
      )}

      <div className="ud-table-card">
        <div className="ud-table-wrap">
          <table className="ud-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Documents</th>
                <th>Chats</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading &&
                Array.from({ length: 6 }).map((_, i) => (
                  <SkeletonRow key={i} />
                ))}

              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <div className="ud-empty">
                      <div className="ud-empty-icon">🔍</div>
                      <h3>No employees found</h3>
                      <p>Try adjusting your search or filter criteria.</p>
                      <button
                        className="ud-empty-reset"
                        onClick={() => {
                          setSearch("");
                          setRoleF("All");
                          setStatusF("All");
                        }}
                      >
                        Clear Filters
                      </button>
                    </div>
                  </td>
                </tr>
              )}

              {!loading &&
                filtered.map((user, i) => {
                  const color = avatarColor(user.id);
                  return (
                    <tr
                      key={user.id}
                      className="ud-row"
                      style={{ animationDelay: `${i * 30}ms` }}
                    >
                      <td>
                        <div className="ud-user-cell">
                          <div
                            className="ud-avatar"
                            style={{
                              background: `${color}18`,
                              border: `1.5px solid ${color}44`,
                              color,
                            }}
                          >
                            {getInitials(user.username)}
                          </div>
                          <div>
                            <p className="ud-user-name">{user.username}</p>
                            <p className="ud-user-id">{user.id}</p>
                          </div>
                        </div>
                      </td>

                      <td className="ud-email">{user.email}</td>

                      <td>
                        <span
                          className={`ud-role-badge role-${user.role.toLowerCase()}`}
                        >
                          {user.role}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`ud-status-pill status-${user.status.toLowerCase()}`}
                        >
                          <span className="ud-status-dot" />
                          {user.status}
                        </span>
                      </td>
                      <td>{user.documents}</td>
                      <td>{user.chats}</td>

                      <td>
                        <div className="ud-actions">
                          <button
                            className="ud-act-btn ud-act-view"
                            onClick={() => setModal(user)}
                            title="View profile"
                          >
                            👁 View
                          </button>
                          <button
                            className="ud-act-btn ud-act-edit"
                            title="Edit user"
                          >
                            ✏️
                          </button>
                          <button
                            className="ud-act-btn ud-act-delete"
                            onClick={() => handleDelete(user.id)}
                            title="Delete user"
                          >
                            🗑
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        {filtered.length > 0 && (
          <div className="ud-table-footer">
            <span>
              {filtered.length} record{filtered.length !== 1 ? "s" : ""}
            </span>
            <span className="ud-footer-note">
              Mother Dairy · KnowAI Platform
            </span>
          </div>
        )}
      </div>

      <UserModal user={modal} onClose={() => setModal(null)} />
    </div>
  );
}
