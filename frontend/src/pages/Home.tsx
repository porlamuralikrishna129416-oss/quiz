import { ArrowDownRight, ArrowRight, Award, BrainCircuit, Check, ChevronRight, CirclePlay, Compass, ShieldCheck, Sparkles, Target, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const highlights = [
  { icon: BrainCircuit, title: "Learn actively", text: "Turn what you know into knowledge you can actually use." },
  { icon: Target, title: "Make it measurable", text: "See your progress, celebrate small wins, and keep improving." },
  { icon: ShieldCheck, title: "Fair by design", text: "Every answer is checked securely, with clear explanations after." },
];

export function Home() {
  const { user } = useAuth();
  return (
    <div className="landing-page">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> YOUR NEXT BREAKTHROUGH STARTS HERE</div>
          <h1>Make learning<br />feel like a <span className="gradient-text">win.</span></h1>
          <p>Small challenges. Big momentum. Put your knowledge to the test and see just how far a little curiosity can take you.</p>
          <div className="hero-actions">
            <Link to={user ? "/categories" : "/register"} className="button">{user ? "Explore quizzes" : "Start your journey"} <ArrowRight size={17} /></Link>
            <Link to="/about" className="text-button"><CirclePlay size={18} /> Get to know us</Link>
          </div>
          <div className="hero-social"><div className="avatar-stack"><span>J</span><span>M</span><span>A</span><span>+</span></div><div><strong>Curious minds welcome</strong><small>Pick a topic. Find your edge.</small></div></div>
        </div>
        <div className="hero-visual">
          <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
          <div className="float-chip chip-top"><Sparkles size={15} /> A little progress, every day</div>
          <div className="quiz-preview">
            <div className="preview-head"><div className="preview-icon"><BrainCircuit size={20} /></div><div><span>QUICK CHALLENGE</span><strong>Web Development</strong></div><span className="preview-points">+120 xp</span></div>
            <div className="preview-progress"><span /></div>
            <span className="preview-kicker">QUESTION 04 <span>OF 10</span></span>
            <h3>Which CSS layout model is designed for one-dimensional content?</h3>
            <div className="preview-option">Grid <span>A</span></div>
            <div className="preview-option selected">Flexbox <span><Check size={14} /></span></div>
            <div className="preview-option">Float <span>C</span></div>
            <div className="preview-option">Positioning <span>D</span></div>
            <button className="preview-next">That’s my answer <ArrowRight size={15} /></button>
          </div>
          <div className="float-chip chip-bottom"><Award size={17} /><span><strong>Nice work!</strong><small>You're building a streak</small></span></div>
          <div className="hero-spark spark-one">✦</div><div className="hero-spark spark-two">✦</div>
        </div>
      </section>
      <div className="trust-row"><span>MADE FOR THE MOMENT YOU GET CURIOUS</span><div><span>01 — Choose a topic</span><ArrowDownRight size={14} /><span>02 — Take the challenge</span><ArrowDownRight size={14} /><span>03 — Grow your edge</span></div></div>
      <section className="section-block home-benefits">
        <div className="section-intro"><div className="eyebrow">A BETTER WAY TO LEARN</div><h2>Knowledge that <span className="gradient-text">sticks.</span></h2><p>No pressure. No endless lectures. Just focused practice and a more rewarding way to learn something new.</p></div>
        <div className="benefit-grid">{highlights.map(({ icon: Icon, title, text }, index) => <article className="benefit-card" key={title}><div className={`benefit-icon icon-tone-${index}`}><Icon size={20} /></div><span className="benefit-number">0{index + 1}</span><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>
      <section className="closing-cta"><div className="cta-glow" /><div><div className="eyebrow">A GOOD QUESTION CAN CHANGE YOUR DAY</div><h2>Ready to find out<br />what you know?</h2></div><Link to={user ? "/categories" : "/register"} className="button button-light">Take your first quiz <ChevronRight size={18} /></Link></section>
    </div>
  );
}
