import { Router } from "express";
import { getResult, myResults } from "../controllers/resultController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);
router.get("/my-results", myResults);
router.get("/:id", getResult);

export default router;
