import { Activity, ArrowRight, Award, BarChart3, BookOpenCheck, CalendarDays, Check, Clock3, Gauge, Medal, Pencil, ShieldCheck, Sparkles, Target, TrendingUp, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useAuth } from "../context/AuthContext";
import { api, getErrorMessage } from "../lib/api";
import type { Activity as QuizActivity } from "../types";
import { EmptyState } from "./Dashboard";

interface ResultData extends QuizActivity { id: string }
interface UserStats {
  user: { username: string; email: string; createdAt: string };
  recentActivity: QuizActivity[];
}
const difficultyColors: Record<string, string> = { Easy: "#55c8a9", Moderate: "#a386f7", Difficult: "#efa85b" };

export function HistoryPage() {
  const [results, setResults] = useState<ResultData[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get("/results/my-results").then(({ data }) => setResults(data.data)).catch((reason) => setError(getErrorMessage(reason)));
  }, []);
  return <div className="content-page history-page"><div className="page-heading"><div><div className="eyebrow">YOUR JOURNEY SO FAR</div><h1>Every quiz is <span className="gradient-text">a step forward.</span></h1><p>Look back at the things you’ve tried, learned, and come back stronger from.</p></div></div>
    {error && <div className="alert alert-error">{error}</div>}
    {!results ? <div className="page-loading"><span className="spinner" /> Loading your quiz history…</div> : results.length === 0 ? <div className="panel"><EmptyState title="A clean slate, full of possibility" text="Your completed quizzes will live here. Pick a topic to get started." action="Explore quizzes" href="/categories" /></div> : <><div className="history-summary"><div><span className="history-summary-icon"><BookOpenCheck size={18} /></span><span><strong>{results.length}</strong><small>quizzes completed</small></span></div><div><span className="history-summary-icon"><TrendingUp size={18} /></span><span><strong>{Math.round(results.reduce((sum, item) => sum + item.percentage, 0) / results.length)}%</strong><small>average score</small></span></div><div><span className="history-summary-icon"><Award size={18} /></span><span><strong>{Math.max(...results.map((item) => item.percentage))}%</strong><small>personal best</small></span></div></div>
      <div className="history-table-wrap"><table className="history-table"><thead><tr><th>QUIZ</th><th>DIFFICULTY</th><th>RESULT</th><th>COMPLETED</th><th /></tr></thead><tbody>{results.map((item) => <tr key={item.id}><td><div className="history-quiz-title"><span><BookOpenCheck size={16} /></span><div><strong>{item.quizTitle}</strong><small>{item.category}</small></div></div></td><td><span className={`difficulty-pill ${item.difficulty.toLowerCase()}`}><i />{item.difficulty}</span></td><td><div className="history-score"><strong>{item.percentage}%</strong><span>{item.score}/{item.totalQuestions} correct</span></div></td><td><span className="history-date"><CalendarDays size={14} />{new Date(item.completedAt).toLocaleDateString()}</span></td><td><Link to={`/results/${item.id}`} className="table-arrow" aria-label={`Review ${item.quizTitle}`}><ArrowRight size={17} /></Link></td></tr>)}</tbody></table></div></>}
  </div>;
}

