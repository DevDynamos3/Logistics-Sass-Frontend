"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Home, Loader2, Package2, Plus, Truck, User, Wallet } from "lucide-react";
import RouteGuard from "@/components/RouteGuard";
import { logisticsApi, formatEnum } from "@/lib/logisticsApi";
import { toast } from "react-hot-toast";

const money = (value, currency = "NGN") => new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(value || 0);

export default function CustomerOrdersPage() {
    const [rides, setRides] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                setRides(await logisticsApi.getRideHistory());
            } catch (error) {
                toast.error(error.message || "Could not load ride history");
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] pb-28 text-gray-900">
                <header className="sticky top-0 z-20 border-b border-gray-100 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex h-16 w-full max-w-4xl items-center justify-between px-4 md:px-6">
                        <h1 className="text-lg font-black tracking-tight text-green-700">Ride History</h1>
                        <button className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100"><Bell size={18} /></button>
                    </div>
                </header>
                <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 md:px-6">
                    <Link href="/create-load-request" className="flex items-center justify-center gap-2 rounded-2xl bg-[#111] px-5 py-4 text-sm font-black uppercase tracking-[0.14em] text-[#b7ff64]">
                        <Plus size={18} /> New delivery request
                    </Link>
                    {loading ? (
                        <div className="flex min-h-[260px] items-center justify-center rounded-2xl bg-white">
                            <Loader2 className="animate-spin text-green-700" size={28} />
                        </div>
                    ) : rides.length === 0 ? (
                        <section className="rounded-2xl border border-dashed border-green-200 bg-white p-8 text-center">
                            <Package2 className="mx-auto text-green-700" size={32} />
                            <h2 className="mt-4 text-2xl font-black">No rides yet</h2>
                            <p className="mt-2 text-sm text-gray-500">Create a delivery request, compare offers, accept a driver, then fund escrow.</p>
                        </section>
                    ) : (
                        <section className="space-y-4">
                            {rides.map((ride) => (
                                <article key={ride.rideId} className="rounded-3xl bg-white p-6 shadow-sm">
                                    <div className="mb-5 flex items-start justify-between gap-3">
                                        <div>
                                            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-gray-400">Ride ID</p>
                                            <h3 className="text-lg font-black tracking-tight">{ride.rideId}</h3>
                                            <p className="text-sm text-gray-500">{ride.driverName}</p>
                                        </div>
                                        <span className="rounded-full bg-green-100 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-green-700">{formatEnum(ride.status)}</span>
                                    </div>
                                    <div className="mb-5 space-y-3">
                                        <p className="text-sm"><span className="font-black text-gray-500">Pickup:</span> {ride.pickupAddress}</p>
                                        <p className="text-sm"><span className="font-black text-gray-500">Dropoff:</span> {ride.dropoffAddress}</p>
                                    </div>
                                    <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                                        <div>
                                            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-gray-400">Fare / payment</p>
                                            <p className="text-2xl font-black tracking-tight">{money(ride.finalPrice, ride.currency)}</p>
                                            <p className="text-xs text-gray-500">{formatEnum(ride.paymentStatus)}</p>
                                        </div>
                                        <Link href={`/customer/rides/${ride.rideId}`} className="rounded-xl bg-green-700 px-5 py-3 text-sm font-bold text-white">Open</Link>
                                    </div>
                                </article>
                            ))}
                        </section>
                    )}
                </div>
                <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-100 bg-white/95 px-2 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur">
                    <div className="mx-auto grid w-full max-w-md grid-cols-5 gap-1">
                        {[
                            { label: "Home", icon: Home, href: "/customer" },
                            { label: "Track", icon: Truck, href: "/customer/orders" },
                            { label: "Orders", icon: Package2, href: "/customer/orders", active: true },
                            { label: "Wallet", icon: Wallet, href: "/customer/wallet" },
                            { label: "Profile", icon: User, href: "/customer/profile/settings" },
                        ].map((item) => (
                            <Link key={item.label} href={item.href} className={`flex flex-col items-center justify-center rounded-xl px-2 py-2 text-[11px] font-semibold ${item.active ? "bg-green-50 text-green-700" : "text-gray-500"}`}>
                                <item.icon size={16} /><span className="mt-1">{item.label}</span>
                            </Link>
                        ))}
                    </div>
                </nav>
            </main>
        </RouteGuard>
    );
}
