"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Copy, Info, Mail, Send } from "lucide-react";
import { logisticsApi } from "@/lib/logisticsApi";
import { toast } from "react-hot-toast";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [resetToken, setResetToken] = useState("");

    const handleCopyToken = async () => {
        try {
            await navigator.clipboard.writeText(resetToken);
            toast.success("Reset code copied");
        } catch {
            toast.error("Could not copy reset code");
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);

        try {
            const token = await logisticsApi.forgotPassword({ email });
            setResetToken(token);
            setSubmitted(true);
            toast.success("Reset token generated");
        } catch (error) {
            toast.error(error.message || "Failed to generate reset token");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] text-[#141b2b]">
            <header className="sticky top-0 z-50 mx-auto flex h-16 w-full max-w-7xl items-center justify-between bg-[#f9f9ff]/95 px-6 backdrop-blur">
                <div className="flex items-center gap-4">
                    <Link
                        href="/login"
                        className="flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-150 hover:bg-slate-200/50 active:scale-95"
                    >
                        <ArrowLeft size={18} className="text-[#006e2f]" />
                    </Link>
                    <h1 className="text-[1.375rem] font-semibold tracking-tight text-[#141b2b]">Reset Access</h1>
                </div>
                <div className="text-xl font-black tracking-tighter text-[#006e2f]">FLEETRA</div>
            </header>

            <main className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-xl flex-col items-start px-6 pb-24 pt-12">
                <div className="mb-12 space-y-4">
                    <span className="rounded-full bg-[#22c55e]/10 px-3 py-1 text-[0.6875rem] font-medium uppercase tracking-[0.05em] text-[#006e2f]">
                        Security Protocol
                    </span>
                    <h2 className="text-[3.5rem] font-extrabold leading-tight tracking-[-0.02em] text-[#141b2b]">
                        Forgot Password?
                    </h2>
                    <p className="max-w-md text-base leading-6 text-[#3d4a3d]">
                        Enter your registered email below. The current Fleetra API generates a 6-digit reset code that you
                        will use on the next screen to verify your password reset.
                    </p>
                </div>

                <div className="relative w-full overflow-hidden rounded-xl bg-[#f1f3ff] p-8">
                    <div className="absolute -right-16 -top-16 h-32 w-32 rounded-full bg-gradient-to-br from-[#006e2f]/5 to-transparent blur-2xl" />

                    {!submitted ? (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <label htmlFor="identifier" className="ml-1 text-[0.6875rem] font-medium uppercase tracking-widest text-[#6d7b6c]">
                                    Account Identifier
                                </label>
                                <div className="relative flex items-center">
                                    <Mail size={18} className="absolute left-4 text-[#6d7b6c]" />
                                    <input
                                        id="identifier"
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(event) => setEmail(event.target.value)}
                                        placeholder="Email address"
                                        className="h-14 w-full rounded-xl border-none bg-white pl-12 pr-4 text-[#141b2b] outline-none transition-all placeholder:text-[#bccbb9] focus:ring-2 focus:ring-[#006e2f]/50"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[#006e2f] to-[#22c55e] text-lg font-bold text-white shadow-lg shadow-[#006e2f]/20 transition-all hover:shadow-[#006e2f]/30 active:scale-[0.98] disabled:opacity-70"
                            >
                                <span>{loading ? "Sending..." : "Send Reset Link"}</span>
                                <ArrowRight size={18} />
                            </button>
                        </form>
                    ) : (
                        <div className="space-y-6">
                            <div className="space-y-3 rounded-xl bg-white p-6">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#afefb4] text-[#346e40]">
                                    <Info size={20} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-[#141b2b]">Reset Token Ready</h3>
                                    <p className="mt-2 text-sm leading-6 text-[#3d4a3d]">
                                        The current backend returned a 6-digit reset code for{" "}
                                        <span className="font-bold text-[#006e2f]">{email}</span>. Use this code on the reset
                                        password screen to verify the request.
                                    </p>
                                </div>
                                <div className="rounded-xl border border-[#bccbb9] bg-[#f9f9ff] px-4 py-4">
                                    <div className="mb-2 flex items-center justify-between gap-3">
                                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#6d7b6c]">
                                            Reset Code
                                        </p>
                                        <button
                                            type="button"
                                            onClick={handleCopyToken}
                                            className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#006e2f] transition hover:opacity-80"
                                        >
                                            <Copy size={12} />
                                            Copy
                                        </button>
                                    </div>
                                    <p className="break-all text-xl font-black tracking-[0.3em] text-[#006e2f]">{resetToken}</p>
                                </div>
                                <Link
                                    href={`/reset-password?email=${encodeURIComponent(email)}`}
                                    className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[#006e2f] to-[#22c55e] text-sm font-black uppercase tracking-[0.12em] text-white shadow-lg shadow-[#006e2f]/20"
                                >
                                    Continue Reset
                                    <Send size={16} />
                                </Link>
                            </div>

                            <div className="pt-4 text-center">
                                <button type="button" className="text-base font-medium text-[#3d4a3d] transition-colors hover:text-[#006e2f]">
                                    Try another way
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                <div className="mt-20 grid w-full grid-cols-2 gap-4 opacity-60">
                    <div className="aspect-video overflow-hidden rounded-xl grayscale transition-all duration-700 hover:grayscale-0">
                        <Image
                            alt="Modern logistics warehouse"
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAEACoFxUMV5EaNA3ePvPWwLgWKcUiosIdsT_VZ0Abvos9-yZIYLFp7euFM5PlnfxeoTqQ7vFIvhYV8sKy3uv_ezlaMser5d_Ld00T926Mpss81sgRYMeSTiIGl2yHg0qJD99soWQbqSjzrk62c7sP7pkzRtC5v587MG68rxFCXM3C0WTnwSAewSOoXdBQYHB7Yd5rILWu9jT2yAUDRGRO_POD_5N4a-xIsgcZNWWSPoCltpd-gxG1z2GAFwyeP4agpLzgFWg2iRR4f"
                            width={640}
                            height={360}
                            className="h-full w-full object-cover"
                        />
                    </div>
                    <div className="flex aspect-square items-center justify-center rounded-xl bg-[#dce2f7] p-6 text-center">
                        <p className="text-[0.6875rem] leading-relaxed text-[#6d7b6c]">
                            FLEETRA PRECISION SYSTEM
                            <br />
                            SECURE AUTHENTICATION v2.4
                        </p>
                    </div>
                </div>
            </main>

            <div className="pointer-events-none fixed bottom-8 left-1/2 w-full max-w-md -translate-x-1/2 px-6">
                <div className="pointer-events-auto flex items-center gap-4 rounded-xl border border-white/10 bg-white/80 p-4 opacity-100 shadow-[0_16px_32px_rgba(20,27,43,0.06)] backdrop-blur-xl">
                    <Info size={18} className="text-[#006e2f]" />
                    <p className="text-base text-[#141b2b]">
                        Backend note: this API currently returns the reset code directly instead of sending an email.
                    </p>
                </div>
            </div>
        </div>
    );
}
