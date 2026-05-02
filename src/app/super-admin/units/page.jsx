"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    BarChart3,
    Bell,
    Loader2,
    MapPinned,
    Search,
    Settings,
    Truck,
    UserCircle2,
} from "lucide-react";
import { logisticsApi } from "@/lib/logisticsApi";
import { toast } from "react-hot-toast";

const statusLabel = (unit) => {
    if (unit.status === "Active") {
        return "IN TRANSIT";
    }
    if (!unit.phoneNumber) {
        return "WARNING";
    }
    return "IDLE";
};

export default function UnitsManagement() {
    const [units, setUnits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [activeStatus, setActiveStatus] = useState("ALL");

    useEffect(() => {
        const fetchAllUnits = async () => {
            try {
                const data = await logisticsApi.getUnits();
                setUnits(data);
            } catch (error) {
                toast.error(error.message || "Failed to load units");
                setUnits([]);
            } finally {
                setLoading(false);
            }
        };
        fetchAllUnits();
    }, []);

    const filteredUnits = useMemo(
        () =>
            units.filter((unit) => {
                const label = statusLabel(unit);
                const matchesStatus = activeStatus === "ALL" || label === activeStatus;
                const q = searchQuery.trim().toLowerCase();
                const matchesSearch =
                    !q ||
                    unit.unitName.toLowerCase().includes(q) ||
                    unit.organizationName.toLowerCase().includes(q) ||
                    unit.address.toLowerCase().includes(q);
                return matchesStatus && matchesSearch;
            }),
        [activeStatus, searchQuery, units],
    );

    const readinessFor = (unit) => {
        const base = unit.status === "Active" ? 70 : 35;
        const withPhone = unit.phoneNumber ? 20 : -10;
        const withAddress = unit.address ? 10 : 0;
        return Math.max(10, Math.min(100, base + withPhone + withAddress));
    };

    const stats = useMemo(() => {
        const inTransit = units.filter((unit) => statusLabel(unit) === "IN TRANSIT").length;
        const idle = units.filter((unit) => statusLabel(unit) === "IDLE").length;
        const warning = units.filter((unit) => statusLabel(unit) === "WARNING").length;
        const avgReadiness = units.length
            ? Math.round(units.reduce((sum, unit) => sum + readinessFor(unit), 0) / units.length)
            : 0;

        return {
            inTransit,
            idle,
            warning,
            avgReadiness,
        };
    }, [units]);

    return (
        <div className="space-y-8">
            <header className="rounded-xl border border-[#d8e8cf] bg-white/90 px-6 py-4 shadow-sm backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/90">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-50 text-primary-700">
                            <Truck size={18} />
                        </div>
                        <h1 className="text-3xl font-bold tracking-tight text-green-800 dark:text-green-400">Kinetic Fleet</h1>
                    </div>
                    <button className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800">
                        <Bell size={18} />
                    </button>
                </div>
            </header>

            <section className="space-y-6">
                <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                    <div className="max-w-2xl">
                        <h2 className="mb-4 text-4xl font-black tracking-tight">Fleet Overview</h2>
                        <div className="relative">
                            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                            <input
                                value={searchQuery}
                                onChange={(event) => setSearchQuery(event.target.value)}
                                placeholder="Search vehicle ID, organization, or location..."
                                className="h-14 w-full rounded-xl bg-neutral-100 pl-11 pr-4 text-sm outline-none focus:ring-2 focus:ring-primary-200 dark:bg-neutral-800"
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {["ALL", "IN TRANSIT", "IDLE", "WARNING"].map((item) => (
                            <button
                                key={item}
                                onClick={() => setActiveStatus(item)}
                                className={`rounded-full px-5 py-2.5 text-[11px] font-semibold tracking-wide ${
                                    activeStatus === item
                                        ? "bg-primary-600 text-white"
                                        : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300"
                                }`}
                            >
                                {item}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {loading ? (
                <div className="flex min-h-[360px] items-center justify-center rounded-xl border border-neutral-100 bg-white dark:border-neutral-800 dark:bg-neutral-900">
                    <Loader2 className="animate-spin text-primary-600" size={34} />
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredUnits.map((unit) => {
                        const label = statusLabel(unit);
                        const readiness = readinessFor(unit);
                        return (
                            <article
                                key={unit.id}
                                className={`rounded-xl border p-6 shadow-[0_-4px_24px_rgba(0,0,0,0.02)] ${
                                    label === "WARNING"
                                        ? "border-red-200 bg-white dark:border-red-900/30 dark:bg-neutral-900"
                                        : "border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900"
                                }`}
                            >
                                <div className="mb-5 flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300">
                                            <Truck size={20} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-neutral-500">
                                                {unit.id.slice(0, 8).toUpperCase()}
                                            </p>
                                            <h3 className="text-lg font-bold">{unit.unitName}</h3>
                                        </div>
                                    </div>
                                    <span
                                        className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.12em] ${
                                            label === "IN TRANSIT"
                                                ? "bg-primary-100 text-primary-700"
                                                : label === "WARNING"
                                                  ? "bg-red-100 text-red-700"
                                                  : "bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200"
                                        }`}
                                    >
                                        {label}
                                    </span>
                                </div>

                                <div className="mb-5 flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 dark:bg-neutral-800">
                                        <UserCircle2 size={18} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold">{unit.organizationName}</p>
                                        <p className="text-xs text-neutral-500">
                                            {unit.status === "Active" ? "Active dispatch lane" : "Waiting dispatch assignment"}
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex justify-between text-xs font-bold">
                                        <span className="text-neutral-500">READINESS (PROXY)</span>
                                        <span className={label === "WARNING" ? "text-red-600" : "text-primary-700"}>{readiness}%</span>
                                    </div>
                                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-700">
                                        <div
                                            className={`h-full rounded-full ${label === "WARNING" ? "bg-red-500" : "bg-primary-500"}`}
                                            style={{ width: `${readiness}%` }}
                                        />
                                    </div>
                                </div>

                                <div className="mt-4 border-t border-neutral-100 pt-4 text-xs text-neutral-500 dark:border-neutral-800">
                                    {unit.address || "No address on record"}
                                </div>
                            </article>
                        );
                    })}

                    <article className="relative overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-[0_-4px_24px_rgba(0,0,0,0.02)] md:col-span-2 dark:border-neutral-800 dark:bg-neutral-900">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(34,197,94,0.18),_transparent_35%),linear-gradient(145deg,#eef2ff_0%,#f9fafb_100%)] dark:bg-[radial-gradient(circle_at_top_right,_rgba(34,197,94,0.12),_transparent_35%),linear-gradient(145deg,#0f172a_0%,#020617_100%)]" />
                        <div className="relative z-10 flex h-full flex-col justify-between p-8 md:max-w-sm">
                            <div>
                                <h3 className="text-3xl font-black tracking-tight text-primary-700 dark:text-primary-300">Live Operations</h3>
                                <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">
                                    {stats.inTransit} active units currently deployed across available organization lanes.
                                </p>
                            </div>
                            <div className="space-y-4">
                                <div className="flex items-center gap-4 rounded-xl bg-white/70 p-4 backdrop-blur dark:bg-neutral-900/70">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black uppercase tracking-[0.12em] text-neutral-500">ACTIVE</span>
                                        <span className="text-2xl font-bold">{stats.inTransit}</span>
                                    </div>
                                    <div className="h-8 w-px bg-neutral-300/40" />
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black uppercase tracking-[0.12em] text-neutral-500">READINESS</span>
                                        <span className="text-2xl font-bold text-primary-700 dark:text-primary-300">{stats.avgReadiness}%</span>
                                    </div>
                                </div>
                                <Link
                                    href="/super-admin"
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary-600 py-4 font-bold text-white hover:opacity-90"
                                >
                                    Open Dispatcher Dashboard
                                    <MapPinned size={16} />
                                </Link>
                            </div>
                        </div>
                    </article>
                </div>
            )}

            <nav className="fixed bottom-0 left-0 z-50 flex h-20 w-full items-center justify-around border-t border-neutral-200 bg-white/90 px-4 backdrop-blur md:hidden dark:border-neutral-800 dark:bg-neutral-900/90">
                {[
                    { label: "Dashboard", href: "/super-admin", icon: BarChart3 },
                    { label: "Fleet", href: "/super-admin/units", icon: Truck, active: true },
                    { label: "Orders", href: "/super-admin/drivers", icon: UserCircle2 },
                    { label: "Analytics", href: "/super-admin/analytics", icon: MapPinned },
                    { label: "Settings", href: "/super-admin/settings", icon: Settings },
                ].map((item) => (
                    <Link
                        key={item.label}
                        href={item.href}
                        className={`flex flex-col items-center text-[10px] font-medium uppercase tracking-[0.05em] ${
                            item.active ? "text-primary-700" : "text-neutral-500"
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
