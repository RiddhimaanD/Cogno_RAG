import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { LoginForm } from "../components/auth/LoginForm";
import { SignupForm } from "../components/auth/SignupForm";
export function LoginPage() {
    const { user, loading } = useAuth();
    const [mode, setMode] = useState<"login" | "signup">("login");
    if (loading)
        return null;
    if (user)
        return <Navigate to="/search" replace/>;
    return (<div className="page">
      <div className="container container-narrow auth-container">
        <div className="brand auth-brand">
          <span className="brand-mark"/>
          Cogno
        </div>
        <div className="card">
          <div className="auth-tabs">
            <button type="button" className={`auth-tab ${mode === "login" ? "auth-tab-active" : ""}`} onClick={() => setMode("login")}>
              Sign in
            </button>
            <button type="button" className={`auth-tab ${mode === "signup" ? "auth-tab-active" : ""}`} onClick={() => setMode("signup")}>
              Create account
            </button>
          </div>
          {mode === "login" ? <LoginForm /> : <SignupForm onSuccess={() => setMode("login")}/>}
        </div>
        <p className="muted auth-tagline">
          Private documents, answered locally via Ollama — nothing leaves your
          Supabase project and your machine.
        </p>
      </div>
    </div>);
}
