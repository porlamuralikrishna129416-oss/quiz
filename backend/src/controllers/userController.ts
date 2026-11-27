import type { Request, Response } from "express";
import { User } from "../models/User.js";
import { Result } from "../models/Result.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { parseBody, profileSchema } from "../validators/schemas.js";

export const profile = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.userId).select("username email createdAt");
  if (!user) {
    res.status(404).json({ success: false, message: "User not found" });
    return;
  }
  const results = await Result.find({ userId: req.userId }).sort({ completedAt: -1 }).limit(5).lean();
  res.json({ success: true, data: { user, recentActivity: results } });
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const input = parseBody(profileSchema, req.body);
  const user = await User.findByIdAndUpdate(req.userId, { username: input.username }, { new: true, runValidators: true }).select("username email createdAt");
  if (!user) {
    res.status(404).json({ success: false, message: "User not found" });
    return;
  }
  res.json({ success: true, data: { user } });
});

export const dashboardStats = asyncHandler(async (req: Request, res: Response) => {
  const [results, quizCount] = await Promise.all([
    Result.find({ userId: req.userId }).sort({ completedAt: -1 }).limit(5).populate("quizId", "title").lean(),
    (await import("../models/Quiz.js")).Quiz.countDocuments(),
  ]);
  const [summary] = await Result.aggregate([
    { $match: { userId: req.userId } },
    { $group: { _id: null, completed: { $sum: 1 }, average: { $avg: "$percentage" }, highest: { $max: "$percentage" } } },
  ]);
  const categories = await Result.aggregate([
    { $group: { _id: "$category", attempts: { $sum: 1 }, average: { $avg: "$percentage" } } },
    { $sort: { attempts: -1, _id: 1 } },
    { $limit: 5 },
  ]);
  res.json({
    success: true,
    data: {
      totalAvailableQuizzes: quizCount,
      completedQuizzes: summary?.completed ?? 0,
      averageScore: Math.round(summary?.average ?? 0),
      highestScore: summary?.highest ?? 0,
      recentActivity: results.map((result) => ({
        id: result._id.toString(),
        quizTitle: (result.quizId as unknown as { title?: string } | null)?.title ?? `${result.category} quiz`,
        category: result.category,
        difficulty: result.difficulty,
        score: result.score,
        totalQuestions: result.totalQuestions,
        percentage: result.percentage,
        completedAt: result.completedAt,
      })),
      popularCategories: categories.map((item) => ({ name: item._id, attempts: item.attempts, average: Math.round(item.average) })),
    },
  });
});
