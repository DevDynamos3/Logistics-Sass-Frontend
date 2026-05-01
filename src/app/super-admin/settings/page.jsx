"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    Bell,
    ChevronRight,
    CreditCard,
    Loader2,
    Lock,
    MoreVertical,
    ReceiptText,
    Route,
    Settings,
    ShieldCheck,
    UserPlus,
    Users,
} from "lucide-react";
import { logisticsApi } from "@/lib/logisticsApi";
import { toast } from "react-hot-toast";

export default function AdminSettingsPage() {
    const [loading, setLoading] = useState(true);
    const [drivers, setDrivers] = useState([]);
    const [organizations, setOrganizations] = useState([]);
    const [toggles, setToggles] = useState({
        autoAssignment: true,
        lowBatteryAlerts: true,
        emergencyNotifications: true,
    });

    useEffect(() => {
        const load = async () => {
            try {
                const [driverData, organizationData] = await Promise.all([
                    logisticsApi.getDrivers(),
                    logisticsApi.getOrganizationsWithDetails(),
                ]);
                setDrivers(driverData);
                setOrganizations(organizationData);
            } catch (error) {
                toast.error(error.message || "Failed to load settings data");
                setDrivers([]);
                setOrganizations([]);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const teamMembers = useMemo(() => {
        const sorted = [...drivers].sort((a, b) => {
            const aScore = (a.status === "Active" ? 2 : 0) + (a.hasSmartphone ? 1 : 0);
            const bScore = (b.status === "Active" ? 2 : 0) + (b.hasSmartphone ? 1 : 0);
            return bScore - aScore;
        });
        return sorted.slice(0, 3).map((driver, index) => ({
            id: driver.id,
            name: driver.name,
            role: index === 0 ? "Regional Admin" : index === 1 ? "Dispatcher" : "Fleet Support",
            status: driver.status === "Active" ? "Active" : "Pending",
        }));
    }, [drivers]);

    if (loading) {
        return (
            <div className="flex min-h-[420px] items-center justify-center rounded-2xl border border-neutral-100 bg-white dark:border-neutral-800 dark:bg-neutral-900">
                <Loader2 className="animate-spin text-primary-600" size={36} />
            </div>
        );
    }

    return (
        <div className="space-y-10 pb-20">
            <header className="sticky top-0 z-40 rounded-xl border border-[#d8e8cf] bg-white/90 px-6 py-4 shadow-sm backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/90">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-50 text-primary-700">
                            <Settings size={18} />
                        </div>
                        <h1 className="text-xl font-bold tracking-tight">Settings</h1>
                    </div>
                    <button className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800">
                        <Bell size={18} />
                    </button>
                </div>
            </header>

            <section>
                <h2 className="text-5xl font-extrabold tracking-tighter">Workspace</h2>
                <p className="mt-2 text-lg text-neutral-600 dark:text-neutral-300">
                    Manage your team and platform configuration for Fleetra Operations.
                </p>
            </section>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-8">
                    <article className="rounded-[2rem] bg-white p-8 shadow-sm dark:bg-neutral-900">
                        <div className="mb-8 flex items-center justify-between">
                            <div>
                                <h3 className="text-2xl font-bold">Team Management</h3>
                                <p className="text-sm text-neutral-500">Manage dispatchers and regional admins</p>
                            </div>
                            <button className="inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-primary-700 to-primary-500 px-6 py-3 text-sm font-semibold text-white shadow-md">
                                <UserPlus size={16} />
                                Invite Member
                            </button>
                        </div>

                        <div className="space-y-2">
                            {teamMembers.length > 0 ? (
                                teamMembers.map((member) => (
                                    <div key={member.id} className="flex items-center justify-between rounded-xl p-4 transition hover:bg-neutral-100 dark:hover:bg-neutral-800">
                                        <div className="flex items-center gap-4">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-primary-700 dark:bg-neutral-800 dark:text-primary-300">
                                                <Users size={18} />
                                            </div>
                                            <div>
                                                <p className="font-semibold">{member.name}</p>
                                                <p className="text-xs text-neutral-500">{member.role}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-5">
                                            <span
                                                className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${
                                                    member.status === "Active"
                                                        ? "bg-primary-100 text-primary-700"
                                                        : "bg-neutral-200 text-neutral-600 dark:bg-neutral-700 dark:text-neutral-300"
                                                }`}
                                            >
                                                {member.status}
                                            </span>
                                            <MoreVertical size={16} className="text-neutral-400" />
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-neutral-500">No team member records available from current backend data.</p>
                            )}
                        </div>
                    </article>

                    <article className="rounded-[2rem] bg-neutral-100 p-8 dark:bg-neutral-800/60">
                        <h3 className="mb-6 text-xl font-bold">Roles &amp; Permissions</h3>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="cursor-pointer rounded-xl border border-neutral-200 bg-white p-6 transition hover:border-primary-300 dark:border-neutral-700 dark:bg-neutral-900">
                                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300">
                                    <ShieldCheck size={18} />
                                </div>
                                <h4 className="font-bold">System Administrator</h4>
                                <p className="mt-1 text-sm text-neutral-500">Full access to billing, users, and global configuration.</p>
                                <p className="mt-2 text-xs font-bold uppercase tracking-[0.1em] text-primary-700">
                                    {organizations.length} organizations under control
                                </p>
                            </div>
                            <div className="cursor-pointer rounded-xl border border-neutral-200 bg-white p-6 transition hover:border-primary-300 dark:border-neutral-700 dark:bg-neutral-900">
                                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300">
                                    <Route size={18} />
                                </div>
                                <h4 className="font-bold">Dispatcher Pro</h4>
                                <p className="mt-1 text-sm text-neutral-500">Route optimization and live fleet management permissions.</p>
                                <p className="mt-2 text-xs font-bold uppercase tracking-[0.1em] text-primary-700">
                                    {drivers.filter((driver) => driver.status === "Active").length} active operators
                                </p>
                            </div>
                        </div>
                    </article>
                </div>

                <div className="space-y-8 lg:col-span-4">
                    <article className="rounded-[2rem] bg-white p-8 shadow-sm dark:bg-neutral-900">
                        <h3 className="mb-8 text-xl font-bold">System Preferences</h3>
                        <div className="space-y-8">
                            {[
                                {
                                    key: "autoAssignment",
                                    label: "Automatic Job Assignment",
                                    hint: "Use dispatch logic to route nearest units",
                                },
                                {
                                    key: "lowBatteryAlerts",
                                    label: "Low Battery Alerts",
                                    hint: "Notify when EV units drop under 15%",
                                },
                                {
                                    key: "emergencyNotifications",
                                    label: "Emergency Notifications",
                                    hint: "Push alerts for incident and crash detection",
                                },
                            ].map((item) => (
                                <div key={item.key} className="flex items-center justify-between">
                                    <div className="max-w-[70%]">
                                        <p className="text-sm font-semibold">{item.label}</p>
                                        <p className="mt-0.5 text-xs text-neutral-500">{item.hint}</p>
                                    </div>
                                    <button
                                        onClick={() =>
                                            setToggles((prev) => ({
                                                ...prev,
                                                [item.key]: !prev[item.key],
                                            }))
                                        }
                                        className={`flex h-6 w-11 items-center rounded-full p-1 transition ${
                                            toggles[item.key] ? "bg-primary-500 justify-end" : "bg-neutral-300 dark:bg-neutral-700 justify-start"
                                        }`}
                                    >
                                        <span className="h-4 w-4 rounded-full bg-white" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </article>

                    <article className="rounded-[2rem] bg-white p-8 shadow-sm dark:bg-neutral-900">
                        <h3 className="mb-6 text-xl font-bold">Account &amp; Billing</h3>
                        <div className="space-y-1">
                            {[
                                { label: "Security Settings", icon: Lock },
                                { label: "Subscription & Plan", icon: CreditCard },
                                { label: "Billing History", icon: ReceiptText },
                            ].map((item) => (
                                <button
                                    key={item.label}
                                    className="flex w-full items-center gap-4 rounded-xl p-4 transition hover:bg-neutral-100 dark:hover:bg-neutral-800"
                                >
                                    <item.icon size={18} className="text-neutral-500" />
                                    <span className="font-medium">{item.label}</span>
                                    <ChevronRight size={16} className="ml-auto text-neutral-400" />
                                </button>
                            ))}
                        </div>
                    </article>

                    <article className="relative overflow-hidden rounded-[2rem] bg-primary-500 p-8 text-white">
                        <h4 className="text-lg font-bold">Fleetra Enterprise</h4>
                        <p className="mt-2 text-sm opacity-90">
                            You are currently using the advanced fleet management tier with priority support.
                        </p>
                        <button className="mt-4 rounded-full bg-white/20 px-4 py-2 text-xs font-bold backdrop-blur">
                            View Plan Details
                        </button>
                        <div className="absolute -bottom-12 -right-12 h-48 w-48 rounded-full bg-black/10 blur-3xl" />
                    </article>
                </div>
            </div>

            <nav className="fixed bottom-0 left-0 z-50 flex w-full items-center justify-around border-t border-neutral-200 bg-white/90 px-4 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 backdrop-blur md:hidden dark:border-neutral-800 dark:bg-neutral-900/90">
                {[
                    { label: "Dashboard", href: "/super-admin", icon: Users },
                    { label: "Fleet", href: "/super-admin/units", icon: Route },
                    { label: "Orders", href: "/super-admin/drivers", icon: CreditCard },
                    { label: "Analytics", href: "/super-admin/analytics", icon: ReceiptText },
                    { label: "Settings", href: "/super-admin/settings", icon: Settings, active: true },
                ].map((item) => (
                    <Link
                        key={item.label}
                        href={item.href}
                        className={`flex flex-col items-center rounded-2xl px-4 py-2 text-[11px] font-medium uppercase tracking-[0.05em] ${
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
