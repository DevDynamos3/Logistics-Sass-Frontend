"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "next-themes";
import { ArrowLeft, BellRing, ChevronRight, HelpCircle, Home, Loader2, MapPin, Moon, MoreVertical, Package2, Plus, Sun, User, Wallet } from "lucide-react";
import { toast } from "react-hot-toast";
import RouteGuard from "@/components/RouteGuard";
import { useAuth } from "@/context/AuthContext";
import { logisticsApi } from "@/lib/logisticsApi";

export default function CustomerProfileSettingsPage() {
    const { user } = useAuth();
    const { resolvedTheme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                const data = await logisticsApi.getCustomerHome();
                if (active) setSummary(data);
            } catch (error) {
                toast.error(error.message || "Could not load profile summary");
            } finally {
                if (active) setLoading(false);
            }
        };
        load();
        return () => {
            active = false;
        };
    }, []);

    const displayName = summary?.customerName || user?.name || user?.email || "Customer";
    const displayEmail = summary?.customerEmail || user?.email || "";
    const displayPhone = summary?.customerPhoneNo || "";
    const profileInitial = useMemo(() => displayName.charAt(0).toUpperCase(), [displayName]);
    const darkEnabled = mounted && resolvedTheme === "dark";

    const setBackground = (mode) => {
        setTheme(mode);
        toast.success(mode === "dark" ? "Black background enabled." : "White background enabled.");
    };

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-white pb-28 text-[#20110c] dark:bg-black dark:text-white">
                <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-neutral-800 dark:bg-black/95">
                    <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4">
                        <div className="flex items-center gap-3">
                            <Link href="/customer" className="rounded-full p-2 text-[#ff5a0a] transition hover:bg-orange-50 dark:hover:bg-orange-950/30">
                                <ArrowLeft size={18} />
                            </Link>
                            <h1 className="text-xl font-black tracking-tight">Profile</h1>
                        </div>
                        <button className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 dark:text-white/60 dark:hover:bg-neutral-900">
                            <MoreVertical size={18} />
                        </button>
                    </div>
                </header>

                <div className="mx-auto grid w-full max-w-6xl gap-6 px-5 py-6 lg:grid-cols-12">
                    <aside className="space-y-5 lg:col-span-4">
                        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
                            <div className="mx-auto mb-4 flex h-28 w-28 items-center justify-center rounded-full border-4 border-[#ff5a0a] bg-[#101010] text-4xl font-black text-white">
                                {profileInitial}
                            </div>
                            <h2 className="text-2xl font-black tracking-tight">{displayName}</h2>
                            {displayEmail ? <p className="mt-1 text-sm text-slate-500 dark:text-white/55">{displayEmail}</p> : null}
                            <div className="my-5 h-px bg-slate-100 dark:bg-neutral-800" />
                            {loading ? (
                                <Loader2 className="mx-auto animate-spin text-[#ff5a0a]" size={22} />
                            ) : (
                                <div className="grid grid-cols-2 gap-3 text-left">
                                    <article className="rounded-xl bg-slate-50 p-3 dark:bg-black">
                                        <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500">Active Loads</p>
                                        <p className="text-xl font-black text-[#ff5a0a]">{summary?.activeLoads ?? 0}</p>
                                    </article>
                                    <article className="rounded-xl bg-slate-50 p-3 dark:bg-black">
                                        <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500">Completed</p>
                                        <p className="text-xl font-black text-[#ff5a0a]">{summary?.completedRides ?? 0}</p>
                                    </article>
                                </div>
                            )}
                        </section>

                        <section className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <p className="text-sm font-black uppercase tracking-[0.14em] text-[#ff5a0a]">App Background</p>
                                    <p className="mt-1 text-sm text-slate-500 dark:text-white/55">Default is white. Switch to black when preferred.</p>
                                </div>
                                {darkEnabled ? <Moon className="text-[#ff5a0a]" size={24} /> : <Sun className="text-[#ff5a0a]" size={24} />}
                            </div>
                            <div className="mt-5 grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-2 dark:bg-black">
                                <button type="button" onClick={() => setBackground("light")} className={`h-12 rounded-xl text-sm font-black ${!darkEnabled ? "bg-white text-[#ff5a0a] shadow-sm" : "text-white/55"}`}>
                                    White
                                </button>
                                <button type="button" onClick={() => setBackground("dark")} className={`h-12 rounded-xl text-sm font-black ${darkEnabled ? "bg-neutral-900 text-[#ff5a0a] shadow-sm" : "text-slate-500"}`}>
                                    Black
                                </button>
                            </div>
                        </section>
                    </aside>

                    <section className="space-y-6 lg:col-span-8">
                        <section className="space-y-3">
                            <h3 className="text-lg font-black">Personal Information</h3>
                            <div className="grid gap-3 md:grid-cols-2">
                                <article className="flex items-center justify-between rounded-xl bg-slate-100 p-4 dark:bg-neutral-950">
                                    <div>
                                        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500">Full Name</p>
                                        <p className="font-medium">{displayName}</p>
                                    </div>
                                    <ChevronRight size={16} className="text-slate-400" />
                                </article>
                                {displayPhone ? (
                                    <article className="flex items-center justify-between rounded-xl bg-slate-100 p-4 dark:bg-neutral-950">
                                        <div>
                                            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500">Phone Number</p>
                                            <p className="font-medium">{displayPhone}</p>
                                        </div>
                                        <ChevronRight size={16} className="text-slate-400" />
                                    </article>
                                ) : null}
                                {displayEmail ? (
                                    <article className="flex items-center justify-between rounded-xl bg-slate-100 p-4 dark:bg-neutral-950 md:col-span-2">
                                        <div>
                                            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500">Email</p>
                                            <p className="font-medium">{displayEmail}</p>
                                        </div>
                                    </article>
                                ) : null}
                            </div>
                        </section>

                        <section className="space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-black">Saved Addresses</h3>
                                <Link href="/customer/addresses" className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-3 py-1 text-sm font-bold text-[#ff5a0a] dark:bg-orange-950/30">
                                    <Plus size={14} />
                                    Manage
                                </Link>
                            </div>
                            <Link href="/customer/addresses" className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-full bg-orange-50 p-3 text-[#ff5a0a] dark:bg-orange-950/30">
                                        <MapPin size={18} />
                                    </div>
                                    <div>
                                        <p className="font-black">Open saved addresses</p>
                                        <p className="text-sm text-slate-500 dark:text-white/55">Manage pickup and dropoff locations.</p>
                                    </div>
                                </div>
                                <ChevronRight size={16} className="text-slate-400" />
                            </Link>
                        </section>

                        <section className="space-y-3">
                            <h3 className="text-lg font-black">Preferences</h3>
                            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
                                <div className="mb-4 flex items-center gap-2">
                                    <BellRing size={16} className="text-[#ff5a0a]" />
                                    <p className="font-bold">Notifications</p>
                                </div>
                                <p className="text-sm text-slate-500 dark:text-white/55">Notification channels will appear here when backend preferences are available.</p>
                            </article>
                        </section>

                        <section className="rounded-xl bg-slate-100 p-2 dark:bg-neutral-950">
                            {[
                                { label: "Help Center", icon: HelpCircle, href: "/customer/support" },
                                { label: "Ride History", icon: Package2, href: "/customer/orders" },
                                { label: "Wallet", icon: Wallet, href: "/customer/wallet" },
                            ].map((item) => (
                                <Link key={item.label} href={item.href} className="flex items-center justify-between rounded-xl px-3 py-3 transition hover:bg-white dark:hover:bg-black">
                                    <div className="flex items-center gap-3">
                                        <item.icon size={16} className="text-slate-500" />
                                        <span className="font-medium">{item.label}</span>
                                    </div>
                                    <ChevronRight size={14} className="text-slate-400" />
                                </Link>
                            ))}
                        </section>
                    </section>
                </div>

                <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 px-2 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur dark:border-neutral-800 dark:bg-black/95">
                    <div className="mx-auto grid w-full max-w-md grid-cols-4 gap-1">
                        {[
                            { label: "Home", icon: Home, href: "/customer" },
                            { label: "Orders", icon: Package2, href: "/customer/orders" },
                            { label: "Wallet", icon: Wallet, href: "/customer/wallet" },
                            { label: "Profile", icon: User, href: "/customer/profile/settings", active: true },
                        ].map((item) => (
                            <Link key={item.label} href={item.href} className={`flex flex-col items-center justify-center rounded-xl px-2 py-2 text-[11px] font-semibold ${item.active ? "bg-orange-50 text-[#ff5a0a] dark:bg-orange-950/30" : "text-slate-500 dark:text-white/55"}`}>
                                <item.icon size={16} />
                                <span className="mt-1">{item.label}</span>
                            </Link>
                        ))}
                    </div>
                </nav>
            </main>
        </RouteGuard>
    );
}
