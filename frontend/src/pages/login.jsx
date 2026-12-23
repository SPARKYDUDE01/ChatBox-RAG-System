import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";

function Login() {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!login || !password) {
      setError("Username and Password are required");
      return;
    }
    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/login",
        {
          login,
          password,
        },
      );

      console.log(response.data);

      if (response.data.success) {
        localStorage.setItem("token", response.data.token);

        localStorage.setItem("user", JSON.stringify(response.data.user));

        navigate("/home");
      } else {
        // alert(response.data.message || "Invalid Credentials");
        setError(response.data.message);
      }
    } catch (error) {
      console.log(error);
      //  Swal.fire({
      //  icon: "error",
      //  title: "Login Failed",
      //  text: "Invalid Credentials"
      // });
      setError("Invalid username or password");
    }
  };

  return (
    <div className="login-whole">
      <video
        className="bg-video"
        src="/galaxy.mp4"
        autoPlay
        loop
        muted
        playsInline
      />
      <div className="login-input">
        <h1>LOGIN</h1>

        <input
          type="text"
          placeholder="Username or Email"
          value={login}
          onChange={(e) => setLogin(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="error-message">{error}</p>}

        <button onClick={handleLogin}>Login</button>

        <p style={{ textAlign: "center" }}>
          Don't have an account?
          <span
            style={{
              color: "blue",
              cursor: "pointer",
              marginLeft: "5px",
              fontWeight: "bold",
            }}
            onClick={() => navigate("/register")}
          >
            Register
          </span>
        </p>

        <p
          style={{
            textAlign: "center",
            marginTop: "10px",
          }}
        >
          <span
            style={{
              color: "#8f7cff",
              cursor: "pointer",
              fontWeight: "bold",
            }}
            onClick={() => navigate("/admin-login")}
          >
            Admin Login
          </span>
        </p>
      </div>
    </div>
  );
}

export default Login;
