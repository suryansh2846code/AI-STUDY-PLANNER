import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { StudyPlan } from "../models/StudyPlan.js";
import { generateStudyPlan } from "../utils/gemini.js";
import type { AuthenticatedRequest } from "../types/index.js";

// ─── Validation Schema ─────────────────────────────────────────────────────────

export const generatePlanSchema = z.object({
    subjects: z
        .string({ required_error: "Subjects are required." })
        .trim()
        .min(1, "Please provide at least one subject."),
    examDate: z
        .string({ required_error: "Exam date is required." })
        .refine(
            (date) => {
                const d = new Date(date);
                return !isNaN(d.getTime()) && d > new Date();
            },
            { message: "Exam date must be a valid future date." }
        ),
    dailyHours: z.enum(
        ["1-2 hours", "3-4 hours", "5-6 hours", "8+ hours (Intensive)"],
        {
            required_error: "Daily study hours are required.",
            invalid_type_error:
                "Daily hours must be one of: 1-2 hours, 3-4 hours, 5-6 hours, 8+ hours (Intensive).",
        }
    ),
    difficulty: z.enum(["Beginner", "Intermediate", "Advanced"], {
        required_error: "Difficulty level is required.",
        invalid_type_error:
            "Difficulty must be one of: Beginner, Intermediate, or Advanced.",
    }),
    notes: z.string().max(1000, "Notes cannot exceed 1000 characters.").optional(),
});

// ─── Controllers ───────────────────────────────────────────────────────────────

/**
 * POST /api/v1/plans/generate
 * Generate a new AI study plan
 */
export async function generate(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { userId } = (req as AuthenticatedRequest).user;
        const body = req.body as z.infer<typeof generatePlanSchema>;

        const subjects = body.subjects
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);

        if (subjects.length === 0) {
            res.status(400).json({
                success: false,
                message:
                    "Please provide at least one subject. Separate multiple subjects with commas (e.g. Calculus, Physics).",
            });
            return;
        }

        // Call Gemini AI
        const planData = await generateStudyPlan({
            subjects,
            examDate: body.examDate,
            dailyHours: body.dailyHours,
            difficulty: body.difficulty,
            notes: body.notes,
        });

        // Save to database
        const title = `${subjects.join(", ")} — ${body.difficulty} Plan`;
        const studyPlan = await StudyPlan.create({
            userId,
            title,
            subjects,
            examDate: new Date(body.examDate),
            dailyHours: body.dailyHours,
            difficulty: body.difficulty,
            notes: body.notes || "",
            overview: planData.overview,
            tips: planData.tips,
            schedule: planData.schedule,
        });

        res.status(201).json({
            success: true,
            message:
                "Your personalized study plan has been generated and saved successfully!",
            data: { plan: studyPlan },
        });
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/v1/plans
 * Get all study plans for the authenticated user (paginated)
 */
export async function getMyPlans(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { userId } = (req as AuthenticatedRequest).user;
        const page = Math.max(1, parseInt(req.query.page as string) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string) || 10));
        const skip = (page - 1) * limit;

        const [plans, total] = await Promise.all([
            StudyPlan.find({ userId })
                .select("-schedule -tips") // Omit heavy fields from list view
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            StudyPlan.countDocuments({ userId }),
        ]);

        res.status(200).json({
            success: true,
            message:
                total > 0
                    ? `Found ${total} study plan${total !== 1 ? "s" : ""}.`
                    : "You don't have any study plans yet. Generate your first one!",
            data: {
                plans,
                pagination: {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit),
                    hasNextPage: page * limit < total,
                    hasPrevPage: page > 1,
                },
            },
        });
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/v1/plans/:id
 * Get a single study plan by ID
 */
export async function getPlanById(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { userId } = (req as AuthenticatedRequest).user;
        const { id } = req.params;

        const plan = await StudyPlan.findById(id);

        if (!plan) {
            res.status(404).json({
                success: false,
                message:
                    "Study plan not found. It may have been deleted or the ID is incorrect.",
            });
            return;
        }

        // Ownership check
        if (plan.userId.toString() !== userId) {
            res.status(403).json({
                success: false,
                message: "Access denied. You do not have permission to view this study plan.",
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Study plan retrieved successfully.",
            data: { plan },
        });
    } catch (error) {
        next(error);
    }
}

/**
 * DELETE /api/v1/plans/:id
 * Delete a study plan by ID
 */
export async function deletePlan(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { userId } = (req as AuthenticatedRequest).user;
        const { id } = req.params;

        const plan = await StudyPlan.findById(id);

        if (!plan) {
            res.status(404).json({
                success: false,
                message:
                    "Study plan not found. It may have already been deleted or the ID is incorrect.",
            });
            return;
        }

        if (plan.userId.toString() !== userId) {
            res.status(403).json({
                success: false,
                message:
                    "Access denied. You can only delete your own study plans.",
            });
            return;
        }

        await plan.deleteOne();

        res.status(200).json({
            success: true,
            message: "Study plan deleted successfully.",
            data: { deletedId: id },
        });
    } catch (error) {
        next(error);
    }
}
