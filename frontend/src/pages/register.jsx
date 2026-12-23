import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";

function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const navigate = useNavigate();
  const [error , setError] = useState("");

  const handleRegister = async () => {

    if (
      !username ||
      !email ||
      !password ||
      !confirmPassword
    ) {
      setError("All Fields are required");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {

      const response = await axios.post(
        "http://localhost:5000/api/auth/register",
        {
          username,
          email,
          password
        }
      );

      console.log(response.data);

      if (response.data.success) {

         Swal.fire({
                icon: "success",
                title: "Success",
                text: "Registration Successful"
            });

        navigate("/");

      } else {

        setError(response.data.message);

      }

    } catch (error) {

      console.log(error);

      setError("Registration Failed");
    }
  };

  return (
    <div className="login-whole">
      <video className="bg-video" src="/galaxy.mp4" autoPlay loop muted playsInline />
      <div className="login-input">

        <h1>REGISTER</h1>

        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e)=>setUsername(e.target.value)}
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e)=>setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e)=>setPassword(e.target.value)}
        />

        <input
          type="password"
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={(e)=>setConfirmPassword(e.target.value)}
        />

        {error && (<p className="error-message">{error}</p>
)}

        <button onClick={handleRegister}>
          Register
        </button>

        <p>
          Already have an account?

          <span
            style={{
              color:"blue",
              cursor:"pointer",
              marginLeft:"5px"
            }}
            onClick={() => navigate("/")}
          >
            Login
          </span>

        </p>

      </div>
    </div>
  );
}

export default Register;
