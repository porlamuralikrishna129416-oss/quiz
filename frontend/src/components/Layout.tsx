import { BookOpenCheck, ChevronDown, CircleHelp, LayoutDashboard, LogOut, Menu, UserRound, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navClass = ({ isActive }: { isActive: boolean }) => `nav-link${isActive ? " active" : ""}`;

export function Layout() {
  const { user, signOut, authError } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const logout = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand" aria-label="QuizMaster home">
          <span className="brand-mark"><BookOpenCheck size={20} /></span>
          <span>Quiz<span className="brand-accent">Master</span></span>
        </Link>
        <button className="icon-button mobile-menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close menu" : "Open menu"}>
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={`top-nav${menuOpen ? " open" : ""}`}>
          <NavLink to="/" className={navClass} onClick={() => setMenuOpen(false)}>Home</NavLink>
          <NavLink to="/about" className={navClass} onClick={() => setMenuOpen(false)}>About</NavLink>
          {user ? (
            <>
              <NavLink to="/dashboard" className={navClass} onClick={() => setMenuOpen(false)}>Dashboard</NavLink>
              <div className="nav-user"><span className="avatar">{user.username.slice(0, 1).toUpperCase()}</span><span>{user.username}</span><ChevronDown size={14} /></div>
              <NavLink to="/profile" className={navClass} onClick={() => setMenuOpen(false)}><UserRound size={16} /> Profile</NavLink>
              <button onClick={logout} className="nav-link nav-logout"><LogOut size={16} /> Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link" onClick={() => setMenuOpen(false)}>Log in</Link>
              <Link to="/register" className="button button-small" onClick={() => setMenuOpen(false)}>Get started</Link>
            </>
          )}
        </nav>
      </header>
      {user && (
        <aside className="side-nav">
          <p className="side-label">WORKSPACE</p>
          <NavLink to="/dashboard" className={navClass}><LayoutDashboard size={17} /> Overview</NavLink>
          <NavLink to="/categories" className={navClass}><BookOpenCheck size={17} /> Explore quizzes</NavLink>
          <NavLink to="/history" className={navClass}><CircleHelp size={17} /> Quiz history</NavLink>
          <div className="sidebar-bottom">
            <div className="sidebar-promo"><div className="promo-icon"><BookOpenCheck size={19} /></div><strong>Keep your momentum</strong><span>One small quiz a day adds up.</span><Link to="/categories">Find a quiz <span>→</span></Link></div>
          </div>
        </aside>
      )}
      <main className={user ? "main-content with-sidebar" : "main-content"}>
        {authError && <div className="alert alert-error global-alert" role="alert">{authError}</div>}
        <Outlet />
        <footer className="footer"><span>© {new Date().getFullYear()} QuizMaster</span><span>Curiosity, measured.</span></footer>
      </main>
    </div>
  );
}
