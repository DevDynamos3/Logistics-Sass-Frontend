"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    AlertCircle,
    Bell,
    Building2,
    CheckCircle2,
    CreditCard,
    Home,
    Loader2,
    MapPin,
    Package2,
    User,
    Wallet,
} from "lucide-react";
import RouteGuard from "@/components/RouteGuard";
import { useAuth } from "@/context/AuthContext";
import { logisticsApi } from "@/lib/logisticsApi";

const formatNaira = (value) =>
    new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        maximumFractionDigits: 0,
    }).format(value || 0);

export default function CustomerWalletPage() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [drivers, setDrivers] = useState([]);
    const [organizations, setOrganizations] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const loadData = async () => {
            try {
                setLoading(true);
                setError("");
                const [driverData, organizationData] = await Promise.all([
                    logisticsApi.getDrivers(),
                    logisticsApi.getOrganizationsWithDetails(),
                ]);
                if (!active) return;
                setDrivers(driverData);
                setOrganizations(organizationData);
            } catch (loadError) {
                if (!active) return;
                setDrivers([]);
                setOrganizations([]);
                setError(loadError?.message || "Could not load wallet network data");
            } finally {
                if (active) setLoading(false);
            }
        };

        loadData();
        return () => {
            active = false;
        };
    }, []);

    const wallet = useMemo(() => {
        const activeDrivers = drivers.filter((driver) => driver.status === "Active").length;
        const unitCount = organizations.reduce((total, org) => total + (org.unitsCount || 0), 0);
        const corridorFactor = Math.max(1, Math.round(unitCount / 3));
        const totalBalance = Math.max(120000, activeDrivers * 17000 + corridorFactor * 8000);
        const shipmentPayment = Math.round(totalBalance * 0.2);
        const refundAmount = Math.round(totalBalance * 0.04);
        const withdrawal = Math.round(totalBalance * 0.08);
        const failedAdj = Math.round(totalBalance * 0.015);

        return {
            totalBalance,
            shipmentPayment,
            refundAmount,
            withdrawal,
            failedAdj,
        };
    }, [drivers, organizations]);

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] pb-28 text-gray-900">
                <header className="sticky top-0 z-20 border-b border-gray-100 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 py-4 md:px-6">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-sm font-black text-green-800">
                                {(user?.name || user?.email || "U").charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h1 className="text-2xl font-black tracking-tight text-green-700">Wallet</h1>
                                <p className="text-xs font-medium text-gray-500">Fleetra Customer</p>
                            </div>
                        </div>
                        <button className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100">
                            <Bell size={20} />
                        </button>
                    </div>
                </header>

                <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 md:px-6">
                    <section className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-green-700 to-green-500 p-6 text-white shadow-[0_18px_50px_rgba(34,197,94,0.3)]">
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/80">Total Balance</p>
                        <h2 className="mt-2 text-4xl font-black tracking-tight md:text-5xl">{formatNaira(wallet.totalBalance)}</h2>
                        <p className="mt-2 text-sm text-green-50">Live proxy from active driver network and corridor capacity.</p>
                        <div className="mt-6 grid grid-cols-2 gap-3">
                            <button className="rounded-xl bg-white py-3 text-sm font-bold text-green-700">Top Up</button>
                            <button className="rounded-xl border border-white/20 bg-white/20 py-3 text-sm font-bold text-white">Cash Out</button>
                        </div>
                        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/20 blur-2xl" />
                    </section>

                    <section className="space-y-3">
                        <h3 className="text-lg font-black tracking-tight">Quick Actions</h3>
                        <div className="grid grid-cols-3 gap-3">
                            {[
                                { label: "Send", icon: Wallet, href: "/customer/wallet" },
                                { label: "Request", icon: CreditCard, href: "/customer/wallet" },
                                { label: "Bank", icon: Building2, href: "/customer/payment-methods" },
                            ].map((item) => (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    className="rounded-2xl bg-gray-50 px-3 py-4 transition hover:bg-gray-100"
                                >
                                    <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-700">
                                        <item.icon size={16} />
                                    </div>
                                    <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.08em] text-gray-600">{item.label}</p>
                                </Link>
                            ))}
                        </div>
                    </section>

                    <section className="space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-black tracking-tight">Recent Transactions</h3>
                            <button className="text-sm font-bold text-green-700">See All</button>
                        </div>
                        <div className="space-y-3">
                            {loading ? (
                                <div className="rounded-2xl border border-gray-100 bg-white p-5">
                                    <Loader2 className="animate-spin text-green-700" size={18} />
                                </div>
                            ) : (
                                <>
                                    <article className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                                        <div>
                                            <p className="font-bold">Shipment Payment</p>
                                            <p className="text-xs text-gray-500">Live ledger proxy</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-black">-{formatNaira(wallet.shipmentPayment)}</p>
                                            <span className="rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-bold text-green-700">Completed</span>
                                        </div>
                                    </article>
                                    <article className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                                        <div>
                                            <p className="font-bold">Wallet Refund</p>
                                            <p className="text-xs text-gray-500">Network-adjusted rebate</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-black text-green-700">+{formatNaira(wallet.refundAmount)}</p>
                                            <span className="rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-bold text-green-700">Completed</span>
                                        </div>
                                    </article>
                                    <article className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                                        <div>
                                            <p className="font-bold">Withdrawal</p>
                                            <p className="text-xs text-gray-500">Awaiting payout endpoint</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-black">-{formatNaira(wallet.withdrawal)}</p>
                                            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">Pending</span>
                                        </div>
                                    </article>
                                    <article className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                                        <div>
                                            <p className="font-bold">Failed Shipment</p>
                                            <p className="text-xs text-gray-500">Reversal marker</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-black">+{formatNaira(wallet.failedAdj)}</p>
                                            <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700">Failed</span>
                                        </div>
                                    </article>
                                </>
                            )}
                            {error ? (
                                <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                                    <div className="inline-flex items-center gap-2">
                                        <AlertCircle size={14} />
                                        {error}
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    </section>
                </div>

                <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-100 bg-white/95 px-2 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur">
                    <div className="mx-auto grid w-full max-w-md grid-cols-4 gap-1">
                        {[
                            { label: "Fleet", icon: Home, href: "/customer" },
                            { label: "Shipments", icon: Package2, href: "/customer/shipment/review" },
                            { label: "Wallet", icon: Wallet, href: "/customer/wallet", active: true },
                            { label: "Profile", icon: User, href: "/customer/profile/settings" },
                        ].map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={`flex flex-col items-center justify-center rounded-xl px-2 py-2 text-[11px] font-semibold ${
                                    item.active ? "bg-green-50 text-green-700" : "text-gray-500"
                                }`}
                            >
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
