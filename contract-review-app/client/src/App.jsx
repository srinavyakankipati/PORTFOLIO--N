import { Navigate, Outlet, Route, Routes, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "./auth/AuthContext.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import ContractDetail from "./pages/ContractDetail.jsx";
import Dashboard from "./pages/Dashboard.jsx";

function LoadingPage() {
  return (
    <main className="centered-page">
      <p role="status">Loading your workspace…</p>
    </main>
  );
}

function PublicOnly({ mode }) {
  const { user, isLoading } = useAuth();
  if (isLoading) {
    return <LoadingPage />;
  }
  return user ? <Navigate to="/" replace /> : <AuthPage mode={mode} />;
}

function RequireUser() {
  const { user, isLoading } = useAuth();
  if (isLoading) {
    return <LoadingPage />;
  }
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

function AppShell() {
  const { user, logout, loadError } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");

  const handleLogout = async () => {
    setLogoutError("");
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(error.message);
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Clausewise dashboard">
          <span className="brand-mark" aria-hidden="true">C</span>
          <span>Clausewise</span>
        </a>
        <nav className="account-nav" aria-label="Account">
          <span className="account-name">{user.name}</span>
          <button className="button button-quiet" type="button" onClick={handleLogout}>
            Sign out
          </button>
        </nav>
      </header>
      <main className="app-main">
        {(loadError || logoutError) && (
          <p className="notice notice-error" role="alert">
            {logoutError || loadError}
          </p>
        )}
        <Outlet />
      </main>
      <footer className="app-footer">
        <p>Clausewise demo · Automated flags are informational, not legal advice.</p>
      </footer>
    </div>
  );
}

function NotFound() {
  return (
    <main className="centered-page">
      <h1>Page not found</h1>
      <a className="button button-primary" href="/">Back to dashboard</a>
    </main>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<PublicOnly mode="login" />} />
      <Route path="/register" element={<PublicOnly mode="register" />} />
      <Route element={<RequireUser />}>
        <Route element={<AppShell />}>
          <Route index element={<Dashboard />} />
          <Route path="contracts/:id" element={<ContractDetail />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
