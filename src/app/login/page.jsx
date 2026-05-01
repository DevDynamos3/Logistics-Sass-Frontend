"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Headset, Loader2, Lock, Eye, EyeOff, Shield, BadgeCheck, Network, Mail } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";
import RouteGuard from "@/components/RouteGuard";
import BackButton from "@/components/BackButton";
import { getDashboardRoute } from "@/lib/auth";

export default function LoginPage() {
    const { login } = useAuth();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("customer");
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const session = await login(email, password, role);
            toast.success("Welcome back to Fleetra!");
            router.push(getDashboardRoute(session));
        } catch (error) {
            toast.error(error.message || "Failed to login");
        } finally {
            setLoading(false);
        }
    };

    const inputClasses = "w-full h-14 rounded-xl border-none bg-[#f1f3ff] px-4 text-sm font-medium text-[#141b2b] outline-none transition placeholder:text-[#3d4a3d]/40 focus:ring-2 focus:ring-[#006e2f]/40";

    return (
        <RouteGuard redirectAuthenticatedToDashboard>
            <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] px-3 sm:px-6 py-10 text-[#141b2b]">
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#22c55e]/10 blur-3xl" />
                    <div className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#e9edff] blur-3xl" />
                </div>

                <main className="relative z-10 flex w-full max-w-md flex-col items-center justify-center">
                    <div className="w-full flex justify-start mb-6">
                        <BackButton />
                    </div>
                    <div className="w-full rounded-[32px] border border-white/70 bg-[#f9f9ff]/95 p-3 sm:p-8 shadow-[0_24px_60px_rgba(17,24,39,0.08)] backdrop-blur md:p-10">
                        <div className="mb-16 flex items-end justify-between">
                            <span className="text-2xl font-black tracking-tighter text-[#006e2f]">Fleetra</span>
                            <span className="pb-1 text-[10px] font-bold uppercase tracking-widest text-[#3d4a3d]">
                                Customer Portal
                            </span>
                        </div>

                        <div className="mb-10">
                            <h2 className="mb-2 text-[2.5rem] font-black leading-tight tracking-tight text-[#141b2b]">
                                Welcome back
                            </h2>
                            <p className="text-base font-medium text-[#3d4a3d]">Sign in to manage your shipments</p>
                        </div>

                        <motion.form
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.1 }}
                            onSubmit={handleSubmit}
                            className="space-y-6"
                        >
                            <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#eef3f1] p-1">
                                {[
                                    { id: "customer", label: "Customer" },
                                    { id: "driver", label: "Driver" },
                                ].map((item) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => setRole(item.id)}
                                        className={`h-11 rounded-lg text-xs font-black uppercase tracking-[0.14em] transition ${
                                            role === item.id ? "bg-white text-[#006e2f] shadow-sm" : "text-[#3d4a3d]"
                                        }`}
                                    >
                                        {item.label}
                                    </button>
                                ))}
                            </div>
                            <div className="space-y-2">
                                <label className="block px-1 text-[11px] font-bold uppercase tracking-widest text-[#3d4a3d]">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-[#3d4a3d]/50">
                                        <Mail size={18} />
                                    </div>
                                    <input
                                        type="email"
                                        required
                                        placeholder="name@company.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className={`${inputClasses} pl-12`}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between px-1">
                                    <label className="text-[11px] font-bold uppercase tracking-widest text-[#3d4a3d]">
                                        Password
                                    </label>
                                    <Link
                                        href="/forgot-password"
                                        className="text-[11px] font-bold uppercase tracking-widest text-[#006e2f] transition-colors hover:text-[#005321]"
                                    >
                                        Forgot Password?
                                    </Link>
                                </div>
                                <div className="relative">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-[#3d4a3d]/50">
                                        <Lock size={18} />
                                    </div>
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        required
                                        placeholder="********"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className={`${inputClasses} pl-12 pr-12`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-0 flex items-center pr-4 text-[#3d4a3d]/50 transition-colors hover:text-[#006e2f]"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <motion.button
                                whileTap={{ scale: 0.98 }}
                                disabled={loading}
                                className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[#006e2f] to-[#22c55e] text-lg font-bold tracking-tight text-white shadow-lg shadow-[#006e2f]/20 transition-all hover:shadow-xl hover:shadow-[#006e2f]/30 disabled:opacity-70"
                            >
                                {loading ? (
                                    <Loader2 className="animate-spin" size={20} />
                                ) : (
                                    <>
                                        Sign In
                                        <ArrowRight size={20} />
                                    </>
                                )}
                            </motion.button>
                        </motion.form>

                        <div className="mt-10 space-y-4">
                            <p className="text-center text-sm font-medium text-[#3d4a3d]">
                                Don&apos;t have an account?
                            </p>
                            <div className="grid grid-cols-2 gap-4">
                                <Link 
                                    href="/signup/customer" 
                                    className="flex items-center justify-center rounded-xl border border-[#006e2f]/20 bg-white py-3 text-xs font-bold text-[#006e2f] transition-all hover:bg-[#006e2f] hover:text-white"
                                >
                                    Customer Sign up
                                </Link>
                                <Link 
                                    href="/select-role?role=driver" 
                                    className="flex items-center justify-center rounded-xl border border-[#006e2f]/20 bg-white py-3 text-xs font-bold text-[#006e2f] transition-all hover:bg-[#006e2f] hover:text-white"
                                >
                                    Driver Sign up
                                </Link>
                            </div>
                        </div>

                        <div className="mt-12 flex items-center gap-8 opacity-20 grayscale">
                            <Shield size={22} />
                            <BadgeCheck size={22} />
                            <Network size={22} />
                        </div>
                    </div>
                </main>

                <div className="fixed bottom-8 right-8 z-50">
                    <button className="group flex items-center gap-3 rounded-full border border-[#bccbb9]/30 bg-white px-6 py-4 shadow-2xl transition-all hover:bg-[#f1f3ff] active:scale-95">
                        <div className="h-2 w-2 animate-pulse rounded-full bg-[#006e2f]" />
                        <span className="text-xs font-bold uppercase tracking-widest text-[#141b2b]">Live Support</span>
                        <Headset size={18} className="text-[#006e2f] transition-transform group-hover:translate-x-1" />
                    </button>
                </div>
            </div>
        </RouteGuard>
    );
}
