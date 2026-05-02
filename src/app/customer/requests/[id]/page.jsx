"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CircleDollarSign, Loader2, RefreshCcw, ShieldCheck, Star, Truck, XCircle } from "lucide-react";
import { toast } from "react-hot-toast";
import RouteGuard from "@/components/RouteGuard";
import { logisticsApi } from "@/lib/logisticsApi";

const money = (value, currency = "NGN") =>
    new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(value || 0);

export default function RequestOffersPage({ params }) {
    const router = useRouter();
    const requestId = params.id;
    const [responses, setResponses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [accepting, setAccepting] = useState("");
    const [cancelReason, setCancelReason] = useState("");

    const loadResponses = useCallback(async () => {
        try {
            setLoading(true);
            setResponses(await logisticsApi.getDeliveryRequestResponses(requestId));
        } catch (error) {
            toast.error(error.message || "Could not load driver offers");
        } finally {
            setLoading(false);
        }
    }, [requestId]);

    useEffect(() => {
        loadResponses();
        const timer = window.setInterval(loadResponses, 15000);
        return () => window.clearInterval(timer);
    }, [loadResponses]);

    const ranked = useMemo(
        () => [...responses].sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0) || (a.price || 0) - (b.price || 0)),
        [responses],
    );

    const accept = async (driverId) => {
        setAccepting(driverId);
        try {
            const ride = await logisticsApi.acceptDeliveryRequest(requestId, driverId);
            toast.success("Driver accepted. Escrow payment is next.");
            router.push(`/customer/rides/${ride.rideId}/pay`);
        } catch (error) {
            toast.error(error.message || "Could not accept this offer");
        } finally {
            setAccepting("");
        }
    };

    const cancel = async () => {
        if (!cancelReason.trim()) {
            toast.error("Add a cancellation reason first.");
            return;
        }
        try {
            await logisticsApi.cancelDeliveryRequest(requestId, cancelReason);
            toast.success("Request cancelled.");
            router.push("/customer");
        } catch (error) {
            toast.error(error.message || "Could not cancel request");
        }
    };

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_36%,#f5f7fb_100%)] px-4 py-6 text-gray-900">
                <div className="mx-auto max-w-5xl">
                    <header className="mb-6 flex items-center justify-between">
                        <Link href="/customer" className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-green-700 shadow-sm">
                            <ArrowLeft size={18} />
                        </Link>
                        <button onClick={loadResponses} className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.12em] text-green-700 shadow-sm">
                            <RefreshCcw size={14} />
                            Refresh
                        </button>
                    </header>

                    <section className="mb-6 rounded-3xl bg-[#111] p-6 text-white">
                        <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#b7ff64]">Open for responses</p>
                        <h1 className="mt-2 text-3xl font-black tracking-tight md:text-5xl">Compare live driver offers.</h1>
                        <p className="mt-3 max-w-2xl text-sm text-white/70">This screen uses only the response-list contract. Driver profile drill-down is a future backend enhancement.</p>
                    </section>

                    <div className="grid gap-5 lg:grid-cols-3">
                        <section className="space-y-4 lg:col-span-2">
                            {loading ? (
                                <div className="flex min-h-[260px] items-center justify-center rounded-2xl bg-white">
                                    <Loader2 className="animate-spin text-green-700" size={28} />
                                </div>
                            ) : ranked.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-green-200 bg-white p-8 text-center">
                                    <Truck className="mx-auto text-green-700" size={32} />
                                    <h2 className="mt-4 text-2xl font-black">Waiting for nearby drivers</h2>
                                    <p className="mt-2 text-sm text-gray-500">Keep this page open. We poll the backend while SignalR wiring can reconnect in production.</p>
                                </div>
                            ) : (
                                ranked.map((offer, index) => (
                                    <article key={offer.driverId} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                                        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="rounded-full bg-green-100 px-3 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-green-700">Rank {index + 1}</span>
                                                    <span className="flex items-center gap-1 text-xs font-bold text-amber-600">
                                                        <Star size={13} /> {offer.averageRating || 0}
                                                    </span>
                                                </div>
                                                <h2 className="mt-3 text-2xl font-black">{offer.driverName}</h2>
                                                <p className="text-sm text-gray-500">{offer.unitName || "Independent driver"} | {offer.totalJobsCompleted || 0} completed jobs</p>
                                                <p className="mt-2 text-xs font-semibold text-gray-500">{(offer.vehicleTypes || []).join(", ") || "Vehicle type not supplied"}</p>
                                            </div>
                                            <div className="text-left md:text-right">
                                                <p className="text-[11px] font-black uppercase tracking-[0.12em] text-gray-400">Negotiated price</p>
                                                <p className="text-3xl font-black text-green-700">{money(offer.price, offer.currency || "NGN")}</p>
                                                <button disabled={accepting === offer.driverId} onClick={() => accept(offer.driverId)} className="mt-3 inline-flex h-11 items-center justify-center rounded-xl bg-green-700 px-5 text-xs font-black uppercase tracking-[0.12em] text-white disabled:opacity-60">
                                                    {accepting === offer.driverId ? <Loader2 className="animate-spin" size={16} /> : "Accept driver"}
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                ))
                            )}
                        </section>

                        <aside className="space-y-4">
                            <section className="rounded-2xl border border-green-100 bg-green-50 p-5 text-green-900">
                                <ShieldCheck size={20} />
                                <h2 className="mt-3 font-black">Escrow follows acceptance</h2>
                                <p className="mt-2 text-sm">After accepting a driver, Fleetra asks for 50% or 100% payment into escrow. The driver is credited after both sides confirm delivery.</p>
                            </section>
                            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                                <div className="mb-3 flex items-center gap-2">
                                    <XCircle className="text-red-600" size={18} />
                                    <h2 className="font-black">Cancel request</h2>
                                </div>
                                <textarea value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} placeholder="Reason" className="min-h-24 w-full rounded-xl bg-gray-50 p-3 text-sm outline-none focus:ring-2 focus:ring-red-100" />
                                <button onClick={cancel} className="mt-3 w-full rounded-xl bg-red-50 px-4 py-3 text-xs font-black uppercase tracking-[0.12em] text-red-700">Cancel broadcast</button>
                            </section>
                            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                                <CircleDollarSign className="text-green-700" size={20} />
                                <h2 className="mt-3 font-black">Offer rules</h2>
                                <p className="mt-2 text-sm text-gray-500">Offers are ranked by rating first, then price. You can refresh at any time before accepting.</p>
                            </section>
                        </aside>
                    </div>
                </div>
            </main>
        </RouteGuard>
    );
}
