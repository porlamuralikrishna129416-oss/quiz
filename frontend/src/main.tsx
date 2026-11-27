import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { About } from "./pages/About";
import { HistoryPage, ProfilePage } from "./pages/AccountPages";
import { AuthPage } from "./pages/AuthPages";
import { Dashboard } from "./pages/Dashboard";
import { Home } from "./pages/Home";
import { CategoriesPage, DifficultyPage, QuizPage, ResultPage } from "./pages/QuizPages";
import "./styles.css";

function Protected({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-loading"><span className="spinner" /> Loading QuizMaster…</div>;
  return user ? <>{children}</> : <Navigate to="/login" replace />;
}

function App() {
  return <AuthProvider><BrowserRouter><Routes><Route element={<Layout />}>
    <Route path="/" element={<Home />} />
    <Route path="/about" element={<About />} />
    <Route path="/login" element={<AuthPage mode="login" />} />
    <Route path="/register" element={<AuthPage mode="register" />} />
    <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
    <Route path="/categories" element={<Protected><CategoriesPage /></Protected>} />
    <Route path="/categories/:category" element={<Protected><DifficultyPage /></Protected>} />
    <Route path="/quiz/:id" element={<Protected><QuizPage /></Protected>} />
    <Route path="/results/:id" element={<Protected><ResultPage /></Protected>} />
    <Route path="/history" element={<Protected><HistoryPage /></Protected>} />
    <Route path="/profile" element={<Protected><ProfilePage /></Protected>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Route></Routes></BrowserRouter></AuthProvider>;
}

ReactDOM.createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>);
