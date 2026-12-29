
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Login.css";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");
const API_URL = `${API_BASE_URL}/auth`;

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const responseText = await response.text();
      let result = {};
      try {
        result = responseText ? JSON.parse(responseText) : {};
      } catch {
        result = { message: "The server returned an invalid response. Please check the API." };
      }

      if (!response.ok) {
        throw new Error(result.message || "Login failed.");
      }

      // Only admins can access the admin panel
      if (result.data?.role !== "admin") {
        throw new Error("You don't have permission to access the admin panel.");
      }

      if (!result.token) {
        throw new Error("Authentication token was not received.");
      }

      // Save authentication details
      sessionStorage.setItem("adminToken", result.token);
      sessionStorage.setItem("adminAuthenticated", "true");
      sessionStorage.setItem("adminUser", JSON.stringify(result.data));

      // Redirect to requested admin page
      const destination = location.state?.from?.pathname || "/admin";

      navigate(
        destination.startsWith("/admin") ? destination : "/admin",
        { replace: true }
      );

    } catch (error) {
      setError(error.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <Link to="/" className="login-brand">
          PORTFOLIO<span>.</span>
        </Link>

        <span className="login-eyebrow">PRIVATE WORKSPACE</span>

        <h1>Welcome back<span>.</span></h1>

        <p>Sign in to manage your portfolio projects.</p>

        <form onSubmit={handleSubmit}>
          <label>
            Email Address
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter password"
              required
            />
          </label>

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in to admin"}
            {!loading && <span>→</span>}
          </button>
        </form>

        <Link className="back-to-site" to="/">
          ← Back to portfolio
        </Link>
      </section>
    </main>
  );
}
