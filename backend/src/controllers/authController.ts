import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { User } from "../models/User.js";
import { signToken } from "../utils/jwt.js";
import type { AuthenticatedRequest } from "../types/index.js";

// ─── Validation Schemas ────────────────────────────────────────────────────────

export const registerSchema = z.object({
    name: z
        .string({ required_error: "Name is required." })
        .trim()
        .min(2, "Name must be at least 2 characters long.")
        .max(80, "Name cannot exceed 80 characters."),
    email: z
        .string({ required_error: "Email address is required." })
        .email("Please provide a valid email address.")
        .toLowerCase(),
    password: z
        .string({ required_error: "Password is required." })
        .min(8, "Password must be at least 8 characters long.")
        .regex(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
            "Password must contain at least one uppercase letter, one lowercase letter, and one number."
        ),
});

export const loginSchema = z.object({
    email: z
        .string({ required_error: "Email address is required." })
        .email("Please provide a valid email address.")
        .toLowerCase(),
    password: z.string({ required_error: "Password is required." }).min(1, "Password cannot be empty."),
});

// ─── Controllers ───────────────────────────────────────────────────────────────

/**
 * POST /api/v1/auth/register
 * Register a new user
 */
export async function register(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { name, email, password } = req.body as z.infer<typeof registerSchema>;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            res.status(409).json({
                success: false,
                message: `An account with the email "${email}" already exists. Please log in or use a different email address.`,
            });
            return;
        }

        const user = await User.create({ name, email, password });
        const token = signToken({ userId: user._id.toString(), email: user.email });

        res.status(201).json({
            success: true,
            message: "Account created successfully! Welcome to AI Study Planner.",
            data: {
                token,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    createdAt: user.createdAt,
                },
            },
        });
    } catch (error) {
        next(error);
    }
}

/**
 * POST /api/v1/auth/login
 * Authenticate a user and return a token
 */
export async function login(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { email, password } = req.body as z.infer<typeof loginSchema>;

        // Explicitly select password since it's excluded by default
        const user = await User.findOne({ email }).select("+password");

        if (!user) {
            res.status(401).json({
                success: false,
                message:
                    "Invalid email or password. Please check your credentials and try again.",
            });
            return;
        }

        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            res.status(401).json({
                success: false,
                message:
                    "Invalid email or password. Please check your credentials and try again.",
            });
            return;
        }

        const token = signToken({ userId: user._id.toString(), email: user.email });

        res.status(200).json({
            success: true,
            message: "Logged in successfully. Welcome back!",
            data: {
                token,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    createdAt: user.createdAt,
                },
            },
        });
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/v1/auth/me
 * Get the authenticated user's profile
 */
export async function getMe(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { userId } = (req as AuthenticatedRequest).user;

        const user = await User.findById(userId);
        if (!user) {
            res.status(404).json({
                success: false,
                message:
                    "User account not found. It may have been deleted. Please register again.",
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Profile retrieved successfully.",
            data: { user },
        });
    } catch (error) {
        next(error);
    }
}
