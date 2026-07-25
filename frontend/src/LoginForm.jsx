import { useState } from "react";
import { login, signup } from "./auth";

export default function LoginForm({ onLoginSuccess }) {
  const [isSignup, setIsSignup] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (isSignup) {
        await signup(username, password);
        await login(username, password);
      } else {
        await login(username, password);
      }
      onLoginSuccess();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ maxWidth: "300px", margin: "3rem auto", fontFamily: "sans-serif" }}>
      <h2>{isSignup ? "Sign Up" : "Log In"}</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <div>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button type="submit">{isSignup ? "Sign Up" : "Log In"}</button>
      </form>
      <p style={{ cursor: "pointer", color: "blue" }} onClick={() => setIsSignup(!isSignup)}>
        {isSignup ? "Already have an account? Log in" : "Need an account? Sign up"}
      </p>
    </div>
  );
}