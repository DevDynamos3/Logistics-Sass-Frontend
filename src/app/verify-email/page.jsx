"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, ArrowLeft, CheckCircle2, Loader2, Lock, ShieldCheck } from "lucide-react";
import { logisticsApi } from "@/lib/logisticsApi";
import { toast } from "react-hot-toast";

const OTP_LENGTH = 6;

function VerifyEmailContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const userId = searchParams.get("userId");
    const tokenFromQuery = searchParams.get("token") || "";
    const email = searchParams.get("email");

    const initialOtp = useMemo(() => {
        const digits = tokenFromQuery.replace(/\D/g, "").slice(0, OTP_LENGTH);
        return digits.padEnd(OTP_LENGTH, " ").split("").map((char) => (char === " " ? "" : char));
    }, [tokenFromQuery]);

    const [otp, setOtp] = useState(initialOtp);
    const [loading, setLoading] = useState(false);
    const [verified, setVerified] = useState(false);

    const token = otp.join("").trim();

    const focusInput = (index) => {
        if (index < 0 || index >= OTP_LENGTH) return;
        document.getElementById(`otp-${index}`)?.focus();
    };

    const handleDigitChange = (index, value) => {
        const digits = value.replace(/\D/g, "");
        if (!digits) {
            setOtp((prev) => {
                const next = [...prev];
                next[index] = "";
                return next;
            });
            return;
        }

        if (digits.length > 1) {
            setOtp((prev) => {
                const next = [...prev];
                for (let i = 0; i < digits.length && index + i < OTP_LENGTH; i += 1) {
                    next[index + i] = digits[i];
                }
                return next;
            });
            focusInput(Math.min(index + digits.length, OTP_LENGTH - 1));
            return;
        }

        setOtp((prev) => {
            const next = [...prev];
            next[index] = digits;
            return next;
        });

        if (index < OTP_LENGTH - 1) {
            focusInput(index + 1);
        }
    };

    const handleKeyDown = (index, event) => {
        if (event.key === "Backspace" && !otp[index] && index > 0) {
            focusInput(index - 1);
        }
        if (event.key === "ArrowLeft" && index > 0) {
            event.preventDefault();
            focusInput(index - 1);
        }
        if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
            event.preventDefault();
            focusInput(index + 1);
        }
    };

    const handlePaste = (index, event) => {
        const pasted = (event.clipboardData?.getData("text") || "").replace(/\D/g, "");
        if (!pasted) return;
        event.preventDefault();
        handleDigitChange(index, pasted.slice(0, OTP_LENGTH - index));
    };

    useEffect(() => {
        if (!userId) {
            toast.error("Missing userId. Open verification from your signup flow.");
        }
    }, [userId]);

    const handleVerify = async (event) => {
        event.preventDefault();
        if (!userId) {
            toast.error("Missing userId. Open verification from your signup flow.");
            return;
        }
        if (token.length !== OTP_LENGTH) {
            toast.error("Enter the 6-digit verification code.");
            return;
        }

        setLoading(true);
        try {
            await logisticsApi.verifyEmail({ userId, token });
            setVerified(true);
            toast.success("Account verified successfully");
        } catch (error) {
            toast.error(error.message || "Verification failed");
        } finally {
            setLoading(false);
        }
    };

    const maskedContact = email || "your registered email";

    return (
        <div className="min-h-screen bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] px-6 pb-10 pt-5 dark:bg-[linear-gradient(180deg,#050505_0%,#0a0e05_45%,#0b0b0b_100%)]">
            <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
                <div className="flex items-center gap-3">
                    <Link
                        href="/signup"
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-primary-700 shadow-sm dark:bg-neutral-900 dark:text-primary-300"
                    >
                        <ArrowLeft size={18} />
                    </Link>
                    <h1 className="text-lg font-semibold tracking-tight dark:text-white">Verification</h1>
                </div>
                <span className="text-xl font-black tracking-tight text-primary-700 dark:text-primary-300">Fleetra</span>
            </header>

            <main className="mx-auto mt-10 w-full max-w-md">
                <div className="mb-10">
                    <h2 className="text-5xl font-extrabold tracking-tighter text-neutral-900 dark:text-white">Verify Your Account</h2>
                    <p className="mt-4 text-base font-medium leading-relaxed text-neutral-500">
                        Enter the 6-digit verification code sent to <span className="font-bold text-primary-700 dark:text-primary-300">{maskedContact}</span>.
                    </p>
                </div>

                {!userId && !verified && (
                    <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/40 dark:bg-amber-900/20 dark:text-amber-200">
                        <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                        <span>
                            We could not find your registration session. Please <Link href="/signup" className="font-bold underline">sign up again</Link> to receive a new code.
                        </span>
                    </div>
                )}

                {!verified ? (
                    <form onSubmit={handleVerify} className="space-y-8">
                        <div className="grid grid-cols-6 gap-3">
                            {Array.from({ length: OTP_LENGTH }).map((_, index) => (
                                <input
                                    key={index}
                                    id={`otp-${index}`}
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={1}
                                    value={otp[index]}
                                    onChange={(event) => handleDigitChange(index, event.target.value)}
                                    onKeyDown={(event) => handleKeyDown(index, event)}
                                    onPaste={(event) => handlePaste(index, event)}
                                    autoFocus={index === 0}
                                    className="aspect-square w-full rounded-xl border-0 bg-white text-center text-2xl font-black text-primary-700 shadow-sm outline-none ring-0 focus:ring-2 focus:ring-primary-500/40 dark:bg-neutral-900 dark:text-primary-300"
                                    placeholder="."
                                />
                            ))}
                        </div>

                        <div className="space-y-5">
                            <button
                                type="submit"
                                disabled={loading || !userId || token.length !== OTP_LENGTH}
                                className="w-full rounded-full bg-gradient-to-r from-primary-700 to-primary-500 py-5 text-sm font-black uppercase tracking-[0.14em] text-white shadow-lg shadow-primary-500/25 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                {loading ? (
                                    <span className="inline-flex items-center gap-2">
                                        <Loader2 className="animate-spin" size={18} />
                                        Verifying...
                                    </span>
                                ) : (
                                    "Verify and Proceed"
                                )}
                            </button>

                            <div className="text-center text-sm text-neutral-500">
                                Did not receive the code? Check your spam folder, or{" "}
                                <Link href="/signup" className="font-bold text-primary-700 hover:underline dark:text-primary-300">
                                    register again
                                </Link>
                                .
                            </div>
                        </div>
                    </form>
                ) : (
                    <div className="space-y-5 rounded-3xl border border-green-100 bg-white p-8 text-center shadow-sm dark:border-green-900/40 dark:bg-neutral-900">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
                            <CheckCircle2 size={32} />
                        </div>
                        <h3 className="text-2xl font-black dark:text-white">Verified</h3>
                        <p className="text-sm text-neutral-500">Your Fleetra account is now verified and ready for secure access.</p>
                        <button
                            onClick={() => router.push("/login")}
                            className="h-12 w-full rounded-xl bg-primary-600 text-sm font-black uppercase tracking-[0.12em] text-white"
                        >
                            Continue to Login
                        </button>
                    </div>
                )}

                <section className="mt-12 hidden md:block">
                    <div className="grid grid-cols-12 gap-4">
                        <div className="col-span-8 rounded-2xl bg-white p-6 shadow-sm dark:bg-neutral-900">
                            <h4 className="text-lg font-bold dark:text-white">Secure Verification</h4>
                            <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                                Fleetra Nigeria uses encrypted verification signals to protect your account and dispatch access.
                            </p>
                        </div>
                        <div className="col-span-4 rounded-2xl bg-primary-700 p-6 text-white">
                            <p className="text-[10px] font-black uppercase tracking-[0.14em] opacity-80">Current Status</p>
                            <p className="mt-2 text-2xl font-black">{verified ? "Verified" : "Awaiting"}</p>
                            <div className="mt-3 flex items-center gap-2 text-sm opacity-90">
                                {verified ? <ShieldCheck size={14} /> : <Lock size={14} />}
                                <span>{verified ? "Security linked" : "Hardware link pending"}</span>
                            </div>
                        </div>
                    </div>
                </section>

                <footer className="mt-10 border-t border-neutral-200 pt-6 text-center text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-400 dark:border-neutral-800">
                    Enterprise grade security protocol
                </footer>
            </main>
        </div>
    );
}

export default function VerifyEmailPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] dark:bg-black">
                    <Loader2 className="animate-spin text-primary-600" size={40} />
                </div>
            }
        >
            <VerifyEmailContent />
        </Suspense>
    );
}
