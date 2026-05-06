import api from './api';

// ─── Auth ───────────────────────────────────────────────────────────────────

export interface RegisterPayload {
    name: string;
    email: string;
    password: string;
}

export interface LoginPayload {
    email: string;
    password: string;
}

export interface AuthUser {
    id: string;
    name: string;
    email: string;
    createdAt: string;
}

export interface AuthResponse {
    token: string;
    user: AuthUser;
}

export const authService = {
    register: (data: RegisterPayload) =>
        api.post<{ success: boolean; message: string; data: AuthResponse }>('/auth/register', data),
    login: (data: LoginPayload) =>
        api.post<{ success: boolean; message: string; data: AuthResponse }>('/auth/login', data),
    getMe: () =>
        api.get<{ success: boolean; data: { user: AuthUser } }>('/auth/me'),
};

// ─── Plans ──────────────────────────────────────────────────────────────────

export interface GeneratePlanPayload {
    subjects: string;
    examDate: string;
    dailyHours: string;
    difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
    notes?: string;
}

export interface StudySession {
    subject: string;
    topic: string;
    duration: string;
    technique: string;
}

export interface DaySchedule {
    day: string;
    date?: string;
    sessions: StudySession[];
}

export interface StudyPlan {
    _id: string;
    title: string;
    subjects: string[];
    examDate: string;
    dailyHours: string;
    difficulty: string;
    notes: string;
    overview: string;
    tips: string[];
    schedule: DaySchedule[];
    createdAt: string;
}

export interface PaginationMeta {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}

export const planService = {
    generate: (data: GeneratePlanPayload) =>
        api.post<{ success: boolean; message: string; data: { plan: StudyPlan } }>('/plans/generate', data),
    getMyPlans: (page = 1, limit = 10) =>
        api.get<{
            success: boolean;
            message: string;
            data: { plans: StudyPlan[]; pagination: PaginationMeta };
        }>(`/plans?page=${page}&limit=${limit}`),
    getPlanById: (id: string) =>
        api.get<{ success: boolean; message: string; data: { plan: StudyPlan } }>(`/plans/${id}`),
    deletePlan: (id: string) =>
        api.delete<{ success: boolean; message: string }>(`/plans/${id}`),
};
