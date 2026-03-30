import { useState } from "react";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { showToast, updateToast } = useToast();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    const errors = {};
    if (!username.trim()) errors.username = "Username or email is required.";
    if (!password.trim()) errors.password = "Password is required.";

    setFieldErrors(errors);
    if (Object.keys(errors).length) return;

    setLoading(true);
    const toastId = showToast("Signing you in...", "loading", 0);

    const result = await login({ username: username.trim(), password: password.trim() });

    if (!result.ok) {
      setLoading(false);
      updateToast(toastId, {
        kind: "error",
        message: result.payload?.error?.message || "Login failed."
      }, 3000);
      return;
    }

    setLoading(false);
    updateToast(toastId, {
      kind: "success",
      message: "Welcome back. Login successful."
    }, 1800);

    const fromPath = location.state?.from || "/";
    navigate(fromPath, { replace: true });
  }

  return (
    <div className="login-page">
      <div className="login-backdrop" />
      <section className="login-card">
        <div className="login-brand">
          <span className="shield-wrap">
            <ShieldCheck size={20} />
          </span>
          <h1>Parul Industries Admin</h1>
          <p>Secure access to medicinal QR management platform.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <label className="field-wrap">
            <span>Username / Email</span>
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Enter username"
              autoComplete="username"
            />
            {fieldErrors.username ? <small className="field-error">{fieldErrors.username}</small> : null}
          </label>

          <label className="field-wrap">
            <span>Password</span>
            <div className="password-wrap">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter password"
                autoComplete="current-password"
              />
              <button type="button" onClick={() => setShowPassword((prev) => !prev)} aria-label="Toggle password">
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {fieldErrors.password ? <small className="field-error">{fieldErrors.password}</small> : null}
          </label>

          <button type="submit" className="primary-button login-submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </section>
    </div>
  );
}
