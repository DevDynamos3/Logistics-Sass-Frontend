"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bell, CheckCircle2, CreditCard, HelpCircle, History, Home, ListChecks, Loader2, Map, Phone, Plus, Share2, Truck, User, Wallet } from "lucide-react";
import { toast } from "react-hot-toast";
import RouteGuard from "@/components/RouteGuard";
import { logisticsApi, formatEnum } from "@/lib/logisticsApi";

const activeStatuses = ["AwaitingPayment", "PaymentHeldInEscrow", "InTransit"];

const moneyCompact = (value, currency = "NGN") => {
    const amount = Number(value || 0);
    if (amount >= 1000) {
        return `${currency === "NGN" ? "₦" : ""}${Number(amount / 1000).toLocaleString("en-NG", {
            maximumFractionDigits: amount % 1000 === 0 ? 0 : 1,
        })}k`;
    }
    return new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
};

const getProgress = (status) => {
    if (status === "AwaitingPayment") return 25;
    if (status === "PaymentHeldInEscrow") return 55;
    if (status === "InTransit") return 72;
    return 100;
};

export default function CustomerDashboardPage() {
    const [home, setHome] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                const data = await logisticsApi.getCustomerHome();
                if (active) setHome(data);
            } catch (error) {
                toast.error(error.message || "Could not load customer home");
            } finally {
                if (active) setLoading(false);
            }
        };
        load();
        return () => {
            active = false;
        };
    }, []);

    const currentShipment = home?.currentShipment || null;
    const firstName = useMemo(() => {
        const name = home?.customerName || home?.customerEmail || "Customer";
        return name.split(" ")[0] || name;
    }, [home?.customerEmail, home?.customerName]);

    const stats = [
        { label: "Active Loads", value: home?.activeLoads ?? 0 },
        { label: "Total Spent", value: moneyCompact(home?.totalSpent, home?.currency || "NGN") },
        { label: "Completed Rides", value: home?.completedRides ?? 0, icon: CheckCircle2 },
    ];

    const quickActions = [
        { label: "Ride History", icon: History, href: "/customer/orders", tone: "bg-blue-50 text-blue-600" },
        { label: "Help Center", icon: HelpCircle, href: "/customer/support", tone: "bg-green-50 text-green-600" },
        { label: "Payments", icon: CreditCard, href: "/customer/wallet", tone: "bg-purple-50 text-purple-600" },
        { label: "Saved Addresses", icon: Share2, href: "/customer/addresses", tone: "bg-orange-50 text-[#ff5a0a]" },
    ];

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-white pb-28 text-[#20110c] dark:bg-black dark:text-white">
                <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-neutral-800 dark:bg-black/95">
                    <div className="mx-auto flex h-20 w-full max-w-4xl items-center justify-between px-6">
                        <Link href="/customer" className="flex items-center gap-3 text-[#ef4400]">
                            <Truck size={30} />
                            <span className="text-2xl font-black tracking-tight">LOADLINK</span>
                        </Link>
                        <div className="flex items-center gap-5">
                            <button className="text-slate-500 dark:text-white/65" aria-label="Notifications">
                                <Bell size={25} />
                            </button>
                            <Link href="/customer/profile/settings" className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-[#ff5a0a] bg-[#101010] text-lg font-black text-white">
                                {(home?.customerName || home?.customerEmail || "U").charAt(0).toUpperCase()}
                            </Link>
                        </div>
                    </div>
                </header>

                <div className="mx-auto max-w-4xl px-6 py-10">
                    {loading ? (
                        <div className="flex min-h-[420px] items-center justify-center">
                            <Loader2 className="animate-spin text-[#ff5a0a]" size={34} />
                        </div>
                    ) : (
                        <>
                            <section>
                                <h1 className="text-4xl font-black tracking-tight md:text-5xl">Hello, {firstName}!</h1>
                                <p className="mt-2 text-xl text-[#3b2117] dark:text-white/70">
                                    {currentShipment ? "Your load is moving through the active delivery flow." : "Create a delivery request when your next load is ready."}
                                </p>
                            </section>

                            <section className="mt-9 grid grid-cols-3 gap-4">
                                {stats.map((item) => (
                                    <article key={item.label} className="min-h-32 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_18px_rgba(21,33,54,0.06)] dark:border-neutral-800 dark:bg-neutral-950">
                                        <p className="text-sm font-black uppercase tracking-[0.16em] text-[#3b2117] dark:text-white/65">{item.label}</p>
                                        <p className="mt-4 flex items-center gap-2 text-4xl font-black text-[#22110c] dark:text-white">
                                            {item.value}
                                            {item.icon ? <item.icon className="text-[#ff5a0a]" size={18} /> : null}
                                        </p>
                                    </article>
                                ))}
                            </section>

                            <Link href="/create-load-request" className="mt-9 flex h-20 items-center justify-between rounded-3xl bg-[#ff5a0a] px-8 text-2xl font-black text-white shadow-[0_18px_34px_rgba(255,90,10,0.24)]">
                                <span className="flex items-center gap-6">
                                    <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/20">
                                        <Plus size={34} />
                                    </span>
                                    Create New Delivery
                                </span>
                                <span className="text-4xl font-light">→</span>
                            </Link>

                            <section className="mt-10">
                                <div className="mb-5 flex items-center justify-between">
                                    <h2 className="text-3xl font-black">Current Shipment</h2>
                                    {currentShipment ? (
                                        <span className="inline-flex items-center gap-2 rounded-full bg-orange-100 px-4 py-2 text-sm font-black uppercase text-[#ff5a0a]">
                                            <span className="h-3 w-3 rounded-full bg-[#ff7f2a]" /> Live Update
                                        </span>
                                    ) : null}
                                </div>

                                {currentShipment ? (
                                    <article className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-7 shadow-[0_10px_22px_rgba(21,33,54,0.10)] dark:border-neutral-800 dark:bg-neutral-950">
                                        <div className="pointer-events-none absolute right-0 top-0 h-full w-40 bg-[linear-gradient(90deg,transparent,#f7f8fb)] dark:bg-[linear-gradient(90deg,transparent,#111)]" />
                                        <div className="relative">
                                            <div className="flex items-start justify-between gap-4">
                                                <div>
                                                    <p className="text-lg text-[#5a3123] dark:text-white/70">Tracking ID: {currentShipment.trackingId}</p>
                                                    <div className="mt-4 flex gap-4">
                                                        <div className="flex flex-col items-center pt-1">
                                                            <span className="h-4 w-4 rounded-full border-[3px] border-[#ff5a0a]" />
                                                            <span className="my-1 h-9 w-px bg-[#ffb083]" />
                                                            <span className="h-4 w-4 rounded-full bg-[#ff5a0a]" />
                                                        </div>
                                                        <div className="space-y-2 text-xl font-black">
                                                            <p>{currentShipment.pickupAddress}</p>
                                                            <p>{currentShipment.dropoffAddress}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-center text-[#ff5a0a] dark:border-orange-900/60 dark:bg-orange-950/30">
                                                    <p className="text-xs font-bold uppercase text-[#5a3123] dark:text-orange-100/70">Status</p>
                                                    <p className="mt-1 font-mono text-lg font-black">{formatEnum(currentShipment.status)}</p>
                                                </div>
                                            </div>

                                            <div className="mt-8 h-2 rounded-full bg-slate-100 dark:bg-neutral-800">
                                                <div className="h-full rounded-full bg-[#ff5a0a]" style={{ width: `${getProgress(currentShipment.status)}%` }} />
                                            </div>

                                            <div className="mt-8 grid grid-cols-[1fr_68px] gap-4">
                                                <Link href={`/customer/rides/${currentShipment.rideId}`} className="flex h-16 items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white text-2xl font-medium shadow-sm dark:border-neutral-800 dark:bg-black">
                                                    <Map size={24} /> Track
                                                </Link>
                                                <a href={currentShipment.driverPhoneNo ? `tel:${currentShipment.driverPhoneNo}` : undefined} className="flex h-16 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-black" aria-label="Call driver">
                                                    <Phone size={24} />
                                                </a>
                                            </div>
                                        </div>
                                    </article>
                                ) : (
                                    <article className="rounded-3xl border border-dashed border-slate-200 bg-white p-7 text-center shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
                                        <ListChecks className="mx-auto text-[#ff5a0a]" size={34} />
                                        <h3 className="mt-4 text-2xl font-black">No active shipment</h3>
                                        <p className="mt-2 text-slate-500 dark:text-white/55">Accepted rides that are awaiting payment, escrow funded, or in transit will appear here.</p>
                                    </article>
                                )}
                            </section>

                            <section className="mt-10">
                                <h2 className="mb-6 text-3xl font-black">Quick Actions</h2>
                                <div className="grid grid-cols-2 gap-6">
                                    {quickActions.map((item) => (
                                        <Link key={item.label} href={item.href} className="flex min-h-44 flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-6 text-center text-xl shadow-[0_8px_18px_rgba(21,33,54,0.06)] dark:border-neutral-800 dark:bg-neutral-950">
                                            <span className={`flex h-16 w-16 items-center justify-center rounded-full ${item.tone}`}>
                                                <item.icon size={30} />
                                            </span>
                                            <span className="mt-6">{item.label}</span>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        </>
                    )}
                </div>

                <nav className="fixed bottom-0 left-0 right-0 z-30 rounded-t-xl border border-slate-200 bg-white/95 px-3 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur dark:border-neutral-800 dark:bg-black/95">
                    <div className="mx-auto grid w-full max-w-md grid-cols-4 gap-1">
                        {[
                            { label: "Home", icon: Home, href: "/customer", active: true },
                            { label: "Requests", icon: ListChecks, href: "/create-load-request" },
                            { label: "Wallet", icon: Wallet, href: "/customer/wallet" },
                            { label: "Profile", icon: User, href: "/customer/profile/settings" },
                        ].map((item) => (
                            <Link key={item.label} href={item.href} className={`flex flex-col items-center justify-center rounded-2xl px-3 py-3 text-sm font-medium ${item.active ? "bg-orange-50 text-[#ff5a0a] dark:bg-orange-950/30" : "text-slate-500 dark:text-white/55"}`}>
                                <item.icon size={23} />
                                <span className="mt-1">{item.label}</span>
                            </Link>
                        ))}
                    </div>
                </nav>
            </main>
        </RouteGuard>
    );
}
