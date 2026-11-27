import { ArrowLeft, ArrowRight, BookOpenCheck, Check, ChevronLeft, ChevronRight, CircleCheck, CircleX, Clock3, Flag, RotateCcw, Send, Sparkles } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, getErrorMessage } from "../lib/api";
import type { QuizQuestion, QuizResult, QuizSummary } from "../types";

const levels = [
  { name: "Easy", title: "Start with the essentials", text: "A friendly warm-up to build a strong foundation.", tone: "level-easy", duration: "10 questions · 15 minutes" },
  { name: "Moderate", title: "Put it into practice", text: "Connect concepts and apply what you already know.", tone: "level-moderate", duration: "10 questions · 15 minutes" },
  { name: "Difficult", title: "Stretch your thinking", text: "Take on deeper concepts and a rewarding challenge.", tone: "level-difficult", duration: "10 questions · 15 minutes" },
];

export function CategoriesPage() {
  const [quizzes, setQuizzes] = useState<QuizSummary[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get("/quizzes").then(({ data }) => setQuizzes(data.data)).catch((reason) => setError(getErrorMessage(reason)));
  }, []);
  const categoryNames = [...new Set((quizzes ?? []).map((quiz) => quiz.category))];
  return <div className="content-page category-page"><div className="page-heading"><div><div className="eyebrow">THE CURIOSITY COLLECTION</div><h1>What are you <span className="gradient-text">in the mood for?</span></h1><p>Choose a topic that catches your eye. Your next “aha” moment could be anywhere.</p></div></div>
    {error && <div className="alert alert-error">{error}</div>}
    {!quizzes ? <div className="page-loading"><span className="spinner" /> Finding your next topic…</div> : categoryNames.length === 0 ? <div className="panel"><div className="empty-state"><strong>Quizzes are being prepared</strong><p>Please check back once the quiz library has been seeded.</p></div></div> : <div className="category-grid">{categoryNames.map((name, i) => {
      const count = quizzes.filter((quiz) => quiz.category === name).length;
      const slug = encodeURIComponent(name);
      return <Link to={`/categories/${slug}`} className={`category-card cat-card-${i % 8}`} key={name}><span className="category-card-index">0{i + 1}</span><div className="category-card-icon"><CategoryIcon index={i} /></div><h2>{name}</h2><p>{categoryDescription(name)}</p><div className="category-card-bottom"><span>{count} difficulty levels</span><span className="category-arrow"><ArrowRight size={17} /></span></div></Link>;
    })}</div>}
  </div>;
}

export function DifficultyPage() {
  const { category = "" } = useParams();
  const decodedCategory = decodeURIComponent(category);
  const [quizzes, setQuizzes] = useState<QuizSummary[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get("/quizzes").then(({ data }) => setQuizzes(data.data)).catch((reason) => setError(getErrorMessage(reason)));
  }, []);
  const available = quizzes?.filter((quiz) => quiz.category === decodedCategory) ?? [];
  return <div className="content-page difficulty-page"><Link to="/categories" className="back-link"><ArrowLeft size={15} /> All categories</Link><div className="page-heading"><div><div className="eyebrow">PICK YOUR PACE</div><h1>{decodedCategory} <span className="gradient-text">starts here.</span></h1><p>Choose the kind of challenge that feels right for today. You can always try another level next time.</p></div></div>
    {error && <div className="alert alert-error">{error}</div>}
    {!quizzes ? <div className="page-loading"><span className="spinner" /> Loading difficulty levels…</div> : <div className="difficulty-grid">{levels.map((level, index) => {
      const quiz = available.find((item) => item.difficulty === level.name);
      return <article className={`difficulty-card ${level.tone}${!quiz ? " disabled" : ""}`} key={level.name}><div className="difficulty-top"><span className="difficulty-num">0{index + 1}</span><span className="difficulty-badge">{level.name}</span></div><div className="difficulty-illustration"><CategoryIcon index={index + 1} /></div><h2>{level.title}</h2><p>{level.text}</p><div className="difficulty-details"><span><BookOpenCheck size={14} /> {level.duration}</span><span><Clock3 size={14} /> Timed challenge</span></div>{quiz ? <Link to={`/quiz/${quiz.id}`} className="button difficulty-action">Take this level <ArrowRight size={16} /></Link> : <button className="button difficulty-action" disabled>Currently unavailable</button>}</article>;
    })}</div>}
  </div>;
}

