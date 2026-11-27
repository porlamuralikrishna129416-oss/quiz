import { Router } from "express";
import { getQuestions, getQuiz, listCategories, listQuizzes, submitQuiz } from "../controllers/quizController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", listQuizzes);
router.get("/categories", listCategories);
router.get("/:id/questions", requireAuth, getQuestions);
router.post("/:id/submit", requireAuth, submitQuiz);
router.get("/:id", getQuiz);

export default router;
