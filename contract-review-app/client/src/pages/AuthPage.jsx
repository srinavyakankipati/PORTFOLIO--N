import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";

function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { login, register, loadError, retryAuth, isLoading } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      if (isRegister) {
        await register(values);
      } else {
        await login({ email: values.email, password: values.password });
      }
      navigate("/", { replace: true });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-heading">
        <a className="brand auth-brand" href="/" aria-label="Clausewise home">
          <span className="brand-mark" aria-hidden="true">C</span>
          <span>Clausewise</span>
        </a>
        <p className="eyebrow">PRIVATE CONTRACT REVIEW DEMO</p>
        <h1 id="auth-heading">{isRegister ? "Create your workspace" : "Welcome back"}</h1>
        <p className="muted-copy">
          {isRegister
            ? "Create an account to save and revisit contract reviews."
            : "Sign in to continue to your saved contract reviews."}
        </p>
        <form className="form-stack" onSubmit={handleSubmit}>
          {isRegister && (
            <div className="form-field">
              <label htmlFor="auth-name">Name</label>
              <input
                autoComplete="name"
                id="auth-name"
                maxLength={80}
                name="name"
                onChange={handleChange}
                required
                value={values.name}
              />
            </div>
          )}
          <div className="form-field">
            <label htmlFor="auth-email">Email</label>
            <input
              autoComplete="email"
              id="auth-email"
              name="email"
              onChange={handleChange}
              required
              type="email"
              value={values.email}
            />
          </div>
          <div className="form-field">
            <label htmlFor="auth-password">Password</label>
            <input
              autoComplete={isRegister ? "new-password" : "current-password"}
              id="auth-password"
              minLength={10}
              name="password"
              onChange={handleChange}
              required
              type="password"
              value={values.password}
            />
            {isRegister && (
              <span className="field-hint">Use at least 10 characters.</span>
            )}
          </div>
          {(error || loadError) && (
            <div className="form-error-stack">
              <p className="notice notice-error" role="alert">{error || loadError}</p>
              {loadError && (
                <button
                  className="button button-secondary button-wide"
                  disabled={isLoading}
                  onClick={retryAuth}
                  type="button"
                >
                  Retry API connection
                </button>
              )}
            </div>
          )}
          <button className="button button-primary button-wide" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Please wait…" : isRegister ? "Create account" : "Sign in"}
          </button>
        </form>
        <p className="auth-switch">
          {isRegister ? "Already have an account?" : "New to Clausewise?"}{" "}
          <Link to={isRegister ? "/login" : "/register"}>
            {isRegister ? "Sign in" : "Create an account"}
          </Link>
        </p>
        <p className="auth-disclaimer">
          Demo analysis uses local rules and is not legal advice. Avoid uploading confidential
          documents.
        </p>
      </section>
    </main>
  );
}

export default AuthPage;