export function QuizPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<QuizSummary | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [current, setCurrent] = useState(0);
  const [remaining, setRemaining] = useState(15 * 60);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get(`/quizzes/${id}`), api.get(`/quizzes/${id}/questions`)])
      .then(([quizResponse, questionResponse]) => {
        setQuiz(quizResponse.data.data);
        setQuestions(questionResponse.data.data.questions);
      })
      .catch((reason) => setError(getErrorMessage(reason)))
      .finally(() => setLoading(false));
  }, [id]);

  const submit = useCallback(async () => {
    if (submitting || questions.length !== 10) return;
    setSubmitting(true);
    setError("");
    try {
      const { data } = await api.post(`/quizzes/${id}/submit`, {
        answers: questions.map((question) => ({
          questionId: question.id,
          selectedAnswer: answers[question.id] ?? null,
        })),
      });
      navigate(`/results/${data.data.resultId}`, { replace: true });
    } catch (reason) {
      setError(getErrorMessage(reason));
      setSubmitting(false);
    }
  }, [answers, id, navigate, questions, submitting]);

  useEffect(() => {
    if (loading || submitting || remaining <= 0) return;
    const timer = window.setInterval(() => setRemaining((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [loading, remaining, submitting]);

  useEffect(() => {
    if (remaining === 0 && !loading && !submitting) void submit();
  }, [remaining, loading, submitting, submit]);

  const answeredCount = Object.keys(answers).length;
  const question = questions[current];
  const timeLabel = `${Math.floor(remaining / 60).toString().padStart(2, "0")}:${(remaining % 60).toString().padStart(2, "0")}`;

  if (loading) return <div className="page-loading"><span className="spinner" /> Preparing your quiz…</div>;
  if (error && !questions.length) return <div className="content-page"><div className="alert alert-error">{error}</div><Link to="/categories" className="back-link"><ArrowLeft size={15} /> Back to quizzes</Link></div>;
  if (!quiz || !question) return <div className="content-page"><div className="panel"><div className="empty-state"><strong>Quiz not available</strong><p>We couldn’t find this quiz. Choose another from the library.</p><Link to="/categories">Browse quizzes <ArrowRight size={14} /></Link></div></div></div>;

  return <div className="quiz-page content-page"><div className="quiz-topline"><Link to={`/categories/${encodeURIComponent(quiz.category)}`} className="back-link"><ArrowLeft size={15} /> Leave quiz</Link><div className={`quiz-timer${remaining < 60 ? " urgent" : ""}`}><Clock3 size={16} /><span>{timeLabel}</span><small>remaining</small></div></div>
    <div className="quiz-meta"><div><span className="eyebrow">{quiz.category.toUpperCase()} / {quiz.difficulty.toUpperCase()}</span><h1>{quiz.title}</h1></div><span className="question-count">{answeredCount} <i>/</i> {questions.length} answered</span></div>
    <div className="quiz-progress-track"><span style={{ width: `${((current + 1) / questions.length) * 100}%` }} /></div>
    <div className="quiz-layout"><section className="question-panel"><div className="question-top"><span>QUESTION {String(current + 1).padStart(2, "0")}</span><span>{question ? `${current + 1} of ${questions.length}` : ""}</span></div><h2>{question.text}</h2><div className="answer-options">{question.options.map((option, index) => <button key={option} onClick={() => setAnswers((previous) => ({ ...previous, [question.id]: index }))} className={`answer-option${answers[question.id] === index ? " chosen" : ""}`} aria-pressed={answers[question.id] === index}><span className="option-letter">{String.fromCharCode(65 + index)}</span><span>{option}</span>{answers[question.id] === index && <Check size={17} className="option-check" />}</button>)}</div><div className="question-controls"><button className="button button-outline" onClick={() => setCurrent((value) => Math.max(0, value - 1))} disabled={current === 0}><ChevronLeft size={17} /> Previous</button><button className="button" onClick={() => current === questions.length - 1 ? void submit() : setCurrent((value) => Math.min(questions.length - 1, value + 1))} disabled={submitting}>{current === questions.length - 1 ? <><Send size={16} /> Submit quiz</> : <>Next question <ChevronRight size={17} /></>}</button></div>{error && <div className="alert alert-error">{error}</div>}</section>
      <aside className="question-sidebar"><div className="panel-kicker">QUESTION MAP</div><h3>Your progress</h3><div className="question-map">{questions.map((item, index) => <button key={item.id} className={`map-number${index === current ? " current" : ""}${answers[item.id] !== undefined ? " answered" : ""}`} onClick={() => setCurrent(index)} aria-label={`Go to question ${index + 1}${answers[item.id] !== undefined ? ", answered" : ", unanswered"}`}>{index + 1}</button>)}</div><div className="map-legend"><span><i className="legend-current" />Current</span><span><i className="legend-answered" />Answered</span><span><i className="legend-unanswered" />Unanswered</span></div><div className="quiz-tip"><Sparkles size={16} /><p>Take your time. You can revisit any question before submitting.</p></div><button className="submit-text-button" onClick={() => void submit()} disabled={submitting}><Flag size={15} /> {submitting ? "Submitting…" : "Finish and submit"}</button></aside>
    </div>
  </div>;
}

export function ResultPage() {
  const { id = "" } = useParams();
  const [result, setResult] = useState<QuizResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get(`/results/${id}`).then(({ data }) => setResult(data.data)).catch((reason) => setError(getErrorMessage(reason))).finally(() => setLoading(false));
  }, [id]);
  if (loading) return <div className="page-loading"><span className="spinner" /> Gathering your results…</div>;
  if (!result) return <div className="content-page"><div className="alert alert-error">{error || "Result not found."}</div><Link to="/history" className="back-link"><ArrowLeft size={15} /> Your history</Link></div>;
  const passed = result.percentage >= 60;
  return <div className="content-page result-page"><div className="result-celebration"><div className={`result-medal ${passed ? "passed" : ""}`}>{passed ? <CircleCheck size={31} /> : <Sparkles size={29} />}</div><div className="eyebrow">{passed ? "THAT'S A WIN" : "EVERY ATTEMPT COUNTS"}</div><h1>{passed ? "Look at you, showing up." : "A good start to something."}</h1><p>{passed ? "You’ve put your knowledge to the test and come away stronger." : "You’ve got a clearer picture of what to explore next. That’s progress."}</p></div>
    <div className="result-summary"><div className="result-score"><span>YOUR SCORE</span><strong>{result.percentage}<small>%</small></strong><div className={`result-status ${passed ? "success" : "needs-work"}`}>{passed ? "Challenge passed" : "Keep practicing"}</div></div><div className="result-summary-details"><div><span>Correct answers</span><strong>{result.score} <small>/ {result.totalQuestions}</small></strong></div><div><span>Topic</span><strong>{result.category}</strong></div><div><span>Difficulty</span><strong>{result.difficulty}</strong></div><div><span>Completed</span><strong>{new Date(result.completedAt).toLocaleDateString()}</strong></div></div><div className="result-donut"><div className="result-donut-ring" style={{ background: `conic-gradient(#9b7afa ${result.percentage * 3.6}deg, #263049 0deg)` }}><div><strong>{result.score}</strong><span>correct</span></div></div></div></div>
    <div className="result-review-heading"><div><div className="eyebrow">LEARN FROM EVERY ANSWER</div><h2>Let’s look back.</h2><p>Review the explanations and make every question count.</p></div><Link to="/categories" className="button"><RotateCcw size={16} /> Try another quiz</Link></div>
    <div className="review-list">{result.review.map((item, index) => <article className="review-card" key={item.questionId}><div className="review-heading"><span className="review-number">Q{String(index + 1).padStart(2, "0")}</span><span className={`review-result${item.isCorrect ? " correct" : " incorrect"}`}>{item.isCorrect ? <><CircleCheck size={15} /> Correct</> : <><CircleX size={15} /> {item.selectedAnswer === null ? "Not answered" : "Incorrect"}</>}</span></div><h3>{item.question}</h3><div className="review-options">{item.options.map((option, optionIndex) => <div key={optionIndex} className={`review-option${optionIndex === item.correctAnswer ? " review-correct" : ""}${optionIndex === item.selectedAnswer && !item.isCorrect ? " review-wrong" : ""}`}><span>{String.fromCharCode(65 + optionIndex)}</span>{option}{optionIndex === item.correctAnswer && <Check size={14} />}</div>)}</div><div className="explanation-box"><Sparkles size={15} /><p><strong>Why:</strong> {item.explanation}</p></div></article>)}</div>
  </div>;
}

export function CategoryIcon({ index }: { index: number }) {
  const icons = [BookOpenCheck, ActivityIcon, CircleCheck, Sparkles, TargetIcon, RotateCcw, Clock3, Send];
  const Icon = icons[index % icons.length];
  return <Icon size={22} />;
}

function ActivityIcon({ size }: { size: number }) { return <BookOpenCheck size={size} />; }
function TargetIcon({ size }: { size: number }) { return <CircleCheck size={size} />; }
function categoryDescription(name: string) {
  const descriptions: Record<string, string> = {
    Programming: "Think in algorithms, patterns, and the building blocks of code.",
    "Web Development": "Explore the tools and ideas that bring the web to life.",
    Cybersecurity: "Practice spotting risks and protecting digital systems.",
    "Database Management": "Discover how information is stored, shaped, and queried.",
    "General Knowledge": "A little bit of everything for the endlessly curious.",
    "Aptitude and Reasoning": "Find the patterns, test the logic, trust your reasoning.",
    "Operating Systems": "Look under the hood of the software powering your devices.",
    "Computer Networks": "Follow the connections that keep the digital world moving.",
  };
  return descriptions[name] ?? "Explore the ideas, concepts, and questions behind this topic.";
}
