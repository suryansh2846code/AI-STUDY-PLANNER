import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { requireAuth } from "../middleware/auth.js";
import {
    register,
    login,
    getMe,
    registerSchema,
    loginSchema,
} from "../controllers/authController.js";

const router = Router();

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register a new user
 * @access  Public
 * @body    { name: string, email: string, password: string }
 */
router.post("/register", validate(registerSchema), register);

/**
 * @route   POST /api/v1/auth/login
 * @desc    Authenticate user and get token
 * @access  Public
 * @body    { email: string, password: string }
 */
router.post("/login", validate(loginSchema), login);

/**
 * @route   GET /api/v1/auth/me
 * @desc    Get the currently authenticated user's profile
 * @access  Private (Bearer token required)
 */
router.get("/me", requireAuth, getMe);

export default router;
