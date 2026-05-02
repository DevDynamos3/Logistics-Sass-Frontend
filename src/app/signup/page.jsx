"use client";

import React, { Suspense, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Mail, Mail as UserIcon, Lock, ArrowRight, Loader2, Phone, User,
    Truck, Building2, UserCircle, MapPin, AlignLeft, Eye, EyeOff, ShieldCheck, CheckCircle2
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { toast } from "react-hot-toast";
import { useRouter, useSearchParams } from "next/navigation";
import RouteGuard from "@/components/RouteGuard";

function SignupContent() {
    const { signup, driverSignup } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const roleFromQuery = searchParams.get("role");
    const [loading, setLoading] = useState(false);
    const [role, setRole] = useState(roleFromQuery === "driver" ? "driver" : "user"); // user or driver
    const [driverType, setDriverType] = useState("individual"); // individual or organization
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (roleFromQuery === "driver") {
            setRole("driver");
            return;
        }
        if (roleFromQuery === "user") {
            setRole("user");
        }
    }, [roleFromQuery]);

    const [formData, setFormData] = useState({
        email: "",
        password: "",
        fullName: "",
        phoneNumber: "",
        bio: "",
        address: "",
        unitId: "" // For organization drivers
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            let result;
            if (role === "user") {
                result = await signup({
                    email: formData.email,
                    password: formData.password,
                    fullName: formData.fullName,
                    phoneNumber: formData.phoneNumber
                });
            } else {
                result = await driverSignup({
                    email: formData.email,
                    password: formData.password,
                    fullName: formData.fullName,
                    phoneNumber: formData.phoneNumber,
                    bio: formData.bio || "No bio provided",
                    address: formData.address || "No address provided",
                    profileImage: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(formData.fullName || formData.email)}`,
                    unitId: driverType === "organization" && formData.unitId ? formData.unitId : null
                });
            }

            const userId = result?.customerId || result?.userId;
            const token = result?.token;

            toast.success("Account created. Verifying your email next.");
            if (userId && token) {
                router.push(`/verify-email?userId=${encodeURIComponent(userId)}&token=${encodeURIComponent(token)}`);
                return;
            }

            router.push("/login");
        } catch (error) {
            toast.error(error.message || "Signup failed");
        } finally {
            setLoading(false);
        }
    };

    const inputClasses = "w-full h-14 rounded-2xl border border-gray-200 bg-white pl-14 pr-4 text-sm font-medium text-gray-900 outline-none transition focus:border-[#006e2f] focus:ring-4 focus:ring-[#22c55e]/15";
    const iconClasses = "text-gray-400 group-focus-within:text-[#006e2f] transition-colors";
    const roleOptions = [
        {
            value: "user",
            label: "Customer",
            description: "Book and track deliveries with a streamlined shipper flow.",
            icon: UserIcon,
        },
        {
            value: "driver",
            label: "Driver",
            description: "Create your rider profile and start taking delivery jobs.",
            icon: Truck,
        },
    ];

    const driverOptions = [
        {
            value: "individual",
            label: "Individual Driver",
            description: "For independent riders and van operators.",
            icon: UserCircle,
        },
        {
            value: "organization",
            label: "Organization Driver",
            description: "For drivers assigned to a Fleetra unit or hub.",
            icon: Building2,
        },
    ];

    return (
        <RouteGuard redirectAuthenticatedToDashboard>
            <main className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] px-4 py-8 text-gray-900 md:px-8 md:py-10">
                <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-[#22c55e]/10 blur-[110px]" />
                <div className="pointer-events-none absolute right-0 top-24 h-80 w-80 rounded-full bg-[#e9edff] blur-[120px]" />

                <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[1.05fr_0.95fr]">
                    <section className="flex flex-col justify-between rounded-[36px] border border-[#d6ebd9] bg-gradient-to-br from-white via-[#f8fbf9] to-[#eef6f1] p-6 shadow-[0_24px_70px_rgba(0,110,47,0.08)] md:p-8">
                        <div className="space-y-8">
                            <div className="inline-flex items-center gap-2 rounded-full border border-[#d6ebd9] bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#006e2f]">
                                <ShieldCheck size={14} />
                                Fleetra Access
                            </div>

                            <div className="space-y-4">
                                <h1 className="max-w-lg text-4xl font-black tracking-tight text-gray-900 md:text-5xl">
                                    Create your Fleetra account with the brand experience users already know.
                                </h1>
                                <p className="max-w-xl text-sm leading-7 text-gray-600 md:text-base">
                                    White surfaces, cleaner focus states, and a role-based signup flow designed for Nigerian
                                    logistics operations.
                                </p>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                {roleOptions.map((option) => {
                                    const Icon = option.icon;
                                    const isActive = role === option.value;

                                    return (
                                        <button
                                            key={option.value}
                                            type="button"
                                            onClick={() => setRole(option.value)}
                                            className={`rounded-[28px] border p-5 text-left transition ${
                                                isActive
                                                    ? "border-[#cde5d2] bg-white shadow-[0_16px_40px_rgba(34,197,94,0.14)]"
                                                    : "border-white/70 bg-white/70 hover:border-[#d6ebd9] hover:bg-white"
                                            }`}
                                        >
                                            <div className="mb-8 flex items-center justify-between">
                                                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${isActive ? "bg-[#22c55e] text-white" : "bg-[#f1f8f3] text-[#006e2f]"}`}>
                                                    <Icon size={22} />
                                                </div>
                                                {isActive ? <CheckCircle2 size={18} className="text-[#006e2f]" /> : null}
                                            </div>
                                            <h2 className="text-lg font-black tracking-tight text-gray-900">{option.label}</h2>
                                            <p className="mt-2 text-sm leading-6 text-gray-600">{option.description}</p>
                                        </button>
                                    );
                                })}
                            </div>

                            <AnimatePresence>
                                {role === "driver" && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 16 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -12 }}
                                        className="rounded-[28px] border border-[#d6ebd9] bg-white p-5"
                                    >
                                        <div className="mb-4">
                                            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#006e2f]">
                                                Driver Setup
                                            </p>
                                            <h3 className="mt-2 text-xl font-black tracking-tight text-gray-900">
                                                Choose how this driver account will operate
                                            </h3>
                                        </div>

                                        <div className="grid gap-4 sm:grid-cols-2">
                                            {driverOptions.map((option) => {
                                                const Icon = option.icon;
                                                const isActive = driverType === option.value;

                                                return (
                                                    <button
                                                        key={option.value}
                                                        type="button"
                                                        onClick={() => setDriverType(option.value)}
                                                        className={`rounded-[24px] border p-4 text-left transition ${
                                                            isActive
                                                                ? "border-[#cde5d2] bg-[#f1f8f3]"
                                                                : "border-gray-200 bg-white hover:border-[#d6ebd9] hover:bg-[#f1f8f3]/70"
                                                        }`}
                                                    >
                                                        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#006e2f] shadow-sm">
                                                            <Icon size={20} />
                                                        </div>
                                                        <h4 className="text-sm font-black uppercase tracking-[0.12em] text-gray-900">
                                                            {option.label}
                                                        </h4>
                                                        <p className="mt-2 text-sm leading-6 text-gray-600">{option.description}</p>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <div className="mt-8 grid gap-4 border-t border-[#d6ebd9] pt-6 text-sm text-gray-600 sm:grid-cols-3">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-500">White-first UI</p>
                                <p className="mt-2 leading-6">Clean forms and brand-green accents match the newer Fleetra screens.</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-500">Role-driven flow</p>
                                <p className="mt-2 leading-6">Customer and driver onboarding stay clear from the first interaction.</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-500">Operational fit</p>
                                <p className="mt-2 leading-6">Organization drivers can still attach their assigned unit during signup.</p>
                            </div>
                        </div>
                    </section>

                    <section className="rounded-[36px] border border-gray-100 bg-white p-5 shadow-[0_22px_60px_rgba(17,24,39,0.08)] md:p-8">
                        <div className="mb-8 flex items-start justify-between gap-4">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#006e2f]">
                                    {role === "driver" ? "Driver Enrollment" : "Customer Enrollment"}
                                </p>
                                <h2 className="mt-2 text-3xl font-black tracking-tight text-gray-900">
                                    Create Account
                                </h2>
                                <p className="mt-3 max-w-md text-sm leading-6 text-gray-600">
                                    Enter your details to continue into Fleetra&apos;s delivery and operations network.
                                </p>
                            </div>

                            <Link
                                href="/select-role"
                                className="hidden rounded-full border border-gray-200 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-gray-600 transition hover:border-[#cde5d2] hover:text-[#006e2f] md:inline-flex"
                            >
                                Change Role
                            </Link>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="relative group md:col-span-2">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-5">
                                        <User size={18} className={iconClasses} />
                                    </div>
                                    <input
                                        name="fullName"
                                        required
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        placeholder="Full Name"
                                        className={inputClasses}
                                    />
                                </div>

                                <div className="relative group">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-5">
                                        <Mail size={18} className={iconClasses} />
                                    </div>
                                    <input
                                        name="email"
                                        type="email"
                                        required
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="Email Address"
                                        className={inputClasses}
                                    />
                                </div>

                                <div className="relative group">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-5">
                                        <Phone size={18} className={iconClasses} />
                                    </div>
                                    <input
                                        name="phoneNumber"
                                        required
                                        value={formData.phoneNumber}
                                        onChange={handleChange}
                                        placeholder="Phone Number"
                                        className={inputClasses}
                                    />
                                </div>

                                <div className="relative group md:col-span-2">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-5">
                                        <Lock size={18} className={iconClasses} />
                                    </div>
                                    <input
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        required
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Create Password"
                                        className={`${inputClasses} pr-14`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-0 flex items-center pr-5 text-gray-400 transition-colors hover:text-[#006e2f]"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>

                                {role === "driver" && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="space-y-4 md:col-span-2"
                                    >
                                        <div className="relative group">
                                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-5">
                                                <MapPin size={18} className={iconClasses} />
                                            </div>
                                            <input
                                                name="address"
                                                required
                                                value={formData.address}
                                                onChange={handleChange}
                                                placeholder="Physical Address"
                                                className={inputClasses}
                                            />
                                        </div>

                                        <div className="relative group">
                                            <div className="pointer-events-none absolute left-0 top-0 flex items-start pl-5 pt-4">
                                                <AlignLeft size={18} className={iconClasses} />
                                            </div>
                                            <textarea
                                                name="bio"
                                                rows={4}
                                                value={formData.bio}
                                                onChange={handleChange}
                                                placeholder="Driver Bio (experience, routes, specialty)"
                                                className="w-full rounded-2xl border border-gray-200 bg-white py-4 pl-14 pr-4 text-sm font-medium text-gray-900 outline-none transition focus:border-[#006e2f] focus:ring-4 focus:ring-[#22c55e]/15 resize-none"
                                            />
                                        </div>

                                        {driverType === "organization" && (
                                            <motion.div
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                className="relative group"
                                            >
                                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-5">
                                                    <Building2 size={18} className={iconClasses} />
                                                </div>
                                                <input
                                                    name="unitId"
                                                    required
                                                    value={formData.unitId}
                                                    onChange={handleChange}
                                                    placeholder="Assigned Unit ID"
                                                    className={inputClasses}
                                                />
                                            </motion.div>
                                        )}
                                    </motion.div>
                                )}
                            </div>

                            <div className="rounded-[24px] border border-[#d6ebd9] bg-[#f1f8f3]/80 px-4 py-4 text-xs leading-6 text-gray-600">
                                By creating an account, you agree to Fleetra&apos;s <span className="font-bold text-[#006e2f]">Terms of Service</span> and <span className="font-bold text-[#006e2f]">Privacy Policy</span>.
                            </div>

                            <motion.button
                                whileTap={{ scale: 0.99 }}
                                disabled={loading}
                                className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#111111] text-sm font-black uppercase tracking-[0.18em] text-[#b7ff64] shadow-[0_18px_40px_rgba(17,24,39,0.18)] transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                {loading ? (
                                    <Loader2 className="animate-spin" size={18} />
                                ) : (
                                    <>
                                        Create {role === "driver" ? "Driver" : "Customer"} Account
                                        <ArrowRight size={18} strokeWidth={3} />
                                    </>
                                )}
                            </motion.button>
                        </form>

                        <div className="mt-6 flex flex-col gap-3 border-t border-gray-100 pt-6 text-sm text-gray-600 sm:flex-row sm:items-center sm:justify-between">
                            <p>
                                Already have an account?{" "}
                                <Link href="/login" className="font-black text-[#006e2f] hover:underline">
                                    Sign In
                                </Link>
                            </p>
                            <Link href="/select-role" className="text-sm font-semibold text-gray-500 transition hover:text-[#006e2f]">
                                Back to role selection
                            </Link>
                        </div>
                    </section>
                </div>
            </main>
        </RouteGuard>
    );
}

export default function SignupPage() {
    return (
        <Suspense fallback={null}>
            <SignupContent />
        </Suspense>
    );
}
