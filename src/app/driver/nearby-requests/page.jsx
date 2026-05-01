"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, MapPin, RefreshCcw, Send } from "lucide-react";
import { toast } from "react-hot-toast";
import { logisticsApi } from "@/lib/logisticsApi";

const money = (value, currency = "NGN") => new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(value || 0);

export default function NearbyRequestsPage() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [radius, setRadius] = useState(20000);

    const load = async () => {
        setLoading(true);
        try {
            setRequests(await logisticsApi.getNearbyRequests(radius));
        } catch (error) {
            toast.error(error.message || "Could not load nearby requests");
            setRequests([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    return (
        <div className="mx-auto max-w-6xl space-y-6">
            <section className="rounded-[32px] bg-[#111] p-6 text-white md:p-8">
                <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#b7ff64]">Nearby marketplace</p>
                <h1 className="mt-2 text-3xl font-black tracking-tight md:text-5xl">Open delivery requests around your last location.</h1>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <input type="number" value={radius} onChange={(e) => setRadius(e.target.value)} className="h-12 rounded-2xl bg-white/10 px-4 text-sm font-bold outline-none ring-1 ring-white/10" />
                    <button onClick={load} className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#b7ff64] px-6 text-xs font-black uppercase tracking-[0.14em] text-[#111]">
                        <RefreshCcw size={16} /> Refresh
                    </button>
                </div>
            </section>

            {loading ? (
                <div className="flex min-h-[280px] items-center justify-center rounded-3xl bg-white dark:bg-neutral-900">
                    <Loader2 className="animate-spin text-primary-600" size={30} />
                </div>
            ) : requests.length === 0 ? (
                <section className="rounded-[28px] border border-dashed border-neutral-300 bg-white p-8 text-center dark:border-neutral-800 dark:bg-neutral-900">
                    <MapPin className="mx-auto text-neutral-400" size={34} />
                    <h2 className="mt-4 text-2xl font-black dark:text-white">No requests in range</h2>
                    <p className="mt-2 text-sm text-neutral-500">Publish a fresh location or expand the radius, then scan again.</p>
                </section>
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {requests.map((request) => (
                        <article key={request.deliveryRequestId} className="rounded-[28px] border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.14em] text-primary-700">{request.goodsType}</p>
                                    <h2 className="mt-1 text-2xl font-black dark:text-white">{money(request.proposedPrice, request.currency)}</h2>
                                </div>
                                <span className="rounded-full bg-neutral-100 px-3 py-1 text-[10px] font-black text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">{request.responseCount || 0} offers</span>
                            </div>
                            <div className="mt-5 space-y-3 text-sm">
                                <p className="rounded-2xl bg-primary-50 p-3 font-semibold text-primary-900">{request.pickupAddress}</p>
                                <p className="rounded-2xl bg-neutral-50 p-3 font-semibold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">{request.dropoffAddress}</p>
                            </div>
                            <Link href={`/driver/requests/${request.deliveryRequestId}`} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-600 py-4 text-xs font-black uppercase tracking-[0.14em] text-white">
                                <Send size={16} /> Counter offer
                            </Link>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
