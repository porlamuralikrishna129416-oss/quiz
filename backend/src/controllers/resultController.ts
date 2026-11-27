import type { Request, Response } from "express";
import { Result } from "../models/Result.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const myResults = asyncHandler(async (req: Request, res: Response) => {
  const results = await Result.find({ userId: req.userId })
    .populate("quizId", "title")
    .sort({ completedAt: -1 })
    .limit(100)
    .lean();
  res.json({
    success: true,
    data: results.map((result) => ({
      id: result._id.toString(),
      quizTitle: (result.quizId as unknown as { title?: string } | null)?.title ?? `${result.category} quiz`,
      category: result.category,
      difficulty: result.difficulty,
      score: result.score,
      totalQuestions: result.totalQuestions,
      percentage: result.percentage,
      completedAt: result.completedAt,
    })),
  });
});

export const getResult = asyncHandler(async (req: Request, res: Response) => {
  const result = await Result.findOne({ _id: req.params.id, userId: req.userId }).populate("quizId");
  if (!result) {
    res.status(404).json({ success: false, message: "Result not found" });
    return;
  }
  const quiz = result.quizId as unknown as {
    title: string;
    questions: Array<{ _id: { toString(): string }; text: string; options: string[]; explanation: string }>;
  };
  res.json({
    success: true,
    data: {
      id: result.id,
      quizTitle: quiz.title,
      category: result.category,
      difficulty: result.difficulty,
      score: result.score,
      totalQuestions: result.totalQuestions,
      percentage: result.percentage,
      passed: result.percentage >= 60,
      completedAt: result.completedAt,
      review: quiz.questions.map((question) => {
        const answer = Array.from(result.answers).find(
          (item) => item.questionId.toString() === question._id.toString(),
        );
        return {
          questionId: question._id.toString(),
          question: question.text,
          options: question.options,
          selectedAnswer: answer?.selectedAnswer ?? null,
          correctAnswer: answer?.correctAnswer ?? 0,
          isCorrect: answer?.isCorrect ?? false,
          explanation: question.explanation,
        };
      }),
    },
  });
});
