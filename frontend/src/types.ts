export interface User {
  id: string;
  username: string;
  email: string;
  createdAt: string;
}

export interface QuizSummary {
  id: string;
  title: string;
  category: string;
  difficulty: "Easy" | "Moderate" | "Difficult";
  description: string;
}

export interface QuizQuestion {
  id: string;
  text: string;
  options: string[];
}

export interface ReviewAnswer {
  questionId: string;
  question: string;
  options: string[];
  selectedAnswer: number | null;
  correctAnswer: number;
  isCorrect: boolean;
  explanation: string;
}

export interface QuizResult {
  resultId?: string;
  id?: string;
  quizTitle?: string;
  category: string;
  difficulty: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  completedAt: string;
  review: ReviewAnswer[];
}

export interface Activity {
  id: string;
  quizTitle: string;
  category: string;
  difficulty: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  completedAt: string;
}

export interface DashboardData {
  totalAvailableQuizzes: number;
  completedQuizzes: number;
  averageScore: number;
  highestScore: number;
  recentActivity: Activity[];
  popularCategories: Array<{ name: string; attempts: number; average: number }>;
}
