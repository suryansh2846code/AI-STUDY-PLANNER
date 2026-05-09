import mongoose, { Document, Schema } from "mongoose";

export interface IStudySession {
    subject: string;
    topic: string;
    duration: string;
    technique: string;
}

export interface IDaySchedule {
    day: string;
    date?: string;
    sessions: IStudySession[];
}

export interface IStudyPlan extends Document {
    userId: mongoose.Types.ObjectId;
    title: string;
    subjects: string[];
    examDate: Date;
    dailyHours: string;
    difficulty: "Beginner" | "Intermediate" | "Advanced";
    notes?: string;
    overview: string;
    tips: string[];
    schedule: IDaySchedule[];
    createdAt: Date;
    updatedAt: Date;
}

const studySessionSchema = new Schema<IStudySession>(
    {
        subject: { type: String, required: true },
        topic: { type: String, required: true },
        duration: { type: String, required: true },
        technique: { type: String, required: true },
    },
    { _id: false }
);

const dayScheduleSchema = new Schema<IDaySchedule>(
    {
        day: { type: String, required: true },
        date: { type: String },
        sessions: [studySessionSchema],
    },
    { _id: false }
);

const studyPlanSchema = new Schema<IStudyPlan>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: [true, "User ID is required."],
            index: true,
        },
        title: {
            type: String,
            required: [true, "Plan title is required."],
            trim: true,
        },
        subjects: {
            type: [String],
            required: [true, "At least one subject is required."],
            validate: {
                validator: (arr: string[]) => arr.length > 0,
                message: "At least one subject must be provided.",
            },
        },
        examDate: {
            type: Date,
            required: [true, "Exam date is required."],
        },
        dailyHours: {
            type: String,
            required: [true, "Daily study hours are required."],
        },
        difficulty: {
            type: String,
            enum: {
                values: ["Beginner", "Intermediate", "Advanced"],
                message: "Difficulty must be Beginner, Intermediate, or Advanced.",
            },
            required: [true, "Difficulty level is required."],
        },
        notes: {
            type: String,
            default: "",
        },
        overview: {
            type: String,
            default: "",
        },
        tips: {
            type: [String],
            default: [],
        },
        schedule: {
            type: [dayScheduleSchema],
            default: [],
        },
    },
    {
        timestamps: true,
        toJSON: {
            transform(_doc, ret) {
                delete ret.__v;
                return ret;
            },
        },
    }
);

export const StudyPlan = mongoose.model<IStudyPlan>(
    "StudyPlan",
    studyPlanSchema
);
