import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, CheckCircle, Clock, TrendingUp, Plus, Trash2, Loader2 } from 'lucide-react';
import { planService } from '../services/studyPlannerService';
import type { StudyPlan, PaginationMeta } from '../services/studyPlannerService';

const Dashboard = () => {
    const [plans, setPlans] = useState<StudyPlan[]>([]);
    const [pagination, setPagination] = useState<PaginationMeta | null>(null);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const fetchPlans = async (page = 1) => {
        setLoading(true);
        setError(null);
        try {
            const res = await planService.getMyPlans(page);
            setPlans(res.data.data.plans);
            setPagination(res.data.data.pagination);
        } catch {
            setError('Could not load your study plans. Please make sure you are logged in.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPlans();
    }, []);

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this study plan? This cannot be undone.')) return;
        setDeletingId(id);
        try {
            await planService.deletePlan(id);
            setPlans((prev) => prev.filter((p) => p._id !== id));
        } catch {
            alert('Failed to delete the plan. Please try again.');
        } finally {
            setDeletingId(null);
        }
    };

    const totalHours = plans.reduce((acc, p) => {
        const match = p.dailyHours.match(/(\d+)/);
        return acc + (match ? parseInt(match[1]) : 0);
    }, 0);

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
                <Link
                    to="/generate"
                    className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-all"
                >
                    <Plus size={18} /> New Plan
                </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <StatCard
                    icon={<LayoutDashboard className="text-indigo-500" />}
                    label="Active Plans"
                    value={loading ? '—' : String(pagination?.total ?? 0)}
                    trend="Total generated plans"
                />
                <StatCard
                    icon={<CheckCircle className="text-emerald-500" />}
                    label="Subjects Covered"
                    value={loading ? '—' : String([...new Set(plans.flatMap((p) => p.subjects))].length)}
                    trend="Across all plans"
                />
                <StatCard
                    icon={<Clock className="text-amber-500" />}
                    label="Daily Hours (avg)"
                    value={loading ? '—' : plans.length ? `${totalHours}h` : '0h'}
                    trend="Committed per day"
                />
            </div>

            {/* Plans List */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">
                <div className="flex items-center gap-2 mb-6">
                    <TrendingUp size={20} className="text-indigo-500" />
                    <h2 className="text-xl font-bold text-slate-900">Your Study Plans</h2>
                </div>

                {loading && (
                    <div className="flex items-center justify-center py-16 text-slate-400 gap-3">
                        <Loader2 className="animate-spin" size={24} />
                        <span>Loading your plans...</span>
                    </div>
                )}

                {!loading && error && (
                    <div className="py-12 text-center">
                        <p className="text-red-500 mb-4">{error}</p>
                        <Link to="/login" className="text-indigo-600 font-semibold hover:underline">Log in to view your plans</Link>
                    </div>
                )}

                {!loading && !error && plans.length === 0 && (
                    <div className="py-16 text-center">
                        <div className="text-5xl mb-4">📚</div>
                        <h3 className="font-bold text-slate-800 mb-2">No study plans yet</h3>
                        <p className="text-slate-500 mb-6">Generate your first AI-powered study plan to get started!</p>
                        <Link
                            to="/generate"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-all"
                        >
                            <Plus size={18} /> Generate a Plan
                        </Link>
                    </div>
                )}

                {!loading && !error && plans.length > 0 && (
                    <div className="space-y-4">
                        {plans.map((plan) => (
                            <div
                                key={plan._id}
                                className="flex items-center justify-between p-5 rounded-xl bg-slate-50 border border-slate-100 hover:border-indigo-100 transition-all"
                            >
                                <div className="flex-1 min-w-0">
                                    <div className="font-semibold text-slate-900 truncate">{plan.title}</div>
                                    <div className="text-sm text-slate-500 mt-1">
                                        Exam: {new Date(plan.examDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                        &nbsp;·&nbsp;{plan.dailyHours}
                                        &nbsp;·&nbsp;
                                        <span className={`font-medium ${plan.difficulty === 'Advanced' ? 'text-red-500' : plan.difficulty === 'Intermediate' ? 'text-amber-500' : 'text-emerald-500'}`}>
                                            {plan.difficulty}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 ml-4">
                                    <Link
                                        to={`/plans/${plan._id}`}
                                        className="text-sm text-indigo-600 font-semibold hover:underline"
                                    >
                                        View
                                    </Link>
                                    <button
                                        onClick={() => handleDelete(plan._id)}
                                        disabled={deletingId === plan._id}
                                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all disabled:opacity-50"
                                        title="Delete plan"
                                    >
                                        {deletingId === plan._id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                                    </button>
                                </div>
                            </div>
                        ))}

                        {/* Pagination */}
                        {pagination && pagination.totalPages > 1 && (
                            <div className="flex justify-center gap-3 pt-6">
                                <button
                                    disabled={!pagination.hasPrevPage}
                                    onClick={() => fetchPlans(pagination.page - 1)}
                                    className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    Previous
                                </button>
                                <span className="px-4 py-2 text-sm text-slate-500">
                                    Page {pagination.page} of {pagination.totalPages}
                                </span>
                                <button
                                    disabled={!pagination.hasNextPage}
                                    onClick={() => fetchPlans(pagination.page + 1)}
                                    className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

const StatCard = ({ icon, label, value, trend }: { icon: React.ReactNode; label: string; value: string; trend: string }) => (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center justify-between mb-4">
            <div className="p-2 rounded-lg bg-slate-50">{icon}</div>
            <span className="text-xs font-medium text-slate-500 bg-slate-50 px-2 py-1 rounded-full">{trend}</span>
        </div>
        <div className="text-2xl font-bold text-slate-900 mb-1">{value}</div>
        <div className="text-sm text-slate-500">{label}</div>
    </div>
);

export default Dashboard;
