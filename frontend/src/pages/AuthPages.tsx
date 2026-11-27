import { ArrowLeft, ArrowRight, BookOpenCheck, Eye, EyeOff, LockKeyhole, Mail, Sparkles, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../lib/api";

export function AuthPage({ mode }: { mode: "login" | "register" }) {
  const { user, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const registering = mode === "register";
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (user) return <Navigate to="/dashboard" replace />;
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (registering && password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      if (registering) await signUp(username, email, password);
      else await signIn(email, password);
      navigate("/dashboard");
    } catch (reason) {
      setError(getErrorMessage(reason));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-decoration"><div className="auth-gradient-orb" /><div className="auth-quote"><span className="quote-mark">“</span><p>The beautiful thing about learning is that nobody can take it away from you.</p><span>— B.B. King</span><div className="auth-deco-card"><BookOpenCheck size={18} /><div><strong>One question at a time</strong><small>Build knowledge that lasts</small></div><Sparkles size={16} /></div></div></div>
      <div className="auth-form-wrap">
        <Link to="/" className="auth-back"><ArrowLeft size={15} /> Back to home</Link>
        <div className="auth-form-box">
          <div className="auth-logo"><span className="brand-mark"><BookOpenCheck size={20} /></span><span>Quiz<span className="brand-accent">Master</span></span></div>
          <span className="auth-kicker">{registering ? "YOUR NEXT CHAPTER" : "WELCOME BACK"}</span>
          <h1>{registering ? "Start with a little curiosity." : "Good to see you again."}</h1>
          <p className="auth-subtitle">{registering ? "Create your account and make room for a new challenge." : "Pick up where your curiosity left off."}</p>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          <form onSubmit={submit} className="auth-form">
            {registering && <label className="field-label">Username<div className="input-wrap"><UserRound size={17} /><input value={username} onChange={(e) => setUsername(e.target.value)} minLength={2} maxLength={40} autoComplete="username" placeholder="How should we call you?" required /></div></label>}
            <label className="field-label">Email address<div className="input-wrap"><Mail size={17} /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" required /></div></label>
            <label className="field-label">Password<div className="input-wrap"><LockKeyhole size={17} /><input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} minLength={registering ? 8 : 1} autoComplete={registering ? "new-password" : "current-password"} placeholder={registering ? "At least 8 characters" : "Enter your password"} required /><button type="button" className="input-action" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
            {registering && <label className="field-label">Confirm password<div className="input-wrap"><LockKeyhole size={17} /><input type={showPassword ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" placeholder="Enter your password again" required /></div></label>}
            <button type="submit" className="button auth-submit" disabled={busy}>{busy ? "One moment…" : registering ? "Create my account" : "Log in"} {!busy && <ArrowRight size={17} />}</button>
          </form>
          <p className="auth-switch">{registering ? "Already have an account?" : "New to QuizMaster?"} <Link to={registering ? "/login" : "/register"}>{registering ? "Log in" : "Create an account"}</Link></p>
          <div className="auth-secure"><LockKeyhole size={14} /> Your account stays yours. Your password is never stored in plain text.</div>
        </div>
      </div>
    </div>
  );
}
