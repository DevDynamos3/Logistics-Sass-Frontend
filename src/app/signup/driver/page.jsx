"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
    AlignLeft,
    ArrowLeft,
    ArrowRight,
    Building2,
    Eye,
    EyeOff,
    HelpCircle,
    Loader2,
    Lock,
    Mail,
    MapPin,
    Phone,
    Truck,
    User,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { logisticsApi } from "@/lib/logisticsApi";
import RouteGuard from "@/components/RouteGuard";

const FIELD_LABEL = "mb-1.5 block text-xs font-semibold text-neutral-300";
const FIELD_INPUT = "h-11 w-full rounded-xl border border-neutral-800 bg-transparent pl-11 pr-3 text-sm text-white placeholder:text-neutral-600 outline-none focus:border-[#ff6b1a]";
const FIELD_ICON = "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500";

function DriverSignupContent() {
    const { driverSignup } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const initialType = searchParams.get("type") === "fleet" ? "fleet" : "individual";

    const [driverType, setDriverType] = useState(initialType);
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const [organizations, setOrganizations] = useState([]);
    const [orgsLoading, setOrgsLoading] = useState(false);
    const [units, setUnits] = useState([]);
    const [unitsLoading, setUnitsLoading] = useState(false);

    const [form, setForm] = useState({
        fullName: "",
        email: "",
        phoneNumber: "",
        password: "",
        address: "",
        bio: "",
        organizationId: "",
        unitId: "",
    });

    useEffect(() => {
        if (driverType !== "fleet") return;
        let cancelled = false;
        const loadOrgs = async () => {
            setOrgsLoading(true);
            try {
                const list = await logisticsApi.getPublicOrganizations();
                if (!cancelled) setOrganizations(Array.isArray(list) ? list : []);
            } catch (error) {
                if (!cancelled) toast.error(error.message || "Failed to load organizations");
            } finally {
                if (!cancelled) setOrgsLoading(false);
            }
        };
        loadOrgs();
        return () => {
            cancelled = true;
        };
    }, [driverType]);

    useEffect(() => {
        if (driverType !== "fleet" || !form.organizationId) {
            setUnits([]);
            return undefined;
        }
        let cancelled = false;
        const loadUnits = async () => {
            setUnitsLoading(true);
            try {
                const list = await logisticsApi.getPublicOrganizationUnits(form.organizationId);
                if (!cancelled) setUnits(Array.isArray(list) ? list : []);
            } catch (error) {
                if (!cancelled) toast.error(error.message || "Failed to load units");
            } finally {
                if (!cancelled) setUnitsLoading(false);
            }
        };
        loadUnits();
        return () => {
            cancelled = true;
        };
    }, [driverType, form.organizationId]);

    const handleChange = (event) => setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));

    const handleOrgChange = (event) =>
        setForm((prev) => ({ ...prev, organizationId: event.target.value, unitId: "" }));

    const switchType = (type) => {
        setDriverType(type);
        if (type === "individual") {
            setForm((prev) => ({ ...prev, organizationId: "", unitId: "" }));
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (driverType === "fleet" && !form.unitId) {
            toast.error("Select your organization and unit to continue.");
            return;
        }

        setLoading(true);
        try {
            const result = await driverSignup({
                fullName: form.fullName,
                email: form.email,
                phoneNumber: form.phoneNumber,
                password: form.password,
                address: form.address,
                bio: form.bio || "No bio provided",
                profileImage: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(form.fullName || form.email)}`,
                unitId: driverType === "fleet" ? form.unitId : null,
            });
            const userId = result?.driverId || result?.userId;
            if (userId) {
                toast.success("Driver account created. Check your email for the 6-digit code.");
                router.push(`/verify-email?userId=${encodeURIComponent(userId)}&email=${encodeURIComponent(form.email)}`);
                return;
            }
            toast.success("Driver account created. Please sign in.");
            router.push("/login");
        } catch (error) {
            toast.error(error.message || "Sign-up failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <RouteGuard redirectAuthenticatedToDashboard>
            <main className="flex min-h-screen flex-col bg-black text-white">
                <header className="flex items-center justify-between border-b border-neutral-900 px-5 py-4">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="flex h-10 w-10 items-center justify-center rounded-full text-neutral-300 hover:bg-neutral-900"
                        aria-label="Back"
                    >
                        <ArrowLeft size={18} />
                    </button>
                    <span className="flex items-center gap-2 text-[#ff6b1a]">
                        <Truck size={18} strokeWidth={2.4} />
                        <span className="text-base font-black tracking-tight">LoadLink</span>
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full text-neutral-500">
                        <HelpCircle size={18} />
                    </span>
                </header>

                <div className="px-5 pt-5">
                    <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#ff6b1a]">Step 2 of 3</span>
                        <span className="font-medium text-neutral-400">Driver Details</span>
                    </div>
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-neutral-900">
                        <div className="h-full w-2/3 rounded-full bg-[#ff6b1a]" />
                    </div>
                </div>

                <section className="flex-1 px-5 py-6">
                    <div className="mx-auto max-w-md rounded-2xl border border-neutral-900 bg-[#0c0c0c] p-5">
                        <h1 className="text-2xl font-black tracking-tight">Driver Registration</h1>
                        <p className="mt-2 text-sm text-neutral-400">
                            Complete your profile to start receiving load offers.
                        </p>

                        <div className="mt-5">
                            <p className={FIELD_LABEL}>Driver Type</p>
                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    { id: "individual", label: "Individual", Icon: User },
                                    { id: "fleet", label: "Fleet Driver", Icon: Truck },
                                ].map(({ id, label, Icon }) => {
                                    const active = driverType === id;
                                    return (
                                        <button
                                            key={id}
                                            type="button"
                                            onClick={() => switchType(id)}
                                            className={`flex h-20 flex-col items-center justify-center gap-1 rounded-xl border text-sm font-semibold transition ${
                                                active
                                                    ? "border-[#ff6b1a] bg-[#1a0d05] text-[#ff6b1a]"
                                                    : "border-neutral-800 bg-transparent text-neutral-300 hover:border-neutral-700"
                                            }`}
                                        >
                                            <Icon size={18} />
                                            <span>{label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {driverType === "fleet" && (
                            <div className="mt-5 rounded-xl border border-neutral-800 bg-[#0a0a0a] p-4">
                                <p className="mb-1 flex items-center gap-2 text-sm font-bold text-white">
                                    <Building2 size={16} className="text-[#ff6b1a]" />
                                    Join Organization
                                </p>
                                <p className="mb-4 text-xs text-neutral-400">
                                    Pick the organization, then select the unit you belong to.
                                </p>

                                <div className="space-y-3">
                                    <div>
                                        <label className={FIELD_LABEL}>Organization</label>
                                        <select
                                            name="organizationId"
                                            value={form.organizationId}
                                            onChange={handleOrgChange}
                                            disabled={orgsLoading}
                                            className="h-11 w-full rounded-xl border border-neutral-800 bg-transparent px-3 text-sm text-white outline-none focus:border-[#ff6b1a] disabled:opacity-70"
                                        >
                                            <option value="" className="bg-black">
                                                {orgsLoading ? "Loading organizations..." : "Select organization"}
                                            </option>
                                            {organizations.map((org) => (
                                                <option key={org.id} value={org.id} className="bg-black">
                                                    {org.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className={FIELD_LABEL}>Unit</label>
                                        <select
                                            name="unitId"
                                            value={form.unitId}
                                            onChange={handleChange}
                                            disabled={!form.organizationId || unitsLoading}
                                            className="h-11 w-full rounded-xl border border-neutral-800 bg-transparent px-3 text-sm text-white outline-none focus:border-[#ff6b1a] disabled:opacity-70"
                                        >
                                            <option value="" className="bg-black">
                                                {!form.organizationId
                                                    ? "Select an organization first"
                                                    : unitsLoading
                                                        ? "Loading units..."
                                                        : units.length === 0
                                                            ? "No active units available"
                                                            : "Select unit"}
                                            </option>
                                            {units.map((unit) => (
                                                <option key={unit.id} value={unit.id} className="bg-black">
                                                    {unit.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                            <div>
                                <label className={FIELD_LABEL}>Full Name</label>
                                <div className="relative">
                                    <User size={16} className={FIELD_ICON} />
                                    <input
                                        name="fullName"
                                        required
                                        value={form.fullName}
                                        onChange={handleChange}
                                        placeholder="Your full name"
                                        className={FIELD_INPUT}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className={FIELD_LABEL}>Email Address</label>
                                <div className="relative">
                                    <Mail size={16} className={FIELD_ICON} />
                                    <input
                                        name="email"
                                        type="email"
                                        required
                                        autoComplete="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="driver@example.com"
                                        className={FIELD_INPUT}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className={FIELD_LABEL}>Phone Number</label>
                                <div className="relative">
                                    <Phone size={16} className={FIELD_ICON} />
                                    <input
                                        name="phoneNumber"
                                        required
                                        autoComplete="tel"
                                        value={form.phoneNumber}
                                        onChange={handleChange}
                                        placeholder="+234 800 000 0000"
                                        className={FIELD_INPUT}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className={FIELD_LABEL}>Address</label>
                                <div className="relative">
                                    <MapPin size={16} className={FIELD_ICON} />
                                    <input
                                        name="address"
                                        required
                                        value={form.address}
                                        onChange={handleChange}
                                        placeholder="Where you operate from"
                                        className={FIELD_INPUT}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className={FIELD_LABEL}>Bio</label>
                                <div className="relative">
                                    <AlignLeft size={16} className="pointer-events-none absolute left-4 top-4 text-neutral-500" />
                                    <textarea
                                        name="bio"
                                        rows={3}
                                        value={form.bio}
                                        onChange={handleChange}
                                        placeholder="Experience, routes you cover, vehicle type..."
                                        className="w-full rounded-xl border border-neutral-800 bg-transparent py-3 pl-11 pr-3 text-sm text-white placeholder:text-neutral-600 outline-none focus:border-[#ff6b1a] resize-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className={FIELD_LABEL}>Password</label>
                                <div className="relative">
                                    <Lock size={16} className={FIELD_ICON} />
                                    <input
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        required
                                        autoComplete="new-password"
                                        value={form.password}
                                        onChange={handleChange}
                                        placeholder="At least 4 characters"
                                        className={`${FIELD_INPUT} pr-11`}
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
                                {loading ? <Loader2 size={18} className="animate-spin" /> : <>Register as Driver <ArrowRight size={16} /></>}
                            </button>
                        </form>
                    </div>

                    <p className="mx-auto mt-5 max-w-md text-center text-xs text-neutral-500">
                        Already have an account?{" "}
                        <Link href="/login" className="font-bold text-[#ff6b1a] hover:underline">
                            Sign in
                        </Link>
                    </p>
                </section>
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
