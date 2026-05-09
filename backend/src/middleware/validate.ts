import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";

type ValidationTarget = "body" | "query" | "params";

export function validate(schema: ZodSchema, target: ValidationTarget = "body") {
    return (req: Request, res: Response, next: NextFunction): void => {
        const result = schema.safeParse(req[target]);

        if (!result.success) {
            const zodError = result.error as ZodError;
            const errors: Record<string, string> = {};

            zodError.issues.forEach((issue) => {
                const field = issue.path.join(".");
                errors[field] = issue.message;
            });

            res.status(400).json({
                success: false,
                message: "Invalid request data. Please check the highlighted fields.",
                errors,
            });
            return;
        }

        req[target] = result.data;
        next();
    };
}
