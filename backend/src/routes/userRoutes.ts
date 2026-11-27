import { Router } from "express";
import { dashboardStats, profile, updateProfile } from "../controllers/userController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);
router.get("/profile", profile);
router.put("/profile", updateProfile);
router.get("/dashboard-stats", dashboardStats);

export default router;
