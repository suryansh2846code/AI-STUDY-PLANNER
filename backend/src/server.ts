import "dotenv/config";
import "./config/environment.js"; // Validate env vars before anything else
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import { connectDatabase } from "./config/database.js";
import { errorHandler } from "./middleware/errorHandler.js";
import apiRoutes from "./routes/index.js";
import { env } from "./config/environment.js";

const app = express();

// ─── Security & Parsing Middleware ────────────────────────────────────────────

const allowedOrigins = env.ALLOWED_ORIGINS.split(",").map((o) => o.trim());

app.use(
    cors({
        origin: (origin, callback) => {
            // Allow requests with no origin (mobile apps, Postman, curl)
            if (!origin || allowedOrigins.includes(origin)) {
                callback(null, true);
            } else {
                callback(
                    new Error(
                        `CORS: The origin "${origin}" is not allowed to access this API.`
                    )
                );
            }
        },
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
        credentials: true,
    })
);

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// ─── Security Headers ─────────────────────────────────────────────────────────
app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("X-XSS-Protection", "1; mode=block");
    next();
});

// ─── Request Logger (development only) ───────────────────────────────────────
if (env.NODE_ENV === "development") {
    app.use((req: Request, _res: Response, next: NextFunction) => {
        console.log(`→ ${req.method} ${req.originalUrl}`);
        next();
    });
}

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use("/api/v1", apiRoutes);

// ─── Root Route ───────────────────────────────────────────────────────────────
app.get("/", (_req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        message: "Welcome to the AI Study Planner API.",
        data: {
            docs: "/api/v1/health",
            version: "1.0.0",
        },
    });
});

// ─── Catch-All for Non-API Routes ────────────────────────────────────────────
app.use((_req: Request, res: Response) => {
    res.status(404).json({
        success: false,
        message:
            "Route not found. All API endpoints are prefixed with /api/v1. Check your URL and try again.",
    });
});

// ─── Global Error Handler (must be last) ─────────────────────────────────────
app.use(errorHandler);

// ─── Start Server ─────────────────────────────────────────────────────────────
async function startServer() {
    await connectDatabase();

    const PORT = parseInt(env.PORT, 10);
    const server = app.listen(PORT, "0.0.0.0", () => {
        console.log(`\n🚀  Server running on http://localhost:${PORT}`);
        console.log(`📋  Health check: http://localhost:${PORT}/api/v1/health`);
        console.log(`🌍  Environment: ${env.NODE_ENV}\n`);
    });

    // ─── Graceful Shutdown ─────────────────────────────────────────────────────
    const shutdown = (signal: string) => {
        console.log(`\n⚠️  ${signal} received. Shutting down gracefully...`);
        server.close(() => {
            console.log("✅  HTTP server closed.");
            process.exit(0);
        });

        // Force exit if server doesn't close in 10s
        setTimeout(() => {
            console.error("❌  Forced shutdown after timeout.");
            process.exit(1);
        }, 10_000);
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
}

startServer();
