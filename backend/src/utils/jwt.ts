import jwt from "jsonwebtoken";
import { env } from "../config/environment.js";
import type { JwtPayload } from "../types/index.js";

export function signToken(payload: { userId: string; email: string }): string {
    return jwt.sign(payload, env.JWT_SECRET, {
        expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
    });
}

export function verifyToken(token: string): JwtPayload {
    try {
        return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    } catch (error) {
        const err = error as Error;
        if (err.name === "TokenExpiredError") {
            throw new Error("Your session has expired. Please log in again.");
        }
        if (err.name === "JsonWebTokenError") {
            throw new Error("Invalid authentication token. Please log in again.");
        }
        throw new Error("Authentication failed. Please log in again.");
    }
}
