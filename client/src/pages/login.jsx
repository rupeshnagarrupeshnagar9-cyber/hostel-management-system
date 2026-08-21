import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./login.css";

function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    setError("");

    if (
      username.trim() === "admin" &&
      password === "admin123"
    ) {
      localStorage.setItem(
        "adminLoggedIn",
        "true"
      );

      navigate("/admin");
    } else {
      setError(
        "Invalid username or password."
      );
    }
  };

  return (
    <div className="login-page">

      <div className="login-card">

        <div className="login-icon">
          👨‍💼
        </div>

        <h1>Admin Login</h1>

        <p className="login-subtitle">
          RK Boys Hostel Management
        </p>


        <form onSubmit={handleLogin}>

          <div className="login-field">

            <label>
              Username
            </label>

            <input
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={(e) =>
                setUsername(e.target.value)
              }
              required
            />

          </div>


          <div className="login-field">

            <label>
              Password
            </label>

            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              required
            />

          </div>


          {error && (
            <div className="login-error">
              ⚠️ {error}
            </div>
          )}


          <button
            type="submit"
            className="login-btn"
          >
            🔐 Login to Dashboard
          </button>

        </form>


        <button
          className="back-home-btn"
          onClick={() => navigate("/")}
        >
          ← Back to Home
        </button>

      </div>

    </div>
  );
}

export default Login;