"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Loader2, Search } from "lucide-react";
import { toast } from "react-hot-toast";
import { formatEnum, logisticsApi } from "@/lib/logisticsApi";

const money = (value, currency = "NGN") => new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(value || 0);

export default function AdminRidesPage() {
    const [rides, setRides] = useState([]);
    const [loading, setLoading] = useState(true);
    const [status, setStatus] = useState("");
    const [disputesOnly, setDisputesOnly] = useState(false);

    const load = async () => {
        setLoading(true);
        try {
            setRides(await logisticsApi.getAdminRides({ status, disputesOnly }));
        } catch (error) {
            toast.error(error.message || "Could not load rides");
            setRides([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const summary = useMemo(() => ({
        attention: rides.filter((ride) => ride.requiresAttention).length,
        escrow: rides.filter((ride) => ride.paymentStatus === "escrowHeld").length,
        total: rides.length,
    }), [rides]);

    return (
        <div className="space-y-6">
            <section className="rounded-[32px] bg-[#111] p-6 text-white md:p-8">
                <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#b7ff64]">Platform rides</p>
                <h1 className="mt-2 text-3xl font-black tracking-tight md:text-5xl">Ride command center.</h1>
                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl bg-white/10 p-4"><p className="text-xs text-white/60">Total</p><p className="text-3xl font-black">{summary.total}</p></div>
                    <div className="rounded-2xl bg-white/10 p-4"><p className="text-xs text-white/60">Requires attention</p><p className="text-3xl font-black text-amber-300">{summary.attention}</p></div>
                    <div className="rounded-2xl bg-white/10 p-4"><p className="text-xs text-white/60">Escrow held</p><p className="text-3xl font-black text-[#b7ff64]">{summary.escrow}</p></div>
                </div>
            </section>
            <section className="rounded-[28px] border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                <div className="mb-5 flex flex-col gap-3 md:flex-row">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
                        <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-12 w-full rounded-2xl bg-neutral-50 pl-11 pr-4 text-sm font-bold outline-none dark:bg-neutral-800">
                            <option value="">All statuses</option>
                            <option value="awaitingPayment">Awaiting payment</option>
                            <option value="paymentHeldInEscrow">Payment held in escrow</option>
                            <option value="inTransit">In transit</option>
                            <option value="deliveryConfirmed">Delivery confirmed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>
                    <label className="flex h-12 items-center gap-2 rounded-2xl bg-neutral-50 px-4 text-sm font-bold dark:bg-neutral-800">
                        <input type="checkbox" checked={disputesOnly} onChange={(e) => setDisputesOnly(e.target.checked)} />
                        Disputes only
                    </label>
                    <button onClick={load} className="h-12 rounded-2xl bg-primary-600 px-6 text-xs font-black uppercase tracking-[0.14em] text-white">Apply</button>
                </div>
                {loading ? (
                    <div className="flex min-h-[240px] items-center justify-center"><Loader2 className="animate-spin text-primary-600" size={28} /></div>
                ) : rides.length === 0 ? (
                    <p className="rounded-2xl bg-neutral-50 p-6 text-sm text-neutral-500 dark:bg-neutral-800">No rides match these filters.</p>
                ) : (
                    <div className="space-y-3">
                        {rides.map((ride) => (
                            <article key={ride.rideId} className="rounded-2xl border border-neutral-100 p-4 dark:border-neutral-800">
                                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                                    <div>
                                        <p className="text-xs font-black uppercase tracking-[0.12em] text-neutral-400">{ride.rideId}</p>
                                        <h2 className="text-lg font-black dark:text-white">{money(ride.finalPrice, ride.currency)} | {formatEnum(ride.status)}</h2>
                                        <p className="text-sm text-neutral-500">Payment: {formatEnum(ride.paymentStatus)} | Driver: {ride.driverId}</p>
                                    </div>
                                    {ride.requiresAttention && <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-black text-amber-800"><AlertTriangle size={14} /> Needs review</span>}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
