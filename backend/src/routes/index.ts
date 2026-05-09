import { Router, Request, Response } from "express";
import authRoutes from "./auth.js";
import planRoutes from "./plans.js";

const router = Router();

/**
 * @route   GET /api/v1/health
 * @desc    Health check — confirms the API is running
 * @access  Public
 */
router.get("/health", (_req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        message: "AI Study Planner API is up and running!",
        data: {
            environment: process.env.NODE_ENV || "development",
            timestamp: new Date().toISOString(),
            version: "1.0.0",
        },
    });
});

// Mount sub-routers
router.use("/auth", authRoutes);
router.use("/plans", planRoutes);

// 404 handler for unknown API routes
router.use((_req: Request, res: Response) => {
    res.status(404).json({
        success: false,
        message:
            "The API endpoint you requested does not exist. Please check the URL and try again.",
    });
});

export default router;
