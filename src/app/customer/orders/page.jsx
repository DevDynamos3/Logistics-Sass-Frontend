"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bell, Home, Loader2, Package2, Plus, Star, Truck, User, Wallet } from "lucide-react";
import { toast } from "react-hot-toast";
import RouteGuard from "@/components/RouteGuard";
import { logisticsApi, formatEnum } from "@/lib/logisticsApi";

const money = (value, currency = "NGN") => new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(value || 0);
const activeStatuses = new Set(["awaitingPayment", "paymentHeldInEscrow", "inTransit", "AwaitingPayment", "PaymentHeldInEscrow", "InTransit"]);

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

    const grouped = useMemo(() => ({
        active: rides.filter((ride) => activeStatuses.has(ride.status)),
        past: rides.filter((ride) => !activeStatuses.has(ride.status)),
    }), [rides]);

    const rideCard = (ride) => (
        <article key={ride.rideId} className="rounded-3xl border border-[#efc9b8] bg-white p-5 shadow-[0_12px_28px_rgba(80,38,18,0.08)]">
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <p className="text-xs font-black uppercase tracking-[0.16em] text-[#f45108]">{formatEnum(ride.status)}</p>
                    <h3 className="mt-2 truncate text-2xl font-black">{ride.pickupAddress?.split(",")[0]} {"->"} {ride.dropoffAddress?.split(",")[0]}</h3>
                    <p className="mt-1 text-sm text-neutral-500">{ride.driverName}</p>
                </div>
                <p className="text-right text-xl font-black">{money(ride.finalPrice, ride.currency)}</p>
            </div>
            <div className="mt-5 grid gap-3 border-t border-[#efc9b8] pt-4 sm:grid-cols-2">
                <p className="text-sm text-neutral-600"><span className="font-black">Pickup:</span> {ride.pickupAddress}</p>
                <p className="text-sm text-neutral-600"><span className="font-black">Dropoff:</span> {ride.dropoffAddress}</p>
            </div>
            {ride.reviewId ? (
                <div className="mt-4 rounded-2xl bg-orange-50 p-4 text-sm text-[#7a3210]">
                    <p className="flex items-center gap-1 font-black"><Star size={15} /> Your review: {ride.rating}/5</p>
                    {ride.reviewComment ? <p className="mt-1">{ride.reviewComment}</p> : null}
                </div>
            ) : null}
            <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
                {ride.canReview ? (
                    <Link href={`/customer/rate-delivery?rideId=${ride.rideId}`} className="rounded-xl bg-white px-5 py-3 text-sm font-black text-[#f45108] ring-1 ring-[#f45108]">
                        Review
                    </Link>
                ) : null}
                <Link href={`/customer/rides/${ride.rideId}`} className="rounded-xl bg-[#f45108] px-5 py-3 text-sm font-black text-white">
                    Open
                </Link>
            </div>
        </article>
    );

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[#fff7f4] pb-28 text-[#20110c]">
                <header className="sticky top-0 z-20 border-b border-black/10 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex h-16 w-full max-w-4xl items-center justify-between px-5">
                        <h1 className="text-2xl font-black text-[#f45108]">Ride History</h1>
                        <button className="rounded-full p-2 text-neutral-500"><Bell size={19} /></button>
                    </div>
                </header>

                <div className="mx-auto max-w-4xl space-y-7 px-5 py-6">
                    <Link href="/create-load-request" className="flex items-center justify-center gap-2 rounded-2xl bg-[#050507] px-5 py-4 text-sm font-black uppercase tracking-[0.14em] text-[#ff6b1a]">
                        <Plus size={18} /> New delivery request
                    </Link>

                    {loading ? (
                        <div className="flex min-h-[300px] items-center justify-center rounded-3xl bg-white">
                            <Loader2 className="animate-spin text-[#f45108]" size={30} />
                        </div>
                    ) : rides.length === 0 ? (
                        <section className="rounded-3xl border border-dashed border-[#f45108]/30 bg-white p-8 text-center">
                            <Package2 className="mx-auto text-[#f45108]" size={34} />
                            <h2 className="mt-4 text-2xl font-black">No rides yet</h2>
                            <p className="mt-2 text-sm text-neutral-500">Create a load request, compare bids, accept a driver, then track your ride here.</p>
                        </section>
                    ) : (
                        <>
                            {grouped.active.length ? (
                                <section>
                                    <h2 className="mb-3 text-xl font-black">Active</h2>
                                    <div className="space-y-4">{grouped.active.map(rideCard)}</div>
                                </section>
                            ) : null}
                            <section>
                                <h2 className="mb-3 text-xl font-black">History</h2>
                                <div className="space-y-4">{grouped.past.map(rideCard)}</div>
                            </section>
                        </>
                    )}
                </div>

                <nav className="fixed bottom-0 left-0 right-0 z-30 rounded-t-[28px] border-t border-black/10 bg-white/95 px-2 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur">
                    <div className="mx-auto grid w-full max-w-md grid-cols-5 gap-1">
                        {[
                            { label: "Home", icon: Home, href: "/customer" },
                            { label: "Requests", icon: Truck, href: "/create-load-request", active: true },
                            { label: "Orders", icon: Package2, href: "/customer/orders", active: true },
                            { label: "Wallet", icon: Wallet, href: "/customer/wallet" },
                            { label: "Profile", icon: User, href: "/customer/profile/settings" },
                        ].map((item) => (
                            <Link key={item.label} href={item.href} className={`flex flex-col items-center justify-center rounded-xl px-2 py-2 text-[11px] font-semibold ${item.active ? "text-[#f45108]" : "text-neutral-400"}`}>
                                <item.icon size={18} /><span className="mt-1">{item.label}</span>
                            </Link>
                        ))}
                    </div>
                </nav>
            </main>
        </RouteGuard>
    );
}
