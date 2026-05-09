import mongoose from "mongoose";
import { env } from "./environment.js";

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 5000;

export async function connectDatabase(): Promise<void> {
    let attempts = 0;

    while (attempts < MAX_RETRIES) {
        try {
            await mongoose.connect(env.MONGODB_URI, {
                serverSelectionTimeoutMS: 5000,
            });
            console.log("✅  Connected to MongoDB successfully.");
            return;
        } catch (error) {
            attempts++;
            const err = error as Error;
            console.error(
                `❌  MongoDB connection attempt ${attempts}/${MAX_RETRIES} failed: ${err.message}`
            );

            if (attempts >= MAX_RETRIES) {
                console.error(
                    "❌  Could not connect to MongoDB after maximum retries. Shutting down."
                );
                process.exit(1);
            }

            console.log(`⏳  Retrying in ${RETRY_DELAY_MS / 1000} seconds...`);
            await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
        }
    }
}

mongoose.connection.on("disconnected", () => {
    console.warn("⚠️  MongoDB disconnected. Attempting to reconnect...");
});

mongoose.connection.on("reconnected", () => {
    console.log("✅  MongoDB reconnected.");
});
