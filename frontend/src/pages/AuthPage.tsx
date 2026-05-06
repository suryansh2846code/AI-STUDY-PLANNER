import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import { authService } from '../services/studyPlannerService';
import axios from 'axios';

type Mode = 'login' | 'register';

const AuthPage = ({ mode: initialMode }: { mode: Mode }) => {
    const navigate = useNavigate();
    const [mode, setMode] = useState<Mode>(initialMode);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', password: '' });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
        setError(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            let res;
            if (mode === 'register') {
                res = await authService.register({ name: form.name, email: form.email, password: form.password });
            } else {
                res = await authService.login({ email: form.email, password: form.password });
            }

            const { token, user } = res.data.data;
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            navigate('/dashboard');
        } catch (err) {
            if (axios.isAxiosError(err)) {
                const data = err.response?.data;
                if (data?.errors) {
                    setError(Object.values(data.errors as Record<string, string>).join('. '));
                } else {
                    setError(data?.message || 'Something went wrong. Please try again.');
                }
            } else {
                setError('Network error. Please check your connection.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
            <div className="bg-white w-full max-w-md rounded-3xl shadow-xl border border-slate-100 p-10">
                <Link to="/" className="flex items-center gap-2 justify-center mb-8">
                    <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                        <BookOpen size={22} />
                    </div>
                    <span className="text-xl font-bold text-slate-900">StudyPlanner<span className="text-indigo-600">AI</span></span>
                </Link>

                <h1 className="text-2xl font-bold text-slate-900 text-center mb-2">
                    {mode === 'login' ? 'Welcome back!' : 'Create your account'}
                </h1>
                <p className="text-slate-500 text-center mb-8 text-sm">
                    {mode === 'login'
                        ? 'Enter your credentials to access your study plans.'
                        : 'Sign up to start generating AI study plans.'}
                </p>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {mode === 'register' && (
                        <div>
                            <label className="text-sm font-semibold text-slate-700 block mb-1.5">Full Name</label>
                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Suryansh Singh"
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                required
                            />
                        </div>
                    )}

                    <div>
                        <label className="text-sm font-semibold text-slate-700 block mb-1.5">Email Address</label>
                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="you@example.com"
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                            required
                        />
                    </div>

                    <div>
                        <label className="text-sm font-semibold text-slate-700 block mb-1.5">Password</label>
                        <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder={mode === 'register' ? 'Min. 8 chars with uppercase & number' : 'Your password'}
                                className="w-full px-4 py-3 pr-12 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
                            <AlertCircle size={18} className="shrink-0 mt-0.5" />
                            <p className="text-sm">{error}</p>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {loading ? <><Loader2 className="animate-spin" size={18} />{mode === 'login' ? 'Logging in...' : 'Creating account...'}</> : mode === 'login' ? 'Log In' : 'Create Account'}
                    </button>
                </form>

                <p className="text-sm text-center text-slate-500 mt-6">
                    {mode === 'login' ? (
                        <>Don't have an account?{' '}<button onClick={() => { setMode('register'); setError(null); setForm({ name: '', email: '', password: '' }); }} className="text-indigo-600 font-semibold hover:underline">Sign up free</button></>
                    ) : (
                        <>Already have an account?{' '}<button onClick={() => { setMode('login'); setError(null); setForm({ name: '', email: '', password: '' }); }} className="text-indigo-600 font-semibold hover:underline">Log in</button></>
                    )}
                </p>
            </div>
        </div>
    );
};

export default AuthPage;
