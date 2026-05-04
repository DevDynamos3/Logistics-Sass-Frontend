"use client";

import React, { useState } from "react";
import { ArrowRight, Eye, EyeOff, Lock, Loader2, Mail, Truck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { getDashboardRoute } from "@/lib/auth";
import RouteGuard from "@/components/RouteGuard";

export default function LoginPage() {
    const { login } = useAuth();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const session = await login(email, password);
            toast.success("Welcome back to LoadLink");
            router.push(getDashboardRoute(session));
        } catch (error) {
            toast.error(error.message || "Failed to sign in");
        } finally {
            setLoading(false);
        }
    };

    return (
        <RouteGuard redirectAuthenticatedToDashboard>
            <main className="flex min-h-screen items-center justify-center bg-black px-4 py-8 text-white">
                <div className="w-full max-w-sm">
                    <div className="mb-8 flex flex-col items-center text-center">
                        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#1a1a1a]">
                            <Truck className="text-[#ff6b1a]" size={28} strokeWidth={2.4} />
                        </div>
                        <h1 className="text-3xl font-black tracking-tight">LoadLink</h1>
                        <p className="mt-2 text-sm text-neutral-400">
                            Welcome back, driver. Let&apos;s get you on the road.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-neutral-800 bg-[#0e0e0e] p-5">
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="mb-2 block text-xs font-semibold text-neutral-300">Email Address</label>
                                <div className="relative">
                                    <Mail size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" />
                                    <input
                                        type="email"
                                        required
                                        autoComplete="email"
                                        placeholder="driver@loadlink.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="h-11 w-full rounded-xl border border-neutral-800 bg-transparent pl-11 pr-3 text-sm text-white placeholder:text-neutral-600 outline-none focus:border-[#ff6b1a]"
                                    />
                                </div>
                            </div>

                            <div>
                                <div className="mb-2 flex items-center justify-between">
                                    <label className="text-xs font-semibold text-neutral-300">Password</label>
                                    <Link href="/forgot-password" className="text-xs font-semibold text-[#ff6b1a] hover:underline">
                                        Forgot Password?
                                    </Link>
                                </div>
                                <div className="relative">
                                    <Lock size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" />
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        required
                                        autoComplete="current-password"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="h-11 w-full rounded-xl border border-neutral-800 bg-transparent pl-11 pr-11 text-sm text-white placeholder:text-neutral-600 outline-none focus:border-[#ff6b1a]"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((v) => !v)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300"
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                    >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#ff6b1a] text-sm font-bold text-white shadow-[0_0_24px_rgba(255,107,26,0.35)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                {loading ? <Loader2 size={18} className="animate-spin" /> : <>Log In <ArrowRight size={16} /></>}
                            </button>
                        </form>
                    </div>

                    <p className="mt-6 text-center text-sm text-neutral-400">
                        Don&apos;t have an account?{" "}
                        <Link href="/signup" className="font-bold text-[#ff6b1a] hover:underline">
                            Sign up
                        </Link>
                    </p>
                </div>
            </main>
        </RouteGuard>
    );
}
