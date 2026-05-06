import { z } from "zod";

const envSchema = z.object({
    PORT: z.string().default("5000"),
    NODE_ENV: z
        .enum(["development", "production", "test"])
        .default("development"),
    MONGODB_URI: z.string({
        required_error:
            "MONGODB_URI is required. Please set it in your .env file.",
    }),
    JWT_SECRET: z
        .string({
            required_error: "JWT_SECRET is required. Please set it in your .env file.",
        })
        .min(32, "JWT_SECRET must be at least 32 characters long for security."),
    JWT_EXPIRES_IN: z.string().default("7d"),
    GEMINI_API_KEY: z.string({
        required_error:
            "GEMINI_API_KEY is required. Please set it in your .env file.",
    }),
    ALLOWED_ORIGINS: z.string().default("http://localhost:5173"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    console.error("❌  Invalid environment variables:");
    parsed.error.issues.forEach((issue) => {
        console.error(`   - ${issue.path.join(".")}: ${issue.message}`);
    });
    process.exit(1);
}

export const env = parsed.data;
export type Env = typeof env;
