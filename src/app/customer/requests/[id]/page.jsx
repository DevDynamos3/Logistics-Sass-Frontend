"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Clock, Loader2, Menu, RefreshCcw, Send, Star, Timer, Truck, UserCircle, X } from "lucide-react";
import { toast } from "react-hot-toast";
import RouteGuard from "@/components/RouteGuard";
import { logisticsApi } from "@/lib/logisticsApi";
import { useBroadcastHub } from "@/lib/hooks/useBroadcastHub";

const money = (value, currency = "NGN") =>
    new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(value || 0);

const shortRef = (id) => (id ? `#LL-${id.slice(-4).toUpperCase()}` : "#LL");

export default function RequestOffersPage({ params }) {
    const router = useRouter();
    const requestId = params.id;
    const [request, setRequest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [busyDriverId, setBusyDriverId] = useState("");

    const loadRequest = useCallback(async () => {
        try {
            const data = await logisticsApi.getDeliveryRequest(requestId);
            setRequest(data);
        } catch (error) {
            toast.error(error.message || "Could not load driver offers");
        } finally {
            setLoading(false);
        }
    }, [requestId]);

    useEffect(() => {
        loadRequest();
        const timer = window.setInterval(loadRequest, 15000);
        return () => window.clearInterval(timer);
    }, [loadRequest]);

    useBroadcastHub({
        enabled: true,
        handlers: {
            onDriverResponseReceived: (payload) => {
                if (payload.deliveryRequestId !== requestId) return;
                loadRequest();
            },
        },
    });

    const offers = useMemo(() => {
        const list = request?.responses || [];
        return [...list].sort((a, b) => {
            const activeA = a.status === "pending" || a.status === "Pending" ? 0 : 1;
            const activeB = b.status === "pending" || b.status === "Pending" ? 0 : 1;
            return activeA - activeB || (a.price || 0) - (b.price || 0);
        });
    }, [request?.responses]);

    const routeTitle = request ? `${request.pickupAddress?.split(",")[0] || "Pickup"} -> ${request.dropoffAddress?.split(",")[0] || "Dropoff"}` : "Live offers";
    const pendingOffers = offers.filter((offer) => `${offer.status || "pending"}`.toLowerCase() === "pending");

    const accept = async (driverId) => {
        setBusyDriverId(driverId);
        try {
            const ride = await logisticsApi.acceptDeliveryRequest(requestId, driverId);
            toast.success("Driver accepted. Escrow payment is next.");
            router.push(`/customer/rides/${ride.rideId}/pay`);
        } catch (error) {
            toast.error(error.message || "Could not accept this offer");
        } finally {
            setBusyDriverId("");
        }
    };

    const reject = async (driverId) => {
        setBusyDriverId(driverId);
        try {
            await logisticsApi.rejectDeliveryRequestResponse(requestId, driverId);
            toast.success("Offer declined.");
            await loadRequest();
        } catch (error) {
            toast.error(error.message || "Could not decline this offer");
        } finally {
            setBusyDriverId("");
        }
    };

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[#fff7f4] pb-28 text-[#20110c]">
                <header className="sticky top-0 z-30 border-b border-black/10 bg-white/95 px-5 py-4 backdrop-blur">
                    <div className="mx-auto flex max-w-4xl items-center justify-between">
                        <Link href="/customer" className="text-neutral-600"><Menu size={28} /></Link>
                        <h1 className="text-2xl font-black text-[#f45108]">LoadLink</h1>
                        <UserCircle className="text-neutral-500" size={34} />
                    </div>
                </header>

                <div className="mx-auto max-w-4xl px-5 py-6">
                    <div className="mb-6 flex items-center justify-between">
                        <Link href="/create-load-request" className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#f45108] shadow-sm">
                            <ArrowLeft size={18} />
                        </Link>
                        <button onClick={loadRequest} className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.12em] text-[#f45108] shadow-sm">
                            <RefreshCcw size={14} /> Refresh
                        </button>
                    </div>

                    <section className="mb-8 border-b border-[#e8c5b6] pb-6">
                        <div className="mb-4 flex items-center justify-between gap-4">
                            <p className="flex items-center gap-2 text-lg font-black uppercase tracking-[0.18em] text-[#9a3a0b]">
                                <span className="h-3 w-3 rounded-full bg-[#ffb37c]" /> Live Negotiation
                            </p>
                            <div className="text-right text-red-700">
                                <p className="flex items-center gap-2 text-sm font-bold"><Timer size={18} /> Offers</p>
                                <p className="mt-1 rounded-xl bg-red-100 px-4 py-2 font-mono text-2xl font-black">{pendingOffers.length}</p>
                            </div>
                        </div>
                        <h2 className="text-5xl font-black tracking-tight">{loading ? "Loading..." : routeTitle}</h2>
                        <p className="mt-3 text-xl text-neutral-500">
                            {request?.estimatedWeightKg ? `${request.estimatedWeightKg}kg` : "Load"} {request?.preferredVehicleType || request?.goodsType || "General goods"} · Ref: {shortRef(requestId)}
                        </p>
                    </section>

                    {loading ? (
                        <div className="flex min-h-[340px] items-center justify-center rounded-2xl bg-white">
                            <Loader2 className="animate-spin text-[#f45108]" size={30} />
                        </div>
                    ) : offers.length === 0 ? (
                        <section className="rounded-2xl border border-dashed border-[#f45108]/30 bg-white p-8 text-center">
                            <Truck className="mx-auto text-[#f45108]" size={34} />
                            <h2 className="mt-4 text-2xl font-black">Waiting for nearby drivers</h2>
                            <p className="mt-2 text-sm text-neutral-500">New bids appear automatically while this page is open.</p>
                        </section>
                    ) : (
                        <section className="space-y-5">
                            {offers.map((offer, index) => {
                                const pending = `${offer.status || "pending"}`.toLowerCase() === "pending";
                                return (
                                    <article key={offer.driverId} className={`rounded-3xl border bg-white p-6 shadow-[0_12px_28px_rgba(80,38,18,0.10)] ${index === 0 && pending ? "border-[#f45108] shadow-[inset_6px_0_0_#f45108,0_12px_28px_rgba(80,38,18,0.10)]" : "border-[#efc9b8]"}`}>
                                        <div className="mb-5 flex items-start justify-between gap-4">
                                            <div className="flex items-center gap-4">
                                                <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-orange-100 bg-[#e8f0ee] text-xl font-black text-[#f45108]">
                                                    {(offer.driverName || "D").charAt(0)}
                                                </div>
                                                <div>
                                                    <h3 className="text-3xl font-black">{offer.driverName || "Driver"}</h3>
                                                    <p className="mt-1 flex items-center gap-2 text-neutral-500"><Truck size={17} /> {(offer.vehicleTypes || []).join(", ") || offer.unitName || "Vehicle details pending"}</p>
                                                </div>
                                            </div>
                                            <span className="flex items-center gap-1 rounded-lg bg-orange-100 px-3 py-2 text-lg font-black text-[#9a3a0b]">
                                                <Star size={18} /> {(offer.averageRating || 0).toFixed(1)}
                                            </span>
                                        </div>

                                        <div className="rounded-2xl border border-[#efc9b8] bg-[#fff1eb] p-4">
                                            <div className="grid grid-cols-2 divide-x divide-[#efc9b8]">
                                                <div>
                                                    <p className="text-lg text-neutral-500">Your Price</p>
                                                    <p className="mt-2 text-3xl font-black text-neutral-400 line-through">{money(request?.proposedPrice, request?.currency)}</p>
                                                </div>
                                                <div className="pl-6 text-right">
                                                    <p className="text-lg font-bold text-[#f45108]">Driver Bid</p>
                                                    <p className="mt-2 text-3xl font-black text-[#ff7f3f]">{money(offer.price, offer.currency)}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-5 flex items-center justify-between border-t border-[#efc9b8] pt-5">
                                            <p className="flex items-center gap-2 text-sm font-bold text-neutral-500">
                                                <Clock size={16} /> {offer.status || "pending"}
                                            </p>
                                            {pending ? (
                                                <div className="grid grid-cols-2 gap-3">
                                                    <button disabled={busyDriverId === offer.driverId} onClick={() => reject(offer.driverId)} className="flex h-12 min-w-32 items-center justify-center gap-2 rounded-xl border border-[#8d5b45] bg-white px-5 text-sm font-black disabled:opacity-60">
                                                        <X size={16} /> Decline
                                                    </button>
                                                    <button disabled={busyDriverId === offer.driverId} onClick={() => accept(offer.driverId)} className="flex h-12 min-w-40 items-center justify-center gap-2 rounded-xl bg-[#ff5a0a] px-5 text-sm font-black text-white disabled:opacity-60">
                                                        {busyDriverId === offer.driverId ? <Loader2 className="animate-spin" size={16} /> : <>Accept <Send size={16} /></>}
                                                    </button>
                                                </div>
                                            ) : null}
                                        </div>
                                    </article>
                                );
                            })}
                        </section>
                    )}
                </div>
            </main>
        </RouteGuard>
    );
}
