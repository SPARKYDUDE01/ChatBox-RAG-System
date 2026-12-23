import { Outlet, useNavigate } from "react-router-dom";
import { useState } from "react";
import Swal from "sweetalert2";
import axios from "axios";

function Dash() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const initials = user?.username
    ? user.username.slice(0, 2).toUpperCase()
    : "YO";

  const [showMenu, setShowMenu] = useState(false);

  const navItems = [
    { icon: "🏠", label: "Home", route: "/home" },
    { icon: "📝", label: "Chat Box", route: "/chatbox" },
    { icon: "📞", label: "History", route: "/history" },
    { icon: "❓", label: "My PDF", route: "/mypdf" },

  ];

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

      {/* NAVBAR */}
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
        {/* SIDEBAR */}
        <aside className="sidebar">
          <ul>
            {navItems.map((item) => (
              <li key={item.label} onClick={() => navigate(item.route)}>
                <span className="nav-icon">{item.icon}</span>
                {item.label}
              </li>
            ))}
          </ul>
        </aside>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default Dash;
