"use client";

import { useEffect, useState } from "react";
import { Loader2, MapPin, RefreshCcw, Send, Truck } from "lucide-react";
import { toast } from "react-hot-toast";
import { logisticsApi } from "@/lib/logisticsApi";

const money = (value, currency = "NGN") => new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(value || 0);

export default function DriverAlertsPage() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [offers, setOffers] = useState({});
    const [busy, setBusy] = useState("");

    const load = async () => {
        try {
            setRequests(await logisticsApi.getNearbyRequests());
        } catch (error) {
            toast.error(error.message || "Could not load nearby requests");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
        const timer = window.setInterval(load, 20000);
        return () => window.clearInterval(timer);
    }, []);

    const submitOffer = async (requestId) => {
        const price = Number(offers[requestId]);
        if (!price) {
            toast.error("Enter your negotiated price.");
            return;
        }
        setBusy(requestId);
        try {
            await logisticsApi.respondToDeliveryRequest(requestId, { price, currency: "NGN" });
            toast.success("Offer sent to customer.");
            await load();
        } catch (error) {
            toast.error(error.message || "Could not submit offer");
        } finally {
            setBusy("");
        }
    };

    return (
        <div className="mx-auto max-w-5xl space-y-6">
            <section className="rounded-[32px] bg-[#111] p-6 text-white">
                <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#b7ff64]">Nearby requests</p>
                <h1 className="mt-2 text-3xl font-black tracking-tight md:text-5xl">Scan fast. Counter cleanly.</h1>
                <p className="mt-3 text-sm text-white/70">This is the polling fallback for request broadcasts. SignalR can add push updates without changing the workflow.</p>
            </section>
            <div className="flex justify-end">
                <button onClick={load} className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.12em] text-primary-700 shadow-sm dark:bg-neutral-900">
                    <RefreshCcw size={14} /> Refresh
                </button>
            </div>
            {loading ? (
                <div className="flex min-h-[260px] items-center justify-center rounded-3xl bg-white dark:bg-neutral-900">
                    <Loader2 className="animate-spin text-primary-600" size={28} />
                </div>
            ) : requests.length === 0 ? (
                <section className="rounded-3xl border border-dashed border-primary-200 bg-white p-8 text-center dark:border-neutral-800 dark:bg-neutral-900">
                    <Truck className="mx-auto text-primary-600" size={34} />
                    <h2 className="mt-4 text-2xl font-black dark:text-white">No open requests nearby</h2>
                    <p className="mt-2 text-sm text-neutral-500">Publish your location from Operations, then keep this page ready for broadcasts.</p>
                </section>
            ) : (
                <section className="grid gap-4 md:grid-cols-2">
                    {requests.map((request) => (
                        <article key={request.deliveryRequestId} className="rounded-[28px] border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-[11px] font-black uppercase tracking-[0.12em] text-neutral-400">{request.goodsType}</p>
                                    <h2 className="mt-1 text-2xl font-black text-primary-700">{money(request.proposedPrice, request.currency)}</h2>
                                </div>
                                <span className="rounded-full bg-primary-50 px-3 py-1 text-[10px] font-black uppercase tracking-[0.1em] text-primary-700">{request.responseCount || 0} offers</span>
                            </div>
                            <div className="mt-5 space-y-3 text-sm">
                                <p className="flex gap-2"><MapPin size={16} className="mt-0.5 text-primary-600" /> {request.pickupAddress}</p>
                                <p className="flex gap-2"><MapPin size={16} className="mt-0.5 text-orange-600" /> {request.dropoffAddress}</p>
                            </div>
                            <div className="mt-5 flex gap-2">
                                <input type="number" min="1" value={offers[request.deliveryRequestId] || ""} onChange={(e) => setOffers((current) => ({ ...current, [request.deliveryRequestId]: e.target.value }))} placeholder="Your price" className="h-12 min-w-0 flex-1 rounded-xl bg-neutral-50 px-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary-200 dark:bg-neutral-800" />
                                <button disabled={busy === request.deliveryRequestId} onClick={() => submitOffer(request.deliveryRequestId)} className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-600 text-white disabled:opacity-60">
                                    {busy === request.deliveryRequestId ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}
                                </button>
                            </div>
                        </article>
                    ))}
                </section>
            )}
        </div>
    );
}
