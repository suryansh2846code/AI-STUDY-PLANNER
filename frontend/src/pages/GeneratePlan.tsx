import React, { useState } from 'react';
import { Sparkles, Loader2, CheckCircle, BookOpen, Calendar, Clock, Brain, AlertCircle } from 'lucide-react';
import { planService } from '../services/studyPlannerService';
import type { StudyPlan, DaySchedule } from '../services/studyPlannerService';
import axios from 'axios';

const DAILY_HOURS_OPTIONS = ['1-2 hours', '3-4 hours', '5-6 hours', '8+ hours (Intensive)'] as const;
const DIFFICULTY_OPTIONS = ['Beginner', 'Intermediate', 'Advanced'] as const;

const GeneratePlan = () => {
    const [loading, setLoading] = useState(false);
    const [plan, setPlan] = useState<StudyPlan | null>(null);
    const [error, setError] = useState<string | null>(null);

    const [form, setForm] = useState({
        subjects: '',
        examDate: '',
        dailyHours: '3-4 hours' as typeof DAILY_HOURS_OPTIONS[number],
        difficulty: 'Intermediate' as typeof DIFFICULTY_OPTIONS[number],
        notes: '',
    });

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setPlan(null);

        try {
            const res = await planService.generate(form);
            setPlan(res.data.data.plan);
        } catch (err) {
            if (axios.isAxiosError(err)) {
                const msg = err.response?.data?.message || 'Failed to generate study plan. Please try again.';
                const fieldErrors = err.response?.data?.errors;
                if (fieldErrors) {
                    setError(Object.values(fieldErrors).join(' | '));
                } else {
                    setError(msg);
                }
            } else {
                setError('An unexpected error occurred. Please check your connection and try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto px-4 py-12 max-w-5xl">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-bold text-slate-900 mb-4">Generate Your AI Study Plan</h1>
                <p className="text-slate-600">Tell us what you're studying and we'll create your perfect schedule.</p>
            </div>

            {/* Form */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden mb-10">
                <div className="p-8 md:p-12">
                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700">
                                    Subjects to Study <span className="text-slate-400 font-normal">(comma-separated)</span>
                                </label>
                                <input
                                    type="text"
                                    name="subjects"
                                    value={form.subjects}
                                    onChange={handleChange}
                                    placeholder="e.g. Calculus, Organic Chemistry, Physics"
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700">Target Exam Date</label>
                                <input
                                    type="date"
                                    name="examDate"
                                    value={form.examDate}
                                    onChange={handleChange}
                                    min={new Date().toISOString().split('T')[0]}
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700">Daily Study Hours</label>
                                <select
                                    name="dailyHours"
                                    value={form.dailyHours}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                                >
                                    {DAILY_HOURS_OPTIONS.map((opt) => (
                                        <option key={opt} value={opt}>{opt}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700">Difficulty Level</label>
                                <div className="flex gap-4">
                                    {DIFFICULTY_OPTIONS.map((level) => (
                                        <label key={level} className="flex-1">
                                            <input
                                                type="radio"
                                                name="difficulty"
                                                value={level}
                                                checked={form.difficulty === level}
                                                onChange={handleChange}
                                                className="hidden peer"
                                            />
                                            <div className="text-center py-3 rounded-xl border border-slate-200 peer-checked:border-indigo-600 peer-checked:bg-indigo-50 peer-checked:text-indigo-600 cursor-pointer transition-all text-sm font-medium">
                                                {level}
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700">
                                Additional Notes <span className="text-slate-400 font-normal">(Optional)</span>
                            </label>
                            <textarea
                                name="notes"
                                value={form.notes}
                                onChange={handleChange}
                                rows={3}
                                placeholder="Any specific topics to focus on or avoid?"
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                            />
                        </div>

                        {error && (
                            <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
                                <AlertCircle size={20} className="shrink-0 mt-0.5" />
                                <p className="text-sm">{error}</p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="animate-spin" size={20} />
                                    Generating Your Personalized Plan...
                                </>
                            ) : (
                                <>
                                    <Sparkles size={20} />
                                    Generate Study Plan
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <div className="bg-slate-50 px-8 py-5 border-t border-slate-100">
                    <div className="flex items-start gap-3 text-sm text-slate-500">
                        <Sparkles className="text-indigo-500 shrink-0" size={18} />
                        <p>Our AI uses spaced repetition and active recall principles to create a scientifically-backed schedule optimized for your exam date.</p>
                    </div>
                </div>
            </div>

            {/* Generated Plan Result */}
            {plan && <PlanResult plan={plan} />}
        </div>
    );
};

// ─── Plan Result Component ─────────────────────────────────────────────────────

const PlanResult = ({ plan }: { plan: StudyPlan }) => {
    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-3xl p-8 text-white">
                <div className="flex items-center gap-3 mb-4">
                    <CheckCircle size={28} />
                    <h2 className="text-2xl font-bold">Your Study Plan is Ready!</h2>
                </div>
                <p className="text-indigo-100 leading-relaxed">{plan.overview}</p>

                <div className="grid grid-cols-3 gap-6 mt-6">
                    <div className="bg-white/10 rounded-xl p-4">
                        <div className="flex items-center gap-2 mb-1 text-indigo-200 text-sm">
                            <BookOpen size={16} /> Subjects
                        </div>
                        <div className="font-bold">{plan.subjects.join(', ')}</div>
                    </div>
                    <div className="bg-white/10 rounded-xl p-4">
                        <div className="flex items-center gap-2 mb-1 text-indigo-200 text-sm">
                            <Calendar size={16} /> Exam Date
                        </div>
                        <div className="font-bold">{new Date(plan.examDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</div>
                    </div>
                    <div className="bg-white/10 rounded-xl p-4">
                        <div className="flex items-center gap-2 mb-1 text-indigo-200 text-sm">
                            <Clock size={16} /> Daily Hours
                        </div>
                        <div className="font-bold">{plan.dailyHours}</div>
                    </div>
                </div>
            </div>

            {/* Weekly Schedule */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-lg p-8">
                <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                    <Calendar size={22} className="text-indigo-500" /> 7-Day Schedule
                </h3>
                <div className="space-y-6">
                    {plan.schedule.map((day: DaySchedule, index: number) => (
                        <DayCard key={index} day={day} />
                    ))}
                </div>
            </div>

            {/* Study Tips */}
            {plan.tips.length > 0 && (
                <div className="bg-white rounded-3xl border border-slate-100 shadow-lg p-8">
                    <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                        <Brain size={22} className="text-emerald-500" /> AI Study Tips
                    </h3>
                    <ul className="space-y-3">
                        {plan.tips.map((tip, i) => (
                            <li key={i} className="flex items-start gap-3">
                                <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5">
                                    {i + 1}
                                </div>
                                <span className="text-slate-600 leading-relaxed">{tip}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

const DayCard = ({ day }: { day: DaySchedule }) => (
    <div className="border border-slate-100 rounded-2xl overflow-hidden">
        <div className="bg-slate-50 px-6 py-3 flex items-center justify-between">
            <span className="font-bold text-slate-800">{day.day}</span>
            {day.date && <span className="text-sm text-slate-500">{day.date}</span>}
        </div>
        {day.sessions.length === 0 ? (
            <div className="px-6 py-4 text-slate-400 italic text-sm">Rest & Review Day</div>
        ) : (
            <div className="divide-y divide-slate-50">
                {day.sessions.map((session, i) => (
                    <div key={i} className="px-6 py-4 flex items-start justify-between gap-4">
                        <div>
                            <div className="font-semibold text-slate-800 text-sm">{session.subject}</div>
                            <div className="text-slate-600 text-sm mt-0.5">{session.topic}</div>
                            <div className="text-indigo-600 text-xs font-medium mt-1">{session.technique}</div>
                        </div>
                        <span className="text-sm text-slate-500 bg-slate-50 px-3 py-1 rounded-full whitespace-nowrap">{session.duration}</span>
                    </div>
                ))}
            </div>
        )}
    </div>
);

export default GeneratePlan;
