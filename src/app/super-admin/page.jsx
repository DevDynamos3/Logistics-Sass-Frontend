"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Banknote, Loader2, RefreshCcw, ShieldAlert, Truck } from "lucide-react";
import { toast } from "react-hot-toast";
import { logisticsApi, formatEnum } from "@/lib/logisticsApi";

const money = (value, currency = "NGN") => new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(value || 0);

export default function SuperAdminDashboard() {
    const [loading, setLoading] = useState(true);
    const [drivers, setDrivers] = useState([]);
    const [rides, setRides] = useState([]);
    const [payments, setPayments] = useState([]);
    const [resolutionNote, setResolutionNote] = useState("");
    const [busy, setBusy] = useState("");

    const load = async () => {
        try {
            const [driverData, rideData, paymentData] = await Promise.all([
                logisticsApi.getAdminDrivers().catch(() => []),
                logisticsApi.getAdminRides().catch(() => []),
                logisticsApi.getAdminPayments().catch(() => []),
            ]);
            setDrivers(driverData || []);
            setRides(rideData || []);
            setPayments(paymentData || []);
        } catch (error) {
            toast.error(error.message || "Could not load command center");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const stats = useMemo(
        () => ({
            onlineDrivers: drivers.filter((driver) => driver.isOnline).length,
            attentionRides: rides.filter((ride) => ride.requiresAttention).length,
            escrowHeld: payments.filter((payment) => payment.status === "escrowHeld").length,
        }),
        [drivers, payments, rides],
    );

    const resolveDispute = async (rideId) => {
        if (!resolutionNote.trim()) {
            toast.error("Add a resolution note first.");
            return;
        }
        setBusy(rideId);
        try {
            await logisticsApi.resolveRideDispute(rideId, resolutionNote);
            toast.success("Dispute resolved and escrow action recorded.");
            setResolutionNote("");
            await load();
        } catch (error) {
            toast.error(error.message || "Could not resolve dispute");
        } finally {
            setBusy("");
        }
    };

    const retryOutbox = async () => {
        setBusy("outbox");
        try {
            const result = await logisticsApi.retryOutbox(100);
            toast.success(`${result.requeuedCount || 0} outbox messages requeued.`);
        } catch (error) {
            toast.error(error.message || "Could not retry outbox");
        } finally {
            setBusy("");
        }
    };

    return (
        <div className="space-y-6">
            <section className="rounded-[32px] bg-[#111] p-6 text-white md:p-8">
                <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#b7ff64]">Platform command center</p>
                <h1 className="mt-2 text-3xl font-black tracking-tight md:text-5xl">Drivers, rides, payments, and disputes.</h1>
                <p className="mt-3 text-sm text-white/70">Only admin contracts exposed by the backend are used here.</p>
            </section>

            {loading ? (
                <div className="flex min-h-[320px] items-center justify-center rounded-3xl bg-white dark:bg-neutral-900">
                    <Loader2 className="animate-spin text-primary-600" size={34} />
                </div>
            ) : (
                <>
                    <section className="grid gap-4 md:grid-cols-3">
                        {[
                            { label: "Online drivers", value: stats.onlineDrivers, icon: Truck },
                            { label: "Rides requiring attention", value: stats.attentionRides, icon: ShieldAlert },
                            { label: "Escrow-held payments", value: stats.escrowHeld, icon: Banknote },
                        ].map((item) => (
                            <article key={item.label} className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                                <item.icon className="text-primary-600" />
                                <p className="mt-4 text-[11px] font-black uppercase tracking-[0.14em] text-neutral-400">{item.label}</p>
                                <p className="mt-1 text-4xl font-black dark:text-white">{item.value}</p>
                            </article>
                        ))}
                    </section>

                    <section className="grid gap-6 xl:grid-cols-2">
                        <article className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="text-xl font-black dark:text-white">Attention rides</h2>
                                <button onClick={load}><RefreshCcw size={16} /></button>
                            </div>
                            <div className="space-y-3">
                                {rides.filter((ride) => ride.requiresAttention).slice(0, 6).map((ride) => (
                                    <div key={ride.rideId} className="rounded-2xl bg-red-50 p-4 dark:bg-red-900/10">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="font-black dark:text-white">{ride.rideId}</p>
                                                <p className="text-xs text-neutral-500">{formatEnum(ride.status)} | {formatEnum(ride.paymentStatus)}</p>
                                            </div>
                                            <AlertTriangle className="text-red-600" size={18} />
                                        </div>
                                        <textarea value={resolutionNote} onChange={(e) => setResolutionNote(e.target.value)} placeholder="Resolution note" className="mt-3 min-h-20 w-full rounded-xl bg-white p-3 text-sm outline-none dark:bg-neutral-800" />
                                        <button disabled={busy === ride.rideId} onClick={() => resolveDispute(ride.rideId)} className="mt-3 rounded-xl bg-red-600 px-4 py-2 text-xs font-black uppercase tracking-[0.12em] text-white disabled:opacity-60">
                                            {busy === ride.rideId ? "Resolving..." : "Resolve dispute"}
                                        </button>
                                    </div>
                                ))}
                                {rides.filter((ride) => ride.requiresAttention).length === 0 ? <p className="text-sm text-neutral-500">No rides require attention.</p> : null}
                            </div>
                        </article>

                        <article className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="text-xl font-black dark:text-white">Payment audit</h2>
                                <button disabled={busy === "outbox"} onClick={retryOutbox} className="rounded-xl bg-primary-600 px-4 py-2 text-xs font-black uppercase tracking-[0.12em] text-white disabled:opacity-60">Retry outbox</button>
                            </div>
                            <div className="space-y-3">
                                {payments.slice(0, 8).map((payment) => (
                                    <div key={payment.paymentId} className="flex items-center justify-between rounded-2xl bg-neutral-50 p-4 dark:bg-neutral-800">
                                        <div>
                                            <p className="font-bold dark:text-white">{payment.paystackReference || payment.idempotencyKey}</p>
                                            <p className="text-xs text-neutral-500">{formatEnum(payment.status)} | {payment.paymentPercentage}%</p>
                                        </div>
                                        <p className="font-black text-primary-700">{money(payment.amount, payment.currency)}</p>
                                    </div>
                                ))}
                                {payments.length === 0 ? <p className="text-sm text-neutral-500">No payments returned yet.</p> : null}
                            </div>
                        </article>
                    </section>

                    <section className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-xl font-black dark:text-white">Driver operations</h2>
                            <Link href="/super-admin/drivers" className="text-sm font-black text-primary-700 dark:text-primary-300">Open drivers</Link>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="text-[10px] uppercase tracking-[0.14em] text-neutral-400">
                                    <tr><th className="py-3">Driver</th><th>Status</th><th>Org</th><th>Subscription</th></tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                                    {drivers.slice(0, 10).map((driver) => (
                                        <tr key={driver.driverId}>
                                            <td className="py-3 font-bold dark:text-white">{driver.fullName}</td>
                                            <td>{formatEnum(driver.status)} {driver.isOnline ? "(online)" : ""}</td>
                                            <td>{driver.organizationName || "Unassigned"}</td>
                                            <td>{driver.subscriptionEndsAtUtc ? new Date(driver.subscriptionEndsAtUtc).toLocaleDateString("en-NG") : "N/A"}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </>
            )}
        </div>
    );
}
