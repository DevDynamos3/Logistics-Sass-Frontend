"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    ChevronRight,
    CircleCheck,
    FileText,
    HelpCircle,
    Loader2,
    Mail,
    MapPin,
    Phone,
    Shield,
    Truck,
    User,
    UserRound,
    Wallet,
} from "lucide-react";
import { logisticsApi } from "@/lib/logisticsApi";
import { useAuth } from "@/context/AuthContext";
import { toast } from "react-hot-toast";

export default function DriverProfile() {
    const { user, logout } = useAuth();
    const [loading, setLoading] = useState(true);
    const [driver, setDriver] = useState(null);
    const [networkDrivers, setNetworkDrivers] = useState([]);

    useEffect(() => {
        const loadDriver = async () => {
            if (!user?.id) {
                setLoading(false);
                return;
            }

            try {
                const [data, allDrivers] = await Promise.all([
                    logisticsApi.getDriverById(user.id),
                    logisticsApi.getDrivers(),
                ]);
                setDriver(data);
                setNetworkDrivers(allDrivers);
            } catch (error) {
                toast.error(error.message || "Failed to load driver profile");
                setDriver(null);
                setNetworkDrivers([]);
            } finally {
                setLoading(false);
            }
        };

        loadDriver();
    }, [user?.id]);

    const networkSummary = useMemo(() => {
        const activeDrivers = networkDrivers.filter((item) => item.status === "Active").length;
        const totalDrivers = networkDrivers.length;
        const activeRatio = totalDrivers > 0 ? Math.round((activeDrivers / totalDrivers) * 100) : 0;

        return {
            totalDrivers,
            activeDrivers,
            activeRatio,
        };
    }, [networkDrivers]);

    if (loading) {
        return (
            <div className="flex min-h-[280px] flex-col items-center justify-center gap-4">
                <Loader2 className="animate-spin text-primary-600" size={32} />
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Loading profile</p>
            </div>
        );
    }

    if (!driver) {
        return (
            <div className="rounded-[32px] border border-neutral-100 bg-white p-8 text-center dark:border-neutral-800 dark:bg-neutral-900">
                <h1 className="text-2xl font-black dark:text-white">Profile unavailable</h1>
                <p className="mt-3 text-sm text-neutral-500">The backend did not return a driver profile for this session.</p>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-3xl space-y-7">
            <section className="rounded-[32px] border border-neutral-100 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                <div className="flex flex-col items-center text-center">
                    <div className="relative mb-4">
                        <div className="h-32 w-32 rounded-full bg-gradient-to-tr from-primary-700 to-primary-500 p-1">
                            <div className="relative h-full w-full overflow-hidden rounded-full border-4 border-white dark:border-neutral-900">
                                {driver.profileImage ? (
                                    <Image src={driver.profileImage} alt={driver.name} fill sizes="128px" className="object-cover" />
                                ) : (
                                    <div className="flex h-full w-full items-center justify-center bg-primary-50 text-primary-700 dark:bg-primary-900/30">
                                        <UserRound size={38} />
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="absolute bottom-1 right-1 rounded-full border-2 border-white bg-primary-600 p-1.5 text-white dark:border-neutral-900">
                            <CircleCheck size={14} />
                        </div>
                    </div>

                    <h1 className="text-3xl font-extrabold tracking-tight dark:text-white">{driver.name}</h1>
                    <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1 text-xs font-bold uppercase tracking-[0.1em] text-green-800 dark:bg-green-900/30 dark:text-green-300">
                        {driver.status || "Unknown"} Driver
                    </div>
                    <p className="mt-3 max-w-xl text-sm text-neutral-500 dark:text-neutral-400">
                        Fleetra Nigeria profile synced from live backend identity and unit assignment data.
                    </p>
                    <Link
                        href="/driver/profile/edit"
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2 text-xs font-black uppercase tracking-[0.12em] text-white transition hover:bg-primary-500"
                    >
                        Edit Profile
                    </Link>
                </div>
            </section>

            <section className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-neutral-100 p-4 text-center dark:bg-neutral-800/70">
                    <p className="text-2xl font-black text-primary-700 dark:text-primary-300">{networkSummary.totalDrivers || 0}</p>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-500">Drivers</p>
                </div>
                <div className="rounded-2xl bg-primary-100 p-4 text-center dark:bg-primary-900/40">
                    <p className="text-2xl font-black text-primary-800 dark:text-primary-200">{networkSummary.activeRatio}%</p>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-600 dark:text-neutral-300">Active Rate</p>
                </div>
                <div className="rounded-2xl bg-neutral-100 p-4 text-center dark:bg-neutral-800/70">
                    <p className="text-2xl font-black text-primary-700 dark:text-primary-300">{driver.hasSmartphone ? "Yes" : "No"}</p>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-500">Smartphone</p>
                </div>
            </section>

            <section>
                <h3 className="mb-3 ml-1 text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-400">Active Vehicle</h3>
                <div className="relative overflow-hidden rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                    <div className="mb-5 flex items-start justify-between">
                        <div>
                            <h4 className="text-lg font-bold dark:text-white">Assigned Unit Vehicle</h4>
                            <div className="mt-1 flex items-center gap-2">
                                <span className="rounded bg-neutral-100 px-2 py-0.5 text-xs font-semibold text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                                    {driver.unitName || "Unassigned unit"}
                                </span>
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.08em] text-primary-700 dark:text-primary-300">
                                    <CircleCheck size={12} />
                                    Synced
                                </span>
                            </div>
                        </div>
                        <Truck className="text-neutral-300 dark:text-neutral-600" size={24} />
                    </div>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">
                        Vehicle-specific make/model and document files are not exposed yet by the current backend endpoints.
                    </p>
                    <div className="pointer-events-none absolute -bottom-10 -right-10 h-24 w-24 rounded-full bg-primary-500/10 blur-2xl" />
                </div>
            </section>

            <section className="space-y-2">
                <h3 className="mb-3 ml-1 text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-400">Account Management</h3>

                {[
                    { label: "Personal Information", value: driver.email || "Not available", icon: User },
                    {
                        label: "Vehicle Documents",
                        value: "Open verification checklist",
                        icon: FileText,
                        pulse: true,
                        href: "/driver/profile/verification-documents",
                    },
                    { label: "Bank Details", value: "Pending payout endpoint", icon: Wallet },
                    { label: "Privacy & Security", value: `Status: ${driver.status || "Unknown"}`, icon: Shield },
                    { label: "Help & Support", value: "Fleetra support for Nigerian drivers", icon: HelpCircle },
                ].map((item) => (
                    item.href ? (
                        <Link key={item.label} href={item.href} className="block w-full rounded-xl bg-neutral-100 p-4 text-left transition active:scale-[0.98] dark:bg-neutral-800/70">
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-neutral-600 dark:bg-neutral-900 dark:text-neutral-300">
                                        <item.icon size={18} />
                                    </div>
                                    <div>
                                        <p className="font-medium dark:text-white">{item.label}</p>
                                        <p className="text-xs text-neutral-500 dark:text-neutral-400">{item.value}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {item.pulse ? <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" /> : null}
                                    <ChevronRight className="text-neutral-400" size={18} />
                                </div>
                            </div>
                        </Link>
                    ) : (
                        <button
                            key={item.label}
                            className="w-full rounded-xl bg-neutral-100 p-4 text-left transition active:scale-[0.98] dark:bg-neutral-800/70"
                            onClick={() => toast("This section will be connected when the backend endpoint is available.", { icon: "i" })}
                        >
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-neutral-600 dark:bg-neutral-900 dark:text-neutral-300">
                                        <item.icon size={18} />
                                    </div>
                                    <div>
                                        <p className="font-medium dark:text-white">{item.label}</p>
                                        <p className="text-xs text-neutral-500 dark:text-neutral-400">{item.value}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {item.pulse ? <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" /> : null}
                                    <ChevronRight className="text-neutral-400" size={18} />
                                </div>
                            </div>
                        </button>
                    )
                ))}
            </section>

            <section className="grid gap-4 rounded-[32px] border border-neutral-100 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 md:grid-cols-2">
                {[
                    { label: "Email", value: driver.email, icon: Mail },
                    { label: "Phone", value: driver.phoneNumber, icon: Phone },
                    { label: "Address", value: driver.address, icon: MapPin },
                    { label: "Assigned Unit", value: driver.unitName || "Unassigned", icon: Truck },
                ].map((item) => (
                    <div key={item.label} className="rounded-2xl bg-neutral-100 p-4 dark:bg-neutral-800/60">
                        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-primary-700 dark:bg-neutral-900 dark:text-primary-300">
                            <item.icon size={16} />
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-[0.12em] text-neutral-500">{item.label}</p>
                        <p className="mt-1 text-sm font-semibold text-neutral-700 dark:text-neutral-200">{item.value || "Not available"}</p>
                    </div>
                ))}
            </section>

            <section className="pb-4">
                <button
                    onClick={logout}
                    className="w-full rounded-xl py-4 text-sm font-bold uppercase tracking-[0.2em] text-red-600 transition active:opacity-60"
                >
                    Sign Out
                </button>
            </section>
        </div>
    );
}
