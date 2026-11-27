import { Activity, ArrowRight, Award, BookOpenCheck, ChevronRight, CircleCheck, Clock3, Flame, Sparkles, Target, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useAuth } from "../context/AuthContext";
import { api, getErrorMessage } from "../lib/api";
import type { DashboardData } from "../types";

const palette = ["#9a79fa", "#54c8ab", "#f4b65f", "#ef7a9a", "#59a6ed"];
const defaults: DashboardData = { totalAvailableQuizzes: 0, completedQuizzes: 0, averageScore: 0, highestScore: 0, recentActivity: [], popularCategories: [] };

export function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/users/dashboard-stats").then(({ data }) => setStats(data.data)).catch((reason) => setError(getErrorMessage(reason))).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loading"><span className="spinner" /> Loading your dashboard…</div>;
  const data = stats ?? defaults;
  return (
    <div className="dashboard-page content-page">
      <div className="page-heading dashboard-heading"><div><div className="eyebrow">YOUR LEARNING SPACE</div><h1>Good to see you, <span className="gradient-text">{user?.username ?? "learner"}.</span></h1><p>A little practice today keeps your knowledge moving forward.</p></div><Link to="/categories" className="button"><Sparkles size={16} /> Find a new challenge</Link></div>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <section className="stats-grid">
        <StatCard icon={BookOpenCheck} label="Available quizzes" value={data.totalAvailableQuizzes} note="Across all topics" tone="violet" />
        <StatCard icon={CircleCheck} label="Quizzes completed" value={data.completedQuizzes} note="Your learning journey" tone="green" />
        <StatCard icon={TrendingUp} label="Average score" value={`${data.averageScore}%`} note="Across your attempts" tone="blue" />
        <StatCard icon={Award} label="Personal best" value={`${data.highestScore}%`} note="Your highest score" tone="amber" />
      </section>
      <div className="dashboard-columns">
        <section className="panel recent-panel"><div className="panel-heading"><div><span className="panel-kicker">KEEP YOUR MOMENTUM</span><h2>Recent activity</h2></div><Link to="/history" className="panel-link">View all <ArrowRight size={14} /></Link></div>
          {data.recentActivity.length ? <div className="activity-list">{data.recentActivity.map((item) => <Link className="activity-item" to={`/results/${item.id}`} key={item.id}><span className="activity-mark"><Activity size={17} /></span><div className="activity-copy"><strong>{item.quizTitle}</strong><span>{item.category} <i /> {item.difficulty} <i /> {new Date(item.completedAt).toLocaleDateString()}</span></div><div className="activity-score"><strong>{item.percentage}%</strong><small>{item.score}/{item.totalQuestions} correct</small></div><ChevronRight size={16} className="activity-chevron" /></Link>)}</div> : <EmptyState title="Your story starts here" text="Complete your first quiz and your recent activity will show up here." action="Explore quizzes" href="/categories" />}
        </section>
        <section className="panel popular-panel"><div className="panel-heading"><div><span className="panel-kicker">FIND YOUR NEXT TOPIC</span><h2>Popular categories</h2></div></div>
          {data.popularCategories.length ? <><div className="popular-chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data.popularCategories} dataKey="attempts" nameKey="name" innerRadius={48} outerRadius={72} paddingAngle={5} stroke="none">{data.popularCategories.map((entry, index) => <Cell key={entry.name} fill={palette[index % palette.length]} />)}</Pie><Tooltip contentStyle={{ background: "#151d31", border: "1px solid #29334b", borderRadius: 10, color: "#fff" }} /></PieChart></ResponsiveContainer><div className="chart-center"><strong>{data.popularCategories.reduce((sum, item) => sum + item.attempts, 0)}</strong><span>attempts</span></div></div><div className="category-legend">{data.popularCategories.map((item, index) => <Link to={`/categories/${encodeURIComponent(item.name)}`} key={item.name}><span><i style={{ background: palette[index % palette.length] }} />{item.name}</span><strong>{item.average}%</strong></Link>)}</div></> : <EmptyState title="Explore eight topics" text="Find a subject that sparks your interest." action="Browse categories" href="/categories" />}
        </section>
      </div>
      <section className="streak-banner"><div className="streak-icon"><Flame size={22} /></div><div><strong>Every expert started with one question.</strong><span>Build your confidence at your own pace — there’s always time for a quick challenge.</span></div><Link to="/categories">Let’s go <ArrowRight size={15} /></Link></section>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, note, tone }: { icon: typeof Activity; label: string; value: string | number; note: string; tone: string }) {
  return <article className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={18} /></div><span className="stat-label">{label}</span><strong className="stat-value">{value}</strong><span className="stat-note">{note}</span></article>;
}

export function EmptyState({ title, text, action, href }: { title: string; text: string; action: string; href: string }) {
  return <div className="empty-state"><div className="empty-icon"><Target size={19} /></div><strong>{title}</strong><p>{text}</p><Link to={href}>{action} <ArrowRight size={14} /></Link></div>;
}
