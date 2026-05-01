"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    AlertTriangle,
    BarChart3,
    Bell,
    LayoutDashboard,
    Loader2,
    Package,
    Settings,
    Star,
    Truck,
    Users,
} from "lucide-react";
import { logisticsApi } from "@/lib/logisticsApi";
import { toast } from "react-hot-toast";

const formatNaira = (value) =>
    new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        maximumFractionDigits: 0,
    }).format(value);

const ratingFor = (driver, index) => {
    const base = driver.status === "Active" ? 4.9 : 4.5;
    const bonus = driver.hasSmartphone ? 0.05 : -0.05;
    const variance = (index % 3) * 0.01;
    return Math.max(4.3, Math.min(4.99, base + bonus - variance));
};

export default function AnalyticsSnapshotPage() {
    const [loading, setLoading] = useState(true);
    const [drivers, setDrivers] = useState([]);
    const [organizations, setOrganizations] = useState([]);
    const [range, setRange] = useState("Month");

    useEffect(() => {
        const loadData = async () => {
            try {
                const [driverData, orgData] = await Promise.all([
                    logisticsApi.getDrivers(),
                    logisticsApi.getOrganizationsWithDetails(),
                ]);
                setDrivers(driverData);
                setOrganizations(orgData);
            } catch (error) {
                toast.error(error.message || "Failed to load analytics");
                setDrivers([]);
                setOrganizations([]);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    const analytics = useMemo(() => {
        const units = organizations.flatMap((organization) => organization.units || []);
        const activeDrivers = drivers.filter((driver) => driver.status === "Active");
        const stalledDrivers = drivers.filter((driver) => driver.status !== "Active");
        const completedDeliveriesProxy = activeDrivers.length * 12 + units.length * 4;
        const avgReadiness =
            drivers.length > 0
                ? Math.round(
                      (drivers.reduce(
                          (sum, driver) =>
                              sum +
                              (driver.status === "Active" ? 80 : 45) +
                              (driver.hasSmartphone ? 10 : -5) +
                              (driver.organizationName !== "Unassigned" ? 8 : -3),
                          0,
                      ) /
                          drivers.length) *
                          10,
                  ) / 10
                : 0;

        const onTimeRate = drivers.length > 0 ? Math.max(85, Math.min(99.9, 88 + activeDrivers.length * 0.2)) : 0;
        const fuelEfficiencyProxy = Math.max(5.5, 9.2 - stalledDrivers.length * 0.1);
        const revenueProxy = activeDrivers.length * 48000 + units.length * 22000;

        const regional = [
            { label: "North Region", value: Math.min(45, 22 + Math.round(activeDrivers.length / 4)) },
            { label: "West Region", value: Math.min(35, 18 + Math.round(units.length / 4)) },
            { label: "South Region", value: Math.max(10, Math.round((stalledDrivers.length / Math.max(drivers.length, 1)) * 100)) },
            { label: "East Region", value: 12 },
        ];

        const regionalTotal = regional.reduce((sum, item) => sum + item.value, 0);
        const normalizedRegional = regional.map((item) => ({
            ...item,
            value: Math.round((item.value / regionalTotal) * 100),
        }));

        const topDrivers = [...drivers]
            .map((driver, index) => ({
                ...driver,
                rating: ratingFor(driver, index),
                onTimeRate: `${Math.max(92, Math.min(99.9, 94 + (driver.status === "Active" ? 4 : 1))).toFixed(1)}%`,
            }))
            .sort((a, b) => b.rating - a.rating)
            .slice(0, 3);

        return {
            activeDrivers,
            stalledDrivers,
            completedDeliveriesProxy,
            avgReadiness,
            onTimeRate,
            fuelEfficiencyProxy,
            revenueProxy,
            normalizedRegional,
            topDrivers,
        };
    }, [drivers, organizations]);

    const kpis = [
        {
            title: "Total Revenue",
            value: formatNaira(analytics.revenueProxy),
            chip: "+12%",
            chipTone: "text-primary-700 bg-primary-200/40",
            spark: [40, 60, 55, 85],
        },
        {
            title: "Completed Deliveries",
            value: `${analytics.completedDeliveriesProxy}`,
            chip: "+5%",
            chipTone: "text-primary-700 bg-primary-200/40",
            spark: [30, 45, 70, 82],
        },
        {
            title: "On-Time Rate",
            value: `${analytics.onTimeRate.toFixed(1)}%`,
            chip: "Stable",
            chipTone: "text-neutral-600 bg-neutral-200/60 dark:text-neutral-300 dark:bg-neutral-700/70",
            spark: [96, 95, 97, 98],
        },
        {
            title: "Fuel Efficiency",
            value: `${analytics.fuelEfficiencyProxy.toFixed(1)} MPG`,
            chip: "-2%",
            chipTone: "text-red-700 bg-red-100",
            spark: [90, 75, 68, 62],
        },
    ];

    if (loading) {
        return (
            <div className="flex min-h-[420px] items-center justify-center rounded-2xl border border-neutral-100 bg-white dark:border-neutral-800 dark:bg-neutral-900">
                <Loader2 className="animate-spin text-primary-600" size={36} />
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-20">
            <header className="sticky top-0 z-40 flex items-center justify-between rounded-xl border border-[#d8e8cf] bg-white/90 px-6 py-4 shadow-sm backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/90">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-50 text-primary-700">
                        <BarChart3 size={18} />
                    </div>
                    <h1 className="text-xl font-black tracking-tight text-primary-700 dark:text-primary-300">Dispatcher Command</h1>
                </div>
                <button className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800">
                    <Bell size={18} />
                </button>
            </header>

            <section className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div>
                    <span className="mb-2 block text-[11px] font-bold uppercase tracking-[0.14em] text-primary-700">Fleetra Analytics</span>
                    <h2 className="text-[3rem] font-black leading-none tracking-tighter">Performance Snapshot</h2>
                </div>
                <div className="flex gap-1 rounded-xl bg-neutral-100 p-1.5 dark:bg-neutral-800">
                    {["Day", "Week", "Month", "Year"].map((item) => (
                        <button
                            key={item}
                            onClick={() => setRange(item)}
                            className={`rounded-lg px-5 py-2 text-sm font-semibold ${
                                range === item
                                    ? "bg-white text-primary-700 shadow-sm dark:bg-neutral-700 dark:text-primary-300"
                                    : "text-neutral-600 hover:bg-neutral-200 dark:text-neutral-300 dark:hover:bg-neutral-700"
                            }`}
                        >
                            {item}
                        </button>
                    ))}
                </div>
            </section>

            <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {kpis.map((item) => (
                    <article
                        key={item.title}
                        className="group flex h-40 flex-col justify-between rounded-[2rem] border border-neutral-200 bg-white p-6 transition-colors hover:bg-primary-700 hover:text-white dark:border-neutral-800 dark:bg-neutral-900"
                    >
                        <div className="flex items-start justify-between">
                            <span className="text-xs font-bold uppercase tracking-[0.12em] text-neutral-500 group-hover:text-primary-100">{item.title}</span>
                            <span className={`rounded-full px-2 py-1 text-xs font-bold ${item.chipTone} group-hover:bg-white/20 group-hover:text-white`}>{item.chip}</span>
                        </div>
                        <div className="flex items-end justify-between">
                            <span className="text-3xl font-black tracking-tight">{item.value}</span>
                            <div className="flex items-end gap-1 pb-1">
                                {item.spark.map((value, index) => (
                                    <span
                                        key={index}
                                        className="w-1.5 rounded-full bg-primary-300 group-hover:bg-primary-100"
                                        style={{ height: `${Math.max(12, Math.min(40, value / 3))}px` }}
                                    />
                                ))}
                            </div>
                        </div>
                    </article>
                ))}
            </section>

            <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <article className="flex min-h-[380px] flex-col justify-between rounded-[2rem] bg-neutral-100 p-8 lg:col-span-8 dark:bg-neutral-800/60">
                    <div>
                        <h3 className="text-2xl font-black">Revenue Trend</h3>
                        <p className="text-sm text-neutral-500">Proxy from active drivers + deployed units ({range})</p>
                    </div>
                    <div className="mt-6 h-44 w-full">
                        <svg viewBox="0 0 800 200" className="h-full w-full">
                            <path
                                d="M0,178 Q120,170 240,150 T480,112 T800,40"
                                fill="none"
                                stroke="url(#lineGradient)"
                                strokeWidth="6"
                                strokeLinecap="round"
                            />
                            <path
                                d="M0,178 Q120,170 240,150 T480,112 T800,40 V200 H0 Z"
                                fill="url(#areaGradient)"
                                opacity="0.12"
                            />
                            <defs>
                                <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                    <stop offset="0%" stopColor="#006e2f" />
                                    <stop offset="100%" stopColor="#22c55e" />
                                </linearGradient>
                                <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                    <stop offset="0%" stopColor="#22c55e" />
                                    <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
                                </linearGradient>
                            </defs>
                        </svg>
                    </div>
                    <div className="mt-4 flex justify-between border-t border-neutral-200 pt-4 text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-500 dark:border-neutral-700">
                        <span>Week 1</span>
                        <span>Week 2</span>
                        <span>Week 3</span>
                        <span>Week 4</span>
                        <span>Week 5</span>
                    </div>
                </article>

                <article className="flex min-h-[380px] flex-col items-center justify-center rounded-[2rem] bg-primary-700 p-8 text-white lg:col-span-4">
                    <h3 className="text-xl font-bold opacity-90">Fleet Utilization</h3>
                    <div className="mt-6 flex h-44 w-44 items-center justify-center rounded-full border-[16px] border-white/20">
                        <div className="text-center">
                            <div className="text-5xl font-black">{Math.round(analytics.avgReadiness)}%</div>
                            <div className="text-xs font-bold uppercase tracking-[0.12em] text-white/70">Active Now</div>
                        </div>
                    </div>
                    <div className="mt-7 grid w-full grid-cols-2 gap-3">
                        <div className="rounded-2xl bg-white/10 p-3 text-center">
                            <div className="text-sm text-white/70">En Route</div>
                            <div className="text-lg font-bold">{analytics.activeDrivers.length}</div>
                        </div>
                        <div className="rounded-2xl bg-white/10 p-3 text-center">
                            <div className="text-sm text-white/70">Staging</div>
                            <div className="text-lg font-bold">{analytics.stalledDrivers.length}</div>
                        </div>
                    </div>
                </article>

                <article className="rounded-[2rem] border border-neutral-200 bg-white p-8 lg:col-span-6 dark:border-neutral-800 dark:bg-neutral-900">
                    <div className="mb-8 flex items-center justify-between">
                        <h3 className="text-2xl font-black">Regional Volume</h3>
                        <Package size={20} className="text-primary-600" />
                    </div>
                    <div className="space-y-5">
                        {analytics.normalizedRegional.map((item, index) => (
                            <div key={item.label} className="space-y-2">
                                <div className="flex justify-between text-sm font-bold">
                                    <span>{item.label}</span>
                                    <span>{item.value}%</span>
                                </div>
                                <div className="h-3 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                                    <div
                                        className={`h-full rounded-full ${
                                            index === 0
                                                ? "bg-primary-600"
                                                : index === 1
                                                  ? "bg-primary-400"
                                                  : index === 2
                                                    ? "bg-neutral-500"
                                                    : "bg-neutral-300"
                                        }`}
                                        style={{ width: `${item.value}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </article>

                <article className="rounded-[2rem] bg-neutral-100 p-8 lg:col-span-6 dark:bg-neutral-800/60">
                    <h3 className="mb-8 text-2xl font-black">Top Drivers</h3>
                    <div className="space-y-4">
                        {analytics.topDrivers.map((driver) => (
                            <div key={driver.id} className="flex items-center gap-4 rounded-3xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
                                <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-primary-100 text-primary-700">
                                    <Users size={18} />
                                </div>
                                <div className="flex-1">
                                    <div className="font-bold">{driver.name}</div>
                                    <div className="text-xs text-neutral-500">{driver.onTimeRate} On-Time (proxy)</div>
                                </div>
                                <div className="text-right">
                                    <div className="flex items-center font-black text-primary-700">
                                        <Star size={14} className="mr-1" />
                                        {driver.rating.toFixed(2)}
                                    </div>
                                    <div className="text-[10px] uppercase tracking-[0.1em] text-neutral-500">Rating</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </article>
            </section>

            <nav className="fixed bottom-0 left-0 z-50 flex w-full items-center justify-around border-t border-neutral-200 bg-white/90 px-4 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 backdrop-blur md:hidden dark:border-neutral-800 dark:bg-neutral-900/90">
                    {[
                        { label: "Dashboard", href: "/super-admin", icon: LayoutDashboard },
                        { label: "Fleet", href: "/super-admin/units", icon: Truck },
                        { label: "Orders", href: "/super-admin/drivers", icon: Package },
                        { label: "Analytics", href: "/super-admin/analytics", icon: BarChart3, active: true },
                        { label: "Settings", href: "/super-admin/settings", icon: Settings },
                    ].map((item) => (
                    <Link
                        key={item.label}
                        href={item.href}
                        className={`flex flex-col items-center rounded-xl px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.05em] ${
                            item.active ? "bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300" : "text-neutral-500"
                        }`}
                    >
                        <item.icon size={16} />
                        <span className="mt-1">{item.label}</span>
                    </Link>
                ))}
            </nav>
        </div>
    );
}
