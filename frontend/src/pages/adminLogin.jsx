import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

function AdminLogin() {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);

  try {

    const response = await axios.post(
      "http://localhost:5000/api/admin/admin-login",
      formData
    );

    if (response.data.success) {


      localStorage.setItem("token", response.data.token);


      localStorage.setItem(
        "admin",
        JSON.stringify(response.data.admin)
      );

      navigate("/admin/dashboard");

    }

  } catch (error) {

    Swal.fire({
      title: "Error",
      text: error.response?.data?.message || "Invalid credentials",
      icon: "error",
      confirmButtonText: "OK"
    });

  } finally {

    setLoading(false);

  }
};

  return (
    <div className="admin-login-container">
      <video className="bg-video" src="/galaxy.mp4" autoPlay loop muted playsInline />
      <div className="bg-overlay" />

      <div className="admin-login-card">

        <div className="admin-badge">🛡️ Admin Portal</div>

        <h1>Welcome <span>Back</span></h1>
        <p className="admin-subtitle">Sign in to access the admin dashboard</p>

        <form onSubmit={handleSubmit}>

          <div className="input-group">
            <label>Username</label>
            <input
              type="text"
              name="username"
              placeholder="Enter username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Enter password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>

        </form>

        <p className="back-link" onClick={() => navigate("/")}>
          ← Back to User Login
        </p>

      </div>
    </div>
  );
}

export default AdminLogin;
