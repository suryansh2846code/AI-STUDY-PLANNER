import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { requireAuth } from "../middleware/auth.js";
import {
    generate,
    getMyPlans,
    getPlanById,
    deletePlan,
    generatePlanSchema,
} from "../controllers/planController.js";

const router = Router();

// All plan routes require authentication
router.use(requireAuth);

/**
 * @route   POST /api/v1/plans/generate
 * @desc    Generate a new AI-powered study plan
 * @access  Private
 * @body    { subjects, examDate, dailyHours, difficulty, notes? }
 */
router.post("/generate", validate(generatePlanSchema), generate);

/**
 * @route   GET /api/v1/plans
 * @desc    Get all study plans for the authenticated user (paginated)
 * @access  Private
 * @query   page (default: 1), limit (default: 10, max: 50)
 */
router.get("/", getMyPlans);

/**
 * @route   GET /api/v1/plans/:id
 * @desc    Get a single study plan by ID
 * @access  Private
 */
router.get("/:id", getPlanById);

/**
 * @route   DELETE /api/v1/plans/:id
 * @desc    Delete a study plan by ID
 * @access  Private
 */
router.delete("/:id", deletePlan);

export default router;
