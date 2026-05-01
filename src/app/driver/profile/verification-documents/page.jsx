"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    ArrowLeft,
    BadgeCheck,
    FileCheck2,
    FileWarning,
    Lightbulb,
    Loader2,
    ShieldCheck,
    Upload,
    UserRound,
} from "lucide-react";
import { logisticsApi } from "@/lib/logisticsApi";
import { useAuth } from "@/context/AuthContext";
import { toast } from "react-hot-toast";

const statusPill = {
    verified: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
    action: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
    pending: "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300",
};

export default function DriverVerificationDocumentsPage() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [driver, setDriver] = useState(null);

    useEffect(() => {
        const loadDriver = async () => {
            if (!user?.id) {
                setLoading(false);
                return;
            }

            try {
                const data = await logisticsApi.getDriverById(user.id);
                setDriver(data);
            } catch (error) {
                toast.error(error.message || "Failed to load verification data");
                setDriver(null);
            } finally {
                setLoading(false);
            }
        };

        loadDriver();
    }, [user?.id]);

    const checks = useMemo(() => {
        if (!driver) {
            return null;
        }

        const hasIdentity = Boolean(driver.name && driver.email && driver.phoneNumber);
        const hasAssignedUnit = Boolean(driver.unitName);
        const isDriverActive = driver.status === "Active";

        return [
            {
                id: "identity",
                title: "Identity Profile (NIN/BVN-linked account)",
                description: "Derived from your live Fleetra account identity fields.",
                state: hasIdentity ? "verified" : "action",
                badge: hasIdentity ? "Verified" : "Action Required",
                actionLabel: hasIdentity ? "View Details" : "Complete Profile",
                icon: BadgeCheck,
                onAction: () => toast(hasIdentity ? "Identity fields are synced from backend profile." : "Update your name, email, and phone in Edit Profile.", { icon: "i" }),
            },
            {
                id: "license",
                title: "Driver License (FRSC)",
                description: "Upload API is not available yet; license verification endpoint is pending backend release.",
                state: "pending",
                badge: "Not Uploaded",
                actionLabel: "Upload License",
                icon: FileWarning,
                onAction: () => toast("Driver license upload endpoint is not exposed yet.", { icon: "i" }),
            },
            {
                id: "insurance",
                title: "Vehicle Insurance",
                description: hasAssignedUnit
                    ? `Assigned unit: ${driver.unitName}. Insurance document validation is pending document API.`
                    : "No assigned unit yet. Insurance check will open after unit assignment.",
                state: hasAssignedUnit ? "pending" : "action",
                badge: hasAssignedUnit ? "Pending Review" : "Action Required",
                actionLabel: hasAssignedUnit ? "Upload Policy" : "Contact Dispatcher",
                icon: FileCheck2,
                onAction: () =>
                    toast(
                        hasAssignedUnit
                            ? "Insurance upload endpoint is pending backend."
                            : "Get assigned to a unit first, then continue verification.",
                        { icon: "i" },
                    ),
            },
            {
                id: "background",
                title: "Background Check",
                description: isDriverActive
                    ? "Your account is active. Background verification appears complete from status signal."
                    : "Verification review is in progress. Typical processing is 1-3 business days.",
                state: isDriverActive ? "verified" : "pending",
                badge: isDriverActive ? "Verified" : "Pending Review",
                actionLabel: "Review Status",
                icon: ShieldCheck,
                onAction: () => toast(`Current account status: ${driver.status || "Unknown"}.`, { icon: "i" }),
            },
        ];
    }, [driver]);

    if (loading) {
        return (
            <div className="flex min-h-[280px] flex-col items-center justify-center gap-4">
                <Loader2 className="animate-spin text-primary-600" size={32} />
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Loading verification</p>
            </div>
        );
    }

    if (!driver || !checks) {
        return (
            <div className="rounded-[32px] border border-neutral-100 bg-white p-8 text-center dark:border-neutral-800 dark:bg-neutral-900">
                <h1 className="text-2xl font-black dark:text-white">Verification unavailable</h1>
                <p className="mt-3 text-sm text-neutral-500">Could not load your driver profile for verification checks.</p>
                <Link
                    href="/driver/profile"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2 text-sm font-bold text-white"
                >
                    <ArrowLeft size={16} />
                    Back to Profile
                </Link>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-3xl pb-10">
            <header className="sticky top-0 z-20 border-b border-neutral-100/80 bg-white/90 px-4 py-3 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/90 md:px-6">
                <div className="flex items-center gap-3">
                    <Link
                        href="/driver/profile"
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-primary-700 dark:bg-neutral-800 dark:text-primary-300"
                    >
                        <ArrowLeft size={18} />
                    </Link>
                    <h1 className="text-lg font-bold tracking-tight text-primary-700 dark:text-primary-300">Verification Documents</h1>
                </div>
            </header>

            <main className="space-y-7 px-4 pt-6 md:px-6">
                <section className="space-y-4">
                    <div className="relative h-48 overflow-hidden rounded-3xl bg-neutral-100 dark:bg-neutral-900">
                        {driver.profileImage ? (
                            <Image src={driver.profileImage} alt={driver.name || "Driver"} fill sizes="768px" className="object-cover opacity-35" />
                        ) : (
                            <div className="flex h-full items-center justify-center text-neutral-400">
                                <UserRound size={54} />
                            </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-white via-white/70 to-transparent dark:from-neutral-950 dark:via-neutral-950/80" />
                        <div className="absolute bottom-5 left-5">
                            <p className="text-[10px] font-black uppercase tracking-[0.12em] text-primary-700 dark:text-primary-300">Action Required</p>
                            <h2 className="mt-1 text-4xl font-black leading-[0.95] tracking-tighter dark:text-white">Activate Your Account</h2>
                        </div>
                    </div>
                    <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                        To receive delivery jobs in Nigeria corridors, complete your verification stack. Live checks below are based on backend profile data; document upload statuses stay pending until upload endpoints are released.
                    </p>
                </section>

                <section className="grid gap-5">
                    {checks.map((item) => (
                        <article key={item.id} className="rounded-3xl border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                            <div className="mb-5 flex items-start justify-between gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-neutral-100 text-primary-700 dark:bg-neutral-800 dark:text-primary-300">
                                    <item.icon size={22} />
                                </div>
                                <span className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.1em] ${statusPill[item.state]}`}>
                                    {item.badge}
                                </span>
                            </div>
                            <h3 className="text-lg font-bold tracking-tight dark:text-white">{item.title}</h3>
                            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{item.description}</p>
                            <button
                                onClick={item.onAction}
                                className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-black uppercase tracking-[0.08em] transition active:scale-[0.98] ${
                                    item.state === "action"
                                        ? "bg-gradient-to-r from-primary-700 to-primary-500 text-white"
                                        : "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
                                }`}
                            >
                                {item.state === "action" ? <Upload size={16} /> : <FileCheck2 size={16} />}
                                {item.actionLabel}
                            </button>
                        </article>
                    ))}
                </section>

                <section className="flex items-start gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900/60">
                    <Lightbulb className="mt-0.5 text-primary-700 dark:text-primary-300" size={18} />
                    <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
                        <span className="font-bold">Pro tip:</span> Use natural lighting and place documents on a flat surface. Blurry uploads are the top cause of onboarding delays.
                    </p>
                </section>
            </main>
        </div>
    );
}
