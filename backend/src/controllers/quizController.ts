import type { Request, Response } from "express";
import { Quiz } from "../models/Quiz.js";
import { Result } from "../models/Result.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { parseBody, submitSchema } from "../validators/schemas.js";

export const listQuizzes = asyncHandler(async (_req: Request, res: Response) => {
  const quizzes = await Quiz.find().select("title category difficulty description").sort({ category: 1, difficulty: 1 }).lean();
  res.json({ success: true, data: quizzes.map((quiz) => ({ id: quiz._id.toString(), title: quiz.title, category: quiz.category, difficulty: quiz.difficulty, description: quiz.description })) });
});

export const listCategories = asyncHandler(async (_req: Request, res: Response) => {
  const categories = await Quiz.aggregate([
    { $group: { _id: "$category", count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, name: "$_id", quizCount: "$count" } },
  ]);
  res.json({ success: true, data: categories });
});

export const getQuiz = asyncHandler(async (req: Request, res: Response) => {
  const quiz = await Quiz.findById(req.params.id).select("-questions.correctAnswer -questions.explanation");
  if (!quiz) {
    res.status(404).json({ success: false, message: "Quiz not found" });
    return;
  }
  res.json({
    success: true,
    data: { id: quiz.id, title: quiz.title, category: quiz.category, difficulty: quiz.difficulty, description: quiz.description },
  });
});

export const getQuestions = asyncHandler(async (req: Request, res: Response) => {
  const quiz = await Quiz.findById(req.params.id).select("-questions.correctAnswer -questions.explanation");
  if (!quiz) {
    res.status(404).json({ success: false, message: "Quiz not found" });
    return;
  }
  res.json({
    success: true,
    data: {
      id: quiz.id,
      title: quiz.title,
      category: quiz.category,
      difficulty: quiz.difficulty,
      description: quiz.description,
      questions: Array.from(quiz.questions).map((question) => ({
        id: question.id,
        text: question.text,
        options: question.options,
      })),
    },
  });
});

export const submitQuiz = asyncHandler(async (req: Request, res: Response) => {
  const input = parseBody(submitSchema, req.body);
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) {
    res.status(404).json({ success: false, message: "Quiz not found" });
    return;
  }
  const questions = Array.from(quiz.questions);
  const submittedIds = input.answers.map((answer) => answer.questionId);
  if (new Set(submittedIds).size !== submittedIds.length || questions.some((question) => !submittedIds.includes(question.id))) {
    res.status(400).json({ success: false, message: "Answers must include each quiz question exactly once" });
    return;
  }

  const answers = questions.map((question) => {
    const submitted = input.answers.find((answer) => answer.questionId === question.id);
    const selectedAnswer = submitted?.selectedAnswer ?? null;
    return {
      questionId: question._id,
      selectedAnswer,
      correctAnswer: question.correctAnswer,
      isCorrect: selectedAnswer === question.correctAnswer,
    };
  });
  const score = answers.filter((answer) => answer.isCorrect).length;
  const percentage = Math.round((score / questions.length) * 100);
  const result = await Result.create({
    userId: req.userId,
    quizId: quiz._id,
    category: quiz.category,
    difficulty: quiz.difficulty,
    score,
    totalQuestions: questions.length,
    percentage,
    answers,
  });
  res.status(201).json({
    success: true,
    data: {
      resultId: result.id,
      category: quiz.category,
      difficulty: quiz.difficulty,
      score,
      totalQuestions: questions.length,
      percentage,
      passed: percentage >= 60,
      completedAt: result.completedAt,
      review: questions.map((question) => {
        const answer = answers.find((item) => item.questionId.toString() === question.id);
        return {
          questionId: question.id,
          question: question.text,
          options: question.options,
          selectedAnswer: answer?.selectedAnswer ?? null,
          correctAnswer: question.correctAnswer,
          isCorrect: answer?.isCorrect ?? false,
          explanation: question.explanation,
        };
      }),
    },
  });
});
