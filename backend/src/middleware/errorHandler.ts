import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";

interface AppError extends Error {
    statusCode?: number;
    code?: number;
    keyValue?: Record<string, string>;
    errors?: Record<string, { message: string }>;
}

export function errorHandler(
    err: AppError,
    _req: Request,
    res: Response,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _next: NextFunction
): void {
    console.error("❌ Error:", {
        name: err.name,
        message: err.message,
        stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
    });

    // ── Mongoose Validation Error ──────────────────────────────────────────────
    if (err instanceof mongoose.Error.ValidationError) {
        const errors: Record<string, string> = {};
        for (const field in err.errors) {
            errors[field] = err.errors[field].message;
        }
        res.status(400).json({
            success: false,
            message: "Validation failed. Please check the highlighted fields.",
            errors,
        });
        return;
    }

    // ── Mongoose Cast Error (invalid ObjectId) ─────────────────────────────────
    if (err instanceof mongoose.Error.CastError) {
        res.status(400).json({
            success: false,
            message: `The value "${err.value}" is not a valid ID format.`,
        });
        return;
    }

    // ── MongoDB Duplicate Key Error ────────────────────────────────────────────
    if (err.code === 11000 && err.keyValue) {
        const field = Object.keys(err.keyValue)[0];
        const value = err.keyValue[field];
        res.status(409).json({
            success: false,
            message: `An account with the ${field} "${value}" already exists. Please use a different ${field} or log in instead.`,
        });
        return;
    }

    // ── JWT Errors ─────────────────────────────────────────────────────────────
    if (err.name === "JsonWebTokenError") {
        res.status(401).json({
            success: false,
            message: "Invalid authentication token. Please log in again.",
        });
        return;
    }

    if (err.name === "TokenExpiredError") {
        res.status(401).json({
            success: false,
            message: "Your session has expired. Please log in again.",
        });
        return;
    }

    // ── Custom App Errors (statusCode set by controllers) ─────────────────────
    if (err.statusCode) {
        res.status(err.statusCode).json({
            success: false,
            message: err.message,
        });
        return;
    }

    // ── Generic Fallback ───────────────────────────────────────────────────────
    res.status(500).json({
        success: false,
        message:
            "Something went wrong on our end. Please try again in a moment. If the issue persists, contact support.",
        ...(process.env.NODE_ENV === "development" && { debug: err.message }),
    });
}

// Helper to create typed HTTP errors
export function createError(message: string, statusCode: number): AppError {
    const error = new Error(message) as AppError;
    error.statusCode = statusCode;
    return error;
}