export function ProfilePage() {
  const { refreshUser } = useAuth();
  const [profile, setProfile] = useState<UserStats | null>(null);
  const [results, setResults] = useState<ResultData[]>([]);
  const [username, setUsername] = useState("");
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/users/profile"), api.get("/results/my-results")])
      .then(([profileResponse, resultsResponse]) => {
        setProfile(profileResponse.data.data);
        setUsername(profileResponse.data.data.user.username);
        setResults(resultsResponse.data.data);
      })
      .catch((reason) => setError(getErrorMessage(reason)));
  }, []);

  const saveUsername = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true); setError(""); setNotice("");
    try {
      const { data } = await api.put("/users/profile", { username });
      setProfile((current) => current ? { ...current, user: data.data.user } : current);
      await refreshUser();
      setEditing(false);
      setNotice("Your profile has been updated.");
    } catch (reason) { setError(getErrorMessage(reason)); }
    finally { setBusy(false); }
  };

  if (!profile && !error) return <div className="page-loading"><span className="spinner" /> Loading your profile…</div>;
  if (!profile) return <div className="content-page"><div className="alert alert-error">{error}</div></div>;

  const avg = results.length ? Math.round(results.reduce((total, item) => total + item.percentage, 0) / results.length) : 0;
  const best = results.length ? Math.max(...results.map((item) => item.percentage)) : 0;
  const performance = ["Easy", "Moderate", "Difficult"].map((difficulty) => {
    const subset = results.filter((item) => item.difficulty === difficulty);
    return { difficulty, score: subset.length ? Math.round(subset.reduce((total, item) => total + item.percentage, 0) / subset.length) : 0, attempts: subset.length };
  });

  return <div className="content-page profile-page"><div className="page-heading"><div><div className="eyebrow">YOUR QUIZMASTER PROFILE</div><h1>A little more <span className="gradient-text">about you.</span></h1><p>Your progress, your pace, your personal learning space.</p></div></div>
    {error && <div className="alert alert-error">{error}</div>}{notice && <div className="alert alert-success"><Check size={16} />{notice}</div>}
    <section className="profile-hero"><div className="profile-avatar">{profile.user.username.slice(0, 1).toUpperCase()}</div><div className="profile-identity">{editing ? <form className="username-edit" onSubmit={saveUsername}><input value={username} onChange={(event) => setUsername(event.target.value)} minLength={2} maxLength={40} required /><button className="button button-small" disabled={busy}>{busy ? "Saving…" : "Save"}</button><button type="button" className="icon-button" onClick={() => { setEditing(false); setUsername(profile.user.username); }} aria-label="Cancel edit"><X size={16} /></button></form> : <><h2>{profile.user.username}<button className="edit-profile" onClick={() => setEditing(true)} aria-label="Edit username"><Pencil size={14} /></button></h2><span>{profile.user.email}</span></>}<small><CalendarDays size={14} /> Member since {new Date(profile.user.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" })}</small></div><div className="profile-verified"><ShieldCheck size={16} /> YOUR PRIVATE SPACE</div></section>
    <div className="profile-stats"><Stat icon={BookOpenCheck} label="Quizzes completed" value={results.length} /><Stat icon={Gauge} label="Average score" value={`${avg}%`} /><Stat icon={Medal} label="Highest score" value={`${best}%`} /><Stat icon={Clock3} label="Your journey" value={results.length ? `${results.length} ${results.length === 1 ? "quiz" : "quizzes"}` : "Just starting"} /></div>
    <div className="profile-analysis"><section className="panel performance-panel"><div className="panel-heading"><div><span className="panel-kicker">YOUR SCORES BY LEVEL</span><h2>Every level is progress.</h2></div><BarChart3 size={19} className="panel-heading-icon" /></div><div className="performance-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={performance} margin={{ top: 16, right: 12, bottom: 0, left: -20 }}><CartesianGrid stroke="#273149" vertical={false} /><XAxis dataKey="difficulty" axisLine={false} tickLine={false} tick={{ fill: "#8791a7", fontSize: 12 }} /><YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: "#8791a7", fontSize: 11 }} /><Tooltip cursor={{ fill: "#202a40" }} contentStyle={{ background: "#151d31", border: "1px solid #29334b", borderRadius: 10, color: "#fff" }} formatter={(value: number | string, _name, item) => [`${value}% · ${item.payload.attempts} attempts`, "Average score"]} /><Bar dataKey="score" radius={[6, 6, 0, 0]} barSize={42}>{performance.map((entry) => <Cell key={entry.difficulty} fill={difficultyColors[entry.difficulty]} />)}</Bar></BarChart></ResponsiveContainer></div>{results.length === 0 && <div className="chart-empty">Take your first quiz to see your progress here.</div>}</section>
      <section className="panel profile-recent"><div className="panel-heading"><div><span className="panel-kicker">LATEST CHALLENGES</span><h2>Recent activity</h2></div><Link to="/history" className="panel-link">All history <ArrowRight size={14} /></Link></div>{results.length ? <div className="profile-recent-list">{results.slice(0, 4).map((result) => <Link to={`/results/${result.id}`} key={result.id}><span className="profile-recent-icon"><Activity size={16} /></span><span className="profile-recent-copy"><strong>{result.quizTitle}</strong><small>{result.category} · {result.difficulty}</small></span><strong className="profile-recent-score">{result.percentage}%</strong></Link>)}</div> : <div className="empty-mini"><Sparkles size={18} /><p>Your latest quiz attempts will appear here.</p><Link to="/categories">Find a quiz <ArrowRight size={14} /></Link></div>}</section></div>
    <div className="profile-history-link"><div className="benefit-icon"><Target size={19} /></div><div><strong>Your complete story, in one place.</strong><span>Review every attempt, revisit an explanation, or see how far you’ve come.</span></div><Link to="/history">View full history <ArrowRight size={15} /></Link></div>
  </div>;
}

function Stat({ icon: Icon, label, value }: { icon: typeof Activity; label: string; value: string | number }) {
  return <article className="stat-card profile-stat"><div className="stat-icon violet"><Icon size={18} /></div><span className="stat-label">{label}</span><strong className="stat-value">{value}</strong></article>;
}
