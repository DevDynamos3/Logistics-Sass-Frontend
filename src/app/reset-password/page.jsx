"use client";

import React, { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, Info, Lock, Mail, Send } from "lucide-react";
import { logisticsApi } from "@/lib/logisticsApi";
import { toast } from "react-hot-toast";

function ResetPasswordContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState("idle");
    const [email, setEmail] = useState(searchParams.get("email") || "");
    const [token, setToken] = useState(searchParams.get("token") || "");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!email || !token) {
            toast.error("Email and reset code are required");
            return;
        }

        if (password !== confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        setLoading(true);
        try {
            await logisticsApi.resetPassword({
                email,
                token,
                newPassword: password,
            });
            setStatus("success");
            toast.success("Password reset successfully!");
        } catch (error) {
            toast.error(error.message || "Failed to reset password");
        } finally {
            setLoading(false);
        }
    };

    if (!searchParams.get("email") && !email) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] p-5 text-center">
                <p className="text-xs font-bold uppercase tracking-widest text-red-500">
                    Missing reset request context. Start from forgot password first.
                </p>
            </main>
        );
    }

    return (
        <div className="flex min-h-screen flex-col bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] text-[#141b2b]">
            <header className="sticky top-0 z-50 flex w-full items-center justify-between bg-[#f9f9ff]/95 px-6 py-4 backdrop-blur">
                <div className="flex items-center gap-4">
                    <Link
                        href="/forgot-password"
                        className="flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-150 hover:bg-[#f1f3ff] active:scale-95"
                    >
                        <ArrowLeft size={18} className="text-[#006e2f]" />
                    </Link>
                    <span className="text-2xl font-black tracking-tighter text-[#006e2f]">Fleetra</span>
                </div>
                <div className="w-10" />
            </header>

            <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-12">
                <div className="absolute -right-[10%] top-[-10%] h-96 w-96 rounded-full bg-[#22c55e]/10 blur-[120px]" />
                <div className="absolute -bottom-[5%] left-[-5%] h-64 w-64 rounded-full bg-[#afefb4]/20 blur-[80px]" />

                <div className="z-10 w-full max-w-md space-y-8">
                    <div className="space-y-4">
                        <h1 className="mb-2 text-[3.5rem] font-black leading-none tracking-tight text-[#141b2b]">
                            Reset Password
                        </h1>
                        <p className="max-w-xs text-lg leading-relaxed text-[#3d4a3d]">
                            Enter the email, 6-digit reset code, and your new password to complete secure recovery.
                        </p>
                    </div>

                    {status !== "success" ? (
                        <div className="rounded-xl border border-[#bccbb9]/10 bg-[#f1f3ff] p-1 shadow-sm">
                            <form onSubmit={handleSubmit} className="space-y-8 rounded-[0.6rem] bg-white p-8">
                                <div className="space-y-2">
                                    <label className="ml-1 text-xs font-bold uppercase tracking-[0.05em] text-[#3d4a3d]" htmlFor="email">
                                        Email Address
                                    </label>
                                    <div className="relative group">
                                        <div className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[#3d4a3d] transition-colors group-focus-within:text-[#006e2f]">
                                            <Mail size={20} />
                                        </div>
                                        <input
                                            id="email"
                                            type="email"
                                            value={email}
                                            onChange={(event) => setEmail(event.target.value)}
                                            className="w-full rounded-xl border-2 border-transparent bg-[#f1f3ff] py-4 pl-12 pr-4 text-[#141b2b] transition-all placeholder:text-[#bccbb9] focus:border-[#006e2f]/50 focus:ring-0"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="ml-1 text-xs font-bold uppercase tracking-[0.05em] text-[#3d4a3d]" htmlFor="token">
                                        Reset Code
                                    </label>
                                    <div className="relative group">
                                        <div className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[#3d4a3d] transition-colors group-focus-within:text-[#006e2f]">
                                            <Info size={20} />
                                        </div>
                                        <input
                                            id="token"
                                            type="text"
                                            inputMode="numeric"
                                            pattern="[0-9]*"
                                            maxLength={6}
                                            required
                                            value={token}
                                            onChange={(event) => setToken(event.target.value.replace(/\D/g, "").slice(0, 6))}
                                            placeholder="Enter 6-digit code"
                                            className="w-full rounded-xl border-2 border-transparent bg-[#f1f3ff] py-4 pl-12 pr-4 text-[#141b2b] tracking-[0.3em] transition-all placeholder:text-[#bccbb9] focus:border-[#006e2f]/50 focus:ring-0"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="ml-1 text-xs font-bold uppercase tracking-[0.05em] text-[#3d4a3d]" htmlFor="password">
                                        New Password
                                    </label>
                                    <div className="relative group">
                                        <div className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[#3d4a3d] transition-colors group-focus-within:text-[#006e2f]">
                                            <Lock size={20} />
                                        </div>
                                        <input
                                            id="password"
                                            type={showPassword ? "text" : "password"}
                                            required
                                            value={password}
                                            onChange={(event) => setPassword(event.target.value)}
                                            placeholder="Enter new password"
                                            className="w-full rounded-xl border-2 border-transparent bg-[#f1f3ff] py-4 pl-12 pr-14 text-[#141b2b] transition-all placeholder:text-[#bccbb9] focus:border-[#006e2f]/50 focus:ring-0"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute inset-y-0 right-0 flex items-center pr-4 text-[#3d4a3d] transition-colors hover:text-[#006e2f]"
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="ml-1 text-xs font-bold uppercase tracking-[0.05em] text-[#3d4a3d]" htmlFor="confirmPassword">
                                        Confirm Password
                                    </label>
                                    <div className="relative group">
                                        <div className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[#3d4a3d] transition-colors group-focus-within:text-[#006e2f]">
                                            <Lock size={20} />
                                        </div>
                                        <input
                                            id="confirmPassword"
                                            type={showConfirmPassword ? "text" : "password"}
                                            required
                                            value={confirmPassword}
                                            onChange={(event) => setConfirmPassword(event.target.value)}
                                            placeholder="Confirm new password"
                                            className="w-full rounded-xl border-2 border-transparent bg-[#f1f3ff] py-4 pl-12 pr-14 text-[#141b2b] transition-all placeholder:text-[#bccbb9] focus:border-[#006e2f]/50 focus:ring-0"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute inset-y-0 right-0 flex items-center pr-4 text-[#3d4a3d] transition-colors hover:text-[#006e2f]"
                                        >
                                            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>

                                <motion.button
                                    whileTap={{ scale: 0.98 }}
                                    disabled={loading}
                                    className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-br from-[#006e2f] to-[#22c55e] px-6 py-5 text-lg font-bold text-white shadow-lg shadow-[#006e2f]/20 transition-all hover:shadow-[#006e2f]/30 active:scale-[0.98] disabled:opacity-70"
                                >
                                    <span>{loading ? "Updating Password" : "Update Password"}</span>
                                    <Send size={18} />
                                </motion.button>
                            </form>
                        </div>
                    ) : (
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="space-y-8 rounded-xl border border-[#bccbb9]/10 bg-[#f1f3ff] p-1 shadow-sm"
                        >
                            <div className="space-y-6 rounded-[0.6rem] bg-white p-8 text-center">
                                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#22c55e] text-white shadow-lg">
                                    <CheckCircle2 size={30} />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black text-[#141b2b]">Password Updated</h3>
                                    <p className="mt-2 text-sm leading-6 text-[#3d4a3d]">
                                        Your password has been reset successfully. You can now sign in with your new credentials.
                                    </p>
                                </div>
                                <motion.button
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => router.push("/login")}
                                    className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-br from-[#006e2f] to-[#22c55e] px-6 py-5 text-lg font-bold text-white shadow-lg shadow-[#006e2f]/20"
                                >
                                    Back to Login
                                    <ArrowRight size={18} />
                                </motion.button>
                            </div>
                        </motion.div>
                    )}

                    <div className="flex items-start gap-4 rounded-xl border border-[#afefb4]/30 bg-[#afefb4]/10 p-6">
                        <div className="flex items-center justify-center rounded-full bg-[#afefb4] p-2 text-[#346e40]">
                            <Info size={18} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-[#346e40]">
                                The backend validates this 6-digit code against the stored password reset token before it
                                updates the password.
                            </p>
                        </div>
                    </div>
                </div>
            </main>

            <div className="pointer-events-none fixed bottom-12 right-12 hidden h-80 w-80 opacity-40 mix-blend-multiply lg:block">
                <div className="h-full w-full overflow-hidden rounded-3xl grayscale">
                    <Image
                        alt="Modern logistics truck silhouette"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuCNq5lkH-M82rwz8uBVQQ4w34DHzGjsnyIMrymZT9eqwfcUgv7KO77TbDJzCfHeCTABHuh_qDZrKL5VYR9AXwPKL5wNhcv8gaiKsMkNEXq7UP9ImtngR59IZJTS9T9cWfPBrAxfZunbUkPQVnXpzi-dqGd0I2ANhdwMkw_acYaQ0f0RgxgzyiHK7Ivp_tkOZkqKCSkM5tJXUzoHPXBsEQLLATFRbNLSXLYYFpJGIwtIwL1xrPa_Leh_Co39D4lYC0oHPugL-r723NSf"
                        width={640}
                        height={640}
                        className="h-full w-full object-cover"
                    />
                </div>
            </div>

            <footer className="p-8 text-center text-[#3d4a3d]">
                <p className="text-[0.6875rem] font-bold uppercase tracking-widest opacity-50">
                    © 2024 FLEETRA LOGISTICS SYSTEMS. KINETIC HORIZON V.1.0
                </p>
            </footer>
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)]">
                    <Send size={24} className="text-[#006e2f]" />
                </div>
            }
        >
            <ResetPasswordContent />
        </Suspense>
    );
}
