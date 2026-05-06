import { Request } from "express";

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface JwtPayload {
    userId: string;
    email: string;
    iat?: number;
    exp?: number;
}

export interface AuthenticatedRequest extends Request {
    user: JwtPayload;
}

// ─── API Response Envelope ────────────────────────────────────────────────────

export interface ApiSuccess<T = unknown> {
    success: true;
    message: string;
    data: T;
}

export interface ApiError {
    success: false;
    message: string;
    errors?: Record<string, string>;
}

export type ApiResponse<T = unknown> = ApiSuccess<T> | ApiError;

// ─── Study Plan ───────────────────────────────────────────────────────────────

export interface DaySchedule {
    day: string;
    date?: string;
    sessions: StudySession[];
}

export interface StudySession {
    subject: string;
    topic: string;
    duration: string;
    technique: string;
}

export interface GeneratedPlanData {
    overview: string;
    totalWeeks: number;
    schedule: DaySchedule[];
    tips: string[];
}
