import { ArrowUpRight, BookOpenCheck, BrainCircuit, Compass, Eye, GraduationCap, Layers3, Lightbulb, ShieldCheck, Sparkles, Target, Telescope } from "lucide-react";
import { Link } from "react-router-dom";

const objectives = [
  { icon: Target, title: "Make progress visible", text: "Give every learner a clear picture of where they are and where they can go." },
  { icon: Lightbulb, title: "Build real understanding", text: "Pair every result with an explanation that helps a concept click." },
  { icon: Compass, title: "Keep curiosity moving", text: "Create a welcoming place to explore a wide range of practical topics." },
];
const categories = ["Programming", "Web Development", "Cybersecurity", "Database Management", "General Knowledge", "Aptitude & Reasoning", "Operating Systems", "Computer Networks"];

export function About() {
  return (
    <div className="content-page about-page">
      <section className="about-hero">
        <div className="eyebrow"><span className="eyebrow-dot" /> THE STORY BEHIND THE QUIZ</div>
        <h1>Curiosity deserves<br />a <span className="gradient-text">better playground.</span></h1>
        <p>QuizMaster turns the everyday “I wonder if I know this” into a rewarding moment of discovery.</p>
        <div className="about-hero-stats"><div><strong>08</strong><span>thoughtful categories</span></div><div><strong>03</strong><span>levels to explore</span></div><div><strong>10</strong><span>questions per challenge</span></div></div>
        <div className="about-illustration"><div className="illustration-ring ring-a" /><div className="illustration-ring ring-b" /><div className="illustration-main"><BookOpenCheck size={48} /></div><span className="illustration-bubble bubble-a"><Sparkles size={18} /></span><span className="illustration-bubble bubble-b"><BrainCircuit size={18} /></span><span className="illustration-bubble bubble-c"><GraduationCap size={19} /></span></div>
      </section>
      <section className="about-story-grid">
        <article className="story-card"><span className="card-kicker">01 / WHAT IS QUIZMASTER?</span><h2>A little challenge<br />with a lot of purpose.</h2><p>QuizMaster is a learning platform built around focused, friendly quizzes. Choose a subject, meet a challenge at your level, and get useful feedback that makes the next step easier.</p><div className="story-foot"><BookOpenCheck size={17} /> A learning companion, not a leaderboard.</div></article>
        <article className="story-card story-purple"><span className="card-kicker">02 / WHY WE BUILT IT</span><h2>Because practice<br />should feel good.</h2><p>Learning can be hard to sustain when progress is invisible. We wanted to make knowledge easier to revisit, practice more rewarding, and the next step obvious.</p><div className="story-foot"><HeartMark /> Designed for steady progress.</div></article>
      </section>
      <section className="section-block about-objectives">
        <div className="section-intro"><div className="eyebrow">WHAT WE CARE ABOUT</div><h2>Learning with <span className="gradient-text">intention.</span></h2></div>
        <div className="objective-grid">{objectives.map(({ icon: Icon, title, text }) => <article key={title} className="objective-card"><div className="benefit-icon"><Icon size={19} /></div><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>
      <section className="category-showcase">
        <div><div className="eyebrow">ROOM FOR EVERY KIND OF CURIOUS</div><h2>Find your next<br /><span className="gradient-text">rabbit hole.</span></h2><p>From the systems behind your screen to the patterns in a good puzzle, there’s always another angle to explore.</p><Link to="/categories" className="text-button">Explore the categories <ArrowUpRight size={16} /></Link></div>
        <div className="about-category-grid">{categories.map((name, i) => <div key={name}><span className={`category-dot dot-${i % 5}`} />{name}<span>0{i + 1}</span></div>)}</div>
      </section>
      <section className="levels-section"><div className="eyebrow">MEET YOURSELF WHERE YOU ARE</div><h2>Three steps. <span className="gradient-text">Your pace.</span></h2><div className="level-row"><div><span className="level-mark easy-mark">01</span><div><strong>Easy</strong><p>Build confidence with the essentials.</p></div></div><div><span className="level-mark medium-mark">02</span><div><strong>Moderate</strong><p>Connect ideas and put concepts to work.</p></div></div><div><span className="level-mark hard-mark">03</span><div><strong>Difficult</strong><p>Stretch your thinking with deeper challenges.</p></div></div></div></section>
      <section className="mission-vision"><article><div className="benefit-icon"><Telescope size={20} /></div><span className="card-kicker">OUR MISSION</span><h3>Make learning easier to return to.</h3><p>Give people an inviting, useful way to practice what matters to them and recognize the progress they make along the way.</p></article><article><div className="benefit-icon icon-tone-2"><Eye size={20} /></div><span className="card-kicker">OUR VISION</span><h3>A world that stays curious.</h3><p>We imagine learning as a lifelong habit: open, self-directed, and fueled by questions worth asking.</p></article></section>
      <section className="tech-strip"><span>BUILT WITH CARE</span><div><span><Layers3 size={15} /> React & TypeScript</span><span><ShieldCheck size={15} /> Secure by design</span><span><BrainCircuit size={15} /> Learning-first UX</span></div></section>
    </div>
  );
}

function HeartMark() { return <Sparkles size={17} />; }
