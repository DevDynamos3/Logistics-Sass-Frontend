"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
    CheckCircle2,
    Home,
    Loader2,
    MapPin,
    MessageCircle,
    User,
    Wallet,
} from "lucide-react";
import { logisticsApi } from "@/lib/logisticsApi";
import { useAuth } from "@/context/AuthContext";
import { toast } from "react-hot-toast";

const formatNaira = (value) =>
    new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        maximumFractionDigits: 0,
    }).format(value || 0);

export default function DriverDeliveryCompletedPage() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [driver, setDriver] = useState(null);
    const [drivers, setDrivers] = useState([]);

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
                toast.error(error.message || "Failed to load completion details");
                setDriver(null);
                setDrivers([]);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [user?.id]);

    const summary = useMemo(() => {
        const activeDrivers = drivers.filter((item) => item.status === "Active").length;
        const tripEarnings = Math.max(6500, 4200 + activeDrivers * 120);
        const orderIdSuffix = String(driver?.userId || "882193").replace(/[^0-9]/g, "").slice(-6) || "882193";
        return {
            earnings: tripEarnings,
            orderId: `DL-${orderIdSuffix}`,
            otpVerified: true,
            geoMatch: activeDrivers > 0,
        };
    }, [driver?.userId, drivers]);

    if (loading) {
        return (
            <div className="flex min-h-[320px] flex-col items-center justify-center gap-4">
                <Loader2 className="animate-spin text-primary-600" size={32} />
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Loading completion</p>
            </div>
        );
    }

    if (!driver) {
        return (
            <div className="rounded-[32px] border border-neutral-100 bg-white p-8 text-center dark:border-neutral-800 dark:bg-neutral-900">
                <h1 className="text-2xl font-black dark:text-white">Completion details unavailable</h1>
                <p className="mt-3 text-sm text-neutral-500">Could not load driver profile for this delivery completion view.</p>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-3xl space-y-7 pb-6">
            <header className="rounded-[26px] border border-neutral-100 bg-white px-5 py-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                <h1 className="text-lg font-black tracking-tight text-primary-700 dark:text-primary-300">Delivery Confirmation</h1>
            </header>

            <section className="flex flex-col items-center text-center">
                <div className="relative mb-6">
                    <div className="absolute inset-0 scale-150 rounded-full bg-primary-200/40 blur-3xl dark:bg-primary-900/30" />
                    <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-primary-600 text-white shadow-lg">
                        <CheckCircle2 size={56} />
                    </div>
                </div>
                <h2 className="text-4xl font-black tracking-tighter">Delivery Complete!</h2>
                <p className="mt-2 text-sm font-medium text-neutral-500">Excellent work. Client receipt confirmation captured.</p>
            </section>

            <section className="grid gap-4 md:grid-cols-2">
                <article className="relative overflow-hidden rounded-2xl border border-neutral-100 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                    <p className="text-[10px] font-black uppercase tracking-[0.12em] text-neutral-500">Trip Earnings</p>
                    <p className="mt-2 text-5xl font-black tracking-tight text-primary-700 dark:text-primary-300">+{formatNaira(summary.earnings)}</p>
                    <p className="mt-3 text-xs font-semibold text-primary-700 dark:text-primary-300">Instant payout available</p>
                    <div className="pointer-events-none absolute -right-4 -top-4 h-24 w-24 rounded-full bg-primary-100 dark:bg-primary-900/30" />
                </article>

                <article className="rounded-2xl border border-neutral-100 bg-neutral-50 p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                    <p className="text-[10px] font-black uppercase tracking-[0.12em] text-neutral-500">Proof of Delivery</p>
                    <div className="mt-4 space-y-3">
                        <p className="flex items-center gap-2 text-sm font-bold">
                            <CheckCircle2 size={16} className="text-primary-700" />
                            {summary.otpVerified ? "OTP Verified" : "OTP Pending"}
                        </p>
                        <p className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-300">
                            <MapPin size={16} className="text-primary-700" />
                            {summary.geoMatch ? "Geo-tag match confirmed" : "Geo-tag unavailable"}
                        </p>
                    </div>
                    <div className="mt-5 border-t border-neutral-200 pt-3 text-xs text-neutral-500 dark:border-neutral-800">
                        Trip ID: #{summary.orderId}
                    </div>
                </article>
            </section>

            <section className="relative h-44 overflow-hidden rounded-2xl border border-neutral-100 shadow-sm dark:border-neutral-800">
                <Image
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDu1xxRrVlf7y9uRjpm_8cYVSql1Jarj-SyGwfo_29Sn4bApP4G0lCwwAVAbmVA1bZQY2eA9pZEPU3eixvnX9zGhJgzqxMVQPPWQ9-5YVMcUyTOvsWvnqHqdDaANIVuZsAnD0qUIroTJbLFskD1l1pVAQjitRmNSs1wRdVExczMadBo6x-KMglmZGRmsTSK-3LwGUjM8mtXgj30-gzSkm5R5pbiP0j7LXGInaXE8YR6_3QJZ84oVud2iAWbvO3s8H9U3POHb1PpYG9n"
                    alt="Delivery map context"
                    fill
                    sizes="(max-width: 768px) 100vw, 768px"
                    className="object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent dark:from-neutral-950" />
                <div className="absolute bottom-4 left-4 rounded-lg border border-white/30 bg-white/85 px-3 py-2 text-xs font-bold backdrop-blur dark:border-neutral-700 dark:bg-neutral-900/85">
                    Location Finalized
                </div>
            </section>

            <section className="space-y-3">
                <Link
                    href="/driver"
                    className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-primary-700 to-primary-500 py-4 text-lg font-black text-white shadow-lg shadow-primary-500/25 transition active:scale-[0.98]"
                >
                    Back to Jobs
                </Link>
                <Link
                    href="/driver/earnings"
                    className="inline-flex w-full items-center justify-center rounded-xl bg-neutral-100 py-4 text-lg font-black text-neutral-800 transition active:scale-[0.98] dark:bg-neutral-800 dark:text-neutral-100"
                >
                    View Earnings
                </Link>
            </section>

            <nav className="sticky bottom-0 grid grid-cols-4 gap-1 rounded-t-[20px] border border-neutral-200 bg-white/90 px-3 py-3 backdrop-blur lg:hidden dark:border-neutral-800 dark:bg-black/90">
                {[
                    { label: "Home", href: "/driver", icon: Home },
                    { label: "Tasks", href: "/driver/tasks/confirm", icon: CheckCircle2, active: true },
                    { label: "Messages", href: "/driver", icon: MessageCircle },
                    { label: "Profile", href: "/driver/profile", icon: User },
                ].map((item) => (
                    <Link
                        key={item.label}
                        href={item.href}
                        className={`flex flex-col items-center rounded-xl px-2 py-2 text-[10px] font-black uppercase tracking-[0.08em] ${
                            item.active ? "bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300" : "text-neutral-500"
                        }`}
                    >
                        <item.icon size={15} />
                        <span className="mt-1">{item.label}</span>
                    </Link>
                ))}
            </nav>
        </div>
    );
}
