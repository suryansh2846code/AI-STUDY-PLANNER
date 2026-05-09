import { Request, Response, NextFunction } from "express";
import type { AuthenticatedRequest, JwtPayload } from "../types/index.js";
import { verifyToken } from "../utils/jwt.js";

export function requireAuth(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        res.status(401).json({
            success: false,
            message:
                "Access denied. Please log in and include your token in the Authorization header as: Bearer <token>",
        });
        return;
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
        res.status(401).json({
            success: false,
            message: "Access denied. Authentication token is missing.",
        });
        return;
    }

    try {
        const payload: JwtPayload = verifyToken(token);
        (req as AuthenticatedRequest).user = payload;
        next();
    } catch (error) {
        const err = error as Error;
        res.status(401).json({
            success: false,
            message: err.message,
        });
    }
}
