"use client";

import React, { Suspense, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Mail, Lock, ArrowRight, Loader2, Phone, User,
    Truck, Building2, MapPin, AlignLeft, Eye, EyeOff, ShieldCheck, CheckCircle2
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { toast } from "react-hot-toast";
import { useRouter, useSearchParams } from "next/navigation";
import RouteGuard from "@/components/RouteGuard";
import BackButton from "@/components/BackButton";
import { logisticsApi } from "@/lib/logisticsApi";

function DriverSignupContent() {
    const { driverSignup } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    
    const [loading, setLoading] = useState(false);
    const [driverType, setDriverType] = useState("individual"); 
    const [showPassword, setShowPassword] = useState(false);
    
    const [organizations, setOrganizations] = useState([]);
    const [loadingOrgs, setLoadingOrgs] = useState(false);

    useEffect(() => {
        if (driverType === "organization" && organizations.length === 0) {
            const fetchOrgs = async () => {
                setLoadingOrgs(true);
                try {
                    const orgs = await logisticsApi.getOrganizations();
                    setOrganizations(orgs);
                } catch (error) {
                    toast.error("Failed to load organizations");
                } finally {
                    setLoadingOrgs(false);
                }
            };
            fetchOrgs();
        }
    }, [driverType, organizations.length]);

    useEffect(() => {
        const type = searchParams.get("type");
        if (type === "organization" || type === "individual") {
            setDriverType(type);
        }
    }, [searchParams]);

    const [formData, setFormData] = useState({
        email: "",
        password: "",
        fullName: "",
        phoneNumber: "",
        bio: "",
        address: "",
        unitId: "" 
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const result = await driverSignup({
                email: formData.email,
                password: formData.password,
                fullName: formData.fullName,
                phoneNumber: formData.phoneNumber,
                bio: formData.bio || "No bio provided",
                address: formData.address || "No address provided",
                profileImage: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(formData.fullName || formData.email)}`,
                unitId: driverType === "organization" && formData.unitId ? formData.unitId : null
            });

            const userId = result?.userId;
            const token = result?.token;

            toast.success("Driver account created. Verifying your email next.");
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

    return (
        <RouteGuard redirectAuthenticatedToDashboard>
            <main className="relative min-h-screen overflow-hidden bg-[#f8fafc] px-4 py-12 text-gray-900 md:px-8">
                <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-[#22c55e]/5 blur-[110px]" />
                <div className="pointer-events-none absolute right-0 top-24 h-80 w-80 rounded-full bg-blue-50/50 blur-[120px]" />

                <div className="mx-auto flex w-full max-w-[600px] flex-col items-center">
                    <div className="w-full flex justify-start mb-8">
                        <BackButton />
                    </div>
                    <section className="w-full rounded-[32px] border border-gray-100 bg-white p-3 shadow-[0_20px_50px_rgba(0,0,0,0.04)] md:p-10">
                        <div className="mb-10 flex flex-col items-center text-center">
                            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f1f8f3] text-[#006e2f]">
                                {driverType === "organization" ? <Building2 size={24} /> : <User size={24} />}
                            </div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#006e2f]">
                                {driverType === "organization" ? "Fleet Organization Enrollment" : "Independent Carrier Enrollment"}
                            </p>
                            <h1 className="mt-3 text-3xl font-black tracking-tight text-gray-900">
                                Create Driver Account
                            </h1>
                            <p className="mt-3 text-sm leading-6 text-gray-500">
                                Provide your professional information to join the Fleetra delivery network.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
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
                                        placeholder="Password"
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

                                <div className="relative group md:col-span-2">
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

                                <div className="relative group md:col-span-2">
                                    <div className="pointer-events-none absolute left-0 top-0 flex items-start pl-5 pt-4">
                                        <AlignLeft size={18} className={iconClasses} />
                                    </div>
                                    <textarea
                                        name="bio"
                                        rows={3}
                                        value={formData.bio}
                                        onChange={handleChange}
                                        placeholder="Driver Bio (experience, routes, specialty)"
                                        className="w-full rounded-2xl border border-gray-200 bg-white py-4 pl-14 pr-4 text-sm font-medium text-gray-900 outline-none transition focus:border-[#006e2f] focus:ring-4 focus:ring-[#22c55e]/15 resize-none"
                                    />
                                </div>

                                {driverType === "organization" && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: "auto" }}
                                        className="relative group md:col-span-2"
                                    >
                                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-5">
                                            <Building2 size={18} className={iconClasses} />
                                        </div>
                                        <select
                                            name="unitId"
                                            required={driverType === "organization"}
                                            value={formData.unitId}
                                            onChange={handleChange}
                                            className={`${inputClasses} appearance-none cursor-pointer`}
                                            disabled={loadingOrgs}
                                        >
                                            <option value="" disabled>
                                                {loadingOrgs ? "Loading organizations..." : "Select Fleet Organization"}
                                            </option>
                                            {organizations.map((org) => (
                                                <option key={org.id} value={org.id}>
                                                    {org.name}
                                                </option>
                                            ))}
                                        </select>
                                        {loadingOrgs && (
                                            <div className="absolute inset-y-0 right-10 flex items-center pr-2">
                                                <Loader2 size={16} className="animate-spin text-gray-400" />
                                            </div>
                                        )}
                                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-5 text-gray-400">
                                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                                            </svg>
                                        </div>
                                    </motion.div>
                                )}
                            </div>

                            <motion.button
                                whileTap={{ scale: 0.99 }}
                                disabled={loading}
                                className="mt-4 flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#006e2f] text-xs font-black uppercase tracking-[0.2em] text-white shadow-xl transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                {loading ? (
                                    <Loader2 className="animate-spin" size={18} />
                                ) : (
                                    <>
                                        Complete Registration
                                        <ArrowRight size={18} strokeWidth={3} />
                                    </>
                                )}
                            </motion.button>
                        </form>

                        <div className="mt-10 flex flex-col items-center gap-4 border-t border-gray-50 pt-8">
                            <p className="text-sm text-gray-500">
                                Already have an account?{" "}
                                <Link href="/login" className="font-bold text-[#006e2f] hover:underline">
                                    Sign In
                                </Link>
                            </p>
                            <Link href="/select-role" className="text-xs font-bold uppercase tracking-widest text-gray-400 transition hover:text-[#006e2f]">
                                Back to role selection
                            </Link>
                        </div>
                    </section>
                </div>
            </main>
        </RouteGuard>
    );
}

export default function DriverSignupPage() {
    return (
        <Suspense fallback={null}>
            <DriverSignupContent />
        </Suspense>
    );
}
