import { GoogleGenAI } from "@google/genai";
import { env } from "../config/environment.js";
import type { GeneratedPlanData } from "../types/index.js";

const genAI = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

function buildPrompt(params: {
    subjects: string[];
    examDate: string;
    dailyHours: string;
    difficulty: string;
    notes?: string;
}): string {
    const daysUntilExam = Math.ceil(
        (new Date(params.examDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );

    return `
You are an expert academic study coach. Create a detailed, personalized study plan.

Student Requirements:
- Subjects: ${params.subjects.join(", ")}
- Exam Date: ${params.examDate} (${daysUntilExam} days from today)
- Daily Study Hours Available: ${params.dailyHours}
- Learning Level: ${params.difficulty}
- Additional Notes: ${params.notes || "None"}

Create a comprehensive study plan and return it as a valid JSON object with this exact structure:
{
  "overview": "A 2-3 sentence summary of the overall study strategy",
  "totalWeeks": <number>,
  "schedule": [
    {
      "day": "Day 1 - Monday",
      "date": "YYYY-MM-DD",
      "sessions": [
        {
          "subject": "<subject name>",
          "topic": "<specific topic to study>",
          "duration": "<e.g. 45 minutes>",
          "technique": "<e.g. Active Recall, Pomodoro, Mind Mapping>"
        }
      ]
    }
  ],
  "tips": ["tip1", "tip2", "tip3", "tip4", "tip5"]
}

Rules:
1. Generate a schedule for the FIRST 7 days (1 week) as a representative sample.
2. Distribute subjects evenly based on difficulty and exam proximity.
3. Apply spaced repetition and active recall principles.
4. Keep daily study time within the stated daily hours.
5. Each session should be 30-90 minutes.
6. Include at least one rest/review day in the week.
7. Return ONLY the JSON object, no markdown, no extra text.
`;
}

export async function generateStudyPlan(params: {
    subjects: string[];
    examDate: string;
    dailyHours: string;
    difficulty: string;
    notes?: string;
}): Promise<GeneratedPlanData> {
    const prompt = buildPrompt(params);

    let rawText: string | undefined;

    try {
        const response = await genAI.models.generateContent({
            model: "gemini-1.5-flash",
            contents: prompt,
            config: {
                temperature: 0.7,
                maxOutputTokens: 4096,
            },
        });

        rawText = response.text;

        if (!rawText) {
            throw new Error("The AI returned an empty response. Please try again.");
        }

        // Strip markdown code fences if Gemini wraps in ```json ... ```
        const cleaned = rawText
            .replace(/^```(?:json)?\s*/i, "")
            .replace(/\s*```\s*$/, "")
            .trim();

        const parsed: GeneratedPlanData = JSON.parse(cleaned);

        // Basic sanity check
        if (!parsed.schedule || !Array.isArray(parsed.schedule)) {
            throw new Error(
                "The AI returned an unexpected format. Please try again."
            );
        }

        return parsed;
    } catch (error) {
        const err = error as Error;

        // JSON parse error
        if (err instanceof SyntaxError) {
            console.error("Gemini raw response (unparseable):", rawText);
            throw new Error(
                "The AI returned a response we could not process. Please try again."
            );
        }

        // Re-throw our own messages as-is
        throw new Error(
            err.message ||
            "An unexpected error occurred while generating your study plan."
        );
    }
}
