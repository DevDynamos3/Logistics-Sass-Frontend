"use client";

import { useEffect, useMemo, useState } from "react";
import {
    AlertCircle,
    Camera,
    CheckCircle2,
    ChevronRight,
    Loader2,
    MapPin,
    ShieldCheck,
    Signature,
    UserRound,
} from "lucide-react";
import Link from "next/link";
import { logisticsApi } from "@/lib/logisticsApi";
import { useAuth } from "@/context/AuthContext";
import { toast } from "react-hot-toast";

const formatDateTime = (value) => {
    if (!value) return "Live session";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Live session";
    return new Intl.DateTimeFormat("en-NG", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(date);
};

export default function DriverDeliveryConfirmationPage() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [driver, setDriver] = useState(null);
    const [drivers, setDrivers] = useState([]);
    const [otp, setOtp] = useState("");

    useEffect(() => {
        const loadData = async () => {
            if (!user?.id) {
                setLoading(false);
                return;
            }

            try {
                const [driverData, allDrivers] = await Promise.all([
                    logisticsApi.getDriverById(user.id),
                    logisticsApi.getDrivers(),
                ]);
                setDriver(driverData);
                setDrivers(allDrivers);
            } catch (error) {
                toast.error(error.message || "Failed to load delivery task");
                setDriver(null);
                setDrivers([]);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [user?.id]);

    const task = useMemo(() => {
        if (!driver) return null;

        const activeDrivers = drivers.filter((item) => item.status === "Active").length;
        const etaMinutes = Math.max(2, 12 - Math.min(8, Math.floor(activeDrivers / 2)));
        const aheadMins = Math.max(1, Math.min(5, Math.floor(activeDrivers / 5) + 1));
        const orderIdSuffix = String(driver.userId || "88291").replace(/[^0-9]/g, "").slice(-5) || "88291";

        return {
            orderId: `ORD-${orderIdSuffix}`,
            etaMinutes,
            aheadMins,
            deliveredAt: formatDateTime(driver.lastAvailableTime),
            recipientName: driver.name || "Fleetra Client",
            recipientAddress: driver.unitAddress || "Marina Business District, Lagos",
            serviceLabel: driver.unitStatus === "Active" ? "PREMIUM SERVICE" : "STANDARD SERVICE",
        };
    }, [driver, drivers]);

    const onVerifyOtp = () => {
        if (!otp || otp.length < 4) {
            toast.error("Enter a valid OTP code from the customer.");
            return;
        }
        toast.success("OTP captured. Backend delivery verification endpoint is pending.");
    };

    if (loading) {
        return (
            <div className="flex min-h-[320px] flex-col items-center justify-center gap-4">
                <Loader2 className="animate-spin text-primary-600" size={32} />
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Loading delivery task</p>
            </div>
        );
    }

    if (!driver || !task) {
        return (
            <div className="rounded-[32px] border border-neutral-100 bg-white p-8 text-center dark:border-neutral-800 dark:bg-neutral-900">
                <h1 className="text-2xl font-black dark:text-white">Task unavailable</h1>
                <p className="mt-3 text-sm text-neutral-500">Unable to load delivery confirmation details from backend profile data.</p>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-3xl space-y-7 pb-6">
            <header className="rounded-[26px] border border-neutral-100 bg-white px-5 py-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-lg font-black tracking-tight text-primary-700 dark:text-primary-300">Delivery Confirmation</h1>
                        <p className="text-xs text-neutral-500">Live Session</p>
                    </div>
                    <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1 text-[10px] font-black uppercase tracking-[0.1em] text-green-700 dark:bg-green-900/30 dark:text-green-300">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-green-600" />
                        Active
                    </span>
                </div>
            </header>

            <section className="space-y-4">
                <div className="flex items-end justify-between">
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.12em] text-neutral-500">Active Delivery</p>
                        <h2 className="text-3xl font-black tracking-tighter">{task.orderId}</h2>
                    </div>
                    <span className="rounded-full bg-green-100 px-3 py-1 text-[10px] font-black uppercase tracking-[0.08em] text-green-700 dark:bg-green-900/30 dark:text-green-300">
                        {task.serviceLabel}
                    </span>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <article className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm md:col-span-2 dark:border-neutral-800 dark:bg-neutral-900">
                        <div className="flex items-start gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                                <UserRound size={20} />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold">{task.recipientName}</h3>
                                <p className="text-sm text-neutral-500">{task.recipientAddress}</p>
                                <div className="mt-3 flex flex-wrap gap-2">
                                    <span className="rounded-full bg-neutral-100 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                                        Contactless Pref
                                    </span>
                                    <span className="rounded-full bg-neutral-100 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                                        Fragile
                                    </span>
                                </div>
                            </div>
                        </div>
                    </article>

                    <article className="rounded-2xl border border-primary-100 bg-primary-50 p-5 dark:border-primary-900/30 dark:bg-primary-900/20">
                        <p className="text-[10px] font-black uppercase tracking-[0.1em] text-primary-700 dark:text-primary-300">Est. Time</p>
                        <p className="mt-1 text-3xl font-black tracking-tight text-primary-700 dark:text-primary-300">{task.etaMinutes}m</p>
                        <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-300">Ahead of schedule by {task.aheadMins} mins</p>
                    </article>
                </div>
            </section>

            <section className="space-y-4">
                <h3 className="text-xl font-black tracking-tight">Select Verification Method</h3>

                <article className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                    <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300">
                            <ShieldCheck size={18} />
                        </div>
                        <div>
                            <h4 className="font-bold">OTP Verification</h4>
                            <p className="text-xs text-neutral-500">Ask customer for the 6-digit code</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <input
                            value={otp}
                            onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                            placeholder="000000"
                            className="h-12 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-4 text-center text-xl font-black tracking-[0.35em] outline-none focus:border-primary-400 dark:border-neutral-700 dark:bg-neutral-800"
                        />
                        <button
                            onClick={onVerifyOtp}
                            className="rounded-xl bg-primary-600 px-5 text-sm font-black text-white transition active:scale-95"
                        >
                            Verify
                        </button>
                    </div>
                </article>

                <article className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                    <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300">
                                <Signature size={18} />
                            </div>
                            <div>
                                <h4 className="font-bold">Digital Signature</h4>
                                <p className="text-xs text-neutral-500">Customer signature on screen</p>
                            </div>
                        </div>
                        <button
                            onClick={() => toast("Signature canvas clear action will be enabled with signature API.", { icon: "i" })}
                            className="text-[10px] font-black uppercase tracking-[0.1em] text-neutral-500"
                        >
                            Clear
                        </button>
                    </div>
                    <div className="flex h-36 items-center justify-center rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800/70">
                        <p className="text-sm italic text-neutral-500">Sign here...</p>
                    </div>
                </article>

                <article className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                    <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300">
                            <Camera size={18} />
                        </div>
                        <div>
                            <h4 className="font-bold">Photo Proof</h4>
                            <p className="text-xs text-neutral-500">Capture package at delivery location</p>
                        </div>
                    </div>
                    <button
                        onClick={() => toast("Camera upload endpoint is not currently exposed by backend.", { icon: "i" })}
                        className="group relative flex h-44 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 transition hover:border-primary-300 dark:border-neutral-700 dark:bg-neutral-800/70"
                    >
                        <Camera size={30} className="text-neutral-500 transition group-hover:text-primary-700" />
                        <p className="text-xs font-black uppercase tracking-[0.1em] text-neutral-500">Tap to capture</p>
                    </button>
                </article>
            </section>

            <footer className="sticky bottom-0 rounded-2xl border border-neutral-100 bg-white/95 p-4 shadow-lg backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/95">
                <Link
                    href="/driver/tasks/completed"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-700 to-primary-500 py-4 text-lg font-black text-white transition active:scale-[0.98]"
                >
                    Complete Delivery
                    <CheckCircle2 size={20} />
                </Link>
                <div className="mt-3 grid grid-cols-4 gap-2 text-center text-[10px] font-black uppercase tracking-[0.08em] text-neutral-500">
                    <span>Home</span>
                    <span className="rounded-md bg-green-50 py-1 text-green-700 dark:bg-green-900/30 dark:text-green-300">Tasks</span>
                    <span>Messages</span>
                    <span>Profile</span>
                </div>
            </footer>
        </div>
    );
}
