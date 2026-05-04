"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, Box, Clock, Delete, Loader2, MapPin, Send, Truck, X } from "lucide-react";
import { toast } from "react-hot-toast";
import { logisticsApi } from "@/lib/logisticsApi";
import { useBroadcastHub } from "@/lib/hooks/useBroadcastHub";

const formatMoney = (amount, currency = "NGN") =>
    new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount || 0);

const COUNTDOWN_SECONDS = 45;

function CounterOfferModal({ request, onClose, onSubmitted }) {
    const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SECONDS);
    const [amount, setAmount] = useState(String(Math.round((request?.proposedPrice ?? 0) * 1.2) || ""));
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!request) return undefined;
        setSecondsLeft(COUNTDOWN_SECONDS);
        setAmount(String(Math.round((request.proposedPrice ?? 0) * 1.2) || ""));
        const timer = setInterval(() => {
            setSecondsLeft((value) => {
                if (value <= 1) {
                    clearInterval(timer);
                    onClose("expired");
                    return 0;
                }
                return value - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [request, onClose]);

    if (!request) return null;

    const append = (chars) => setAmount((current) => `${current}${chars}`.slice(0, 9));
    const backspace = () => setAmount((current) => current.slice(0, -1));

    const submit = async () => {
        const price = Number(amount);
        if (!price || price < 1) {
            toast.error("Enter your counter-offer price.");
            return;
        }
        setSubmitting(true);
        try {
            await logisticsApi.respondToDeliveryRequest(request.deliveryRequestId, {
                price,
                currency: request.currency || "NGN",
            });
            toast.success("Counter-offer sent.");
            onSubmitted?.(request.deliveryRequestId);
        } catch (error) {
            toast.error(error.message || "Could not send offer");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-40 flex items-end sm:items-center sm:justify-center">
            <div role="presentation" onClick={() => onClose("dismiss")} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
            <div className="relative z-10 w-full max-w-md overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
                <div className="flex items-center justify-between bg-red-100 px-5 py-3 text-red-700">
                    <span className="flex items-center gap-2 text-sm font-black">
                        <Clock size={16} /> {String(secondsLeft).padStart(2, "0")}s
                    </span>
                    <span className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.16em]">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-red-600" /> Live Request
                    </span>
                </div>

                <div className="p-5">
                    <div className="rounded-2xl bg-orange-50 p-4">
                        <div className="flex items-start justify-between">
                            <div className="flex flex-1 gap-3">
                                <div className="flex flex-col items-center pt-1">
                                    <span className="h-3 w-3 rounded-full border-2 border-[#ff6b1a]" />
                                    <span className="my-1 h-6 w-px bg-orange-300" />
                                    <span className="h-3 w-3 rounded-full bg-red-500" />
                                </div>
                                <div className="flex-1 min-w-0 space-y-3 text-sm">
                                    <div>
                                        <p className="text-xs text-neutral-500">Pickup</p>
                                        <p className="font-bold text-neutral-900">{request.pickupAddress || "—"}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-neutral-500">Dropoff</p>
                                        <p className="font-bold text-neutral-900">{request.dropoffAddress || "—"}</p>
                                    </div>
                                </div>
                            </div>
                            <span className="rounded-md border border-orange-300 bg-white px-2 py-1 text-xs font-bold text-neutral-800">
                                {request.distanceKm ? `${request.distanceKm} KM` : ""}
                            </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-orange-200 pt-3 text-xs text-neutral-600">
                            <span className="flex items-center gap-1.5">
                                <Box size={14} /> {request.goodsType || "Goods"}
                            </span>
                            <span className="flex items-center gap-1.5">
                                <Truck size={14} /> {request.responseCount || 0} offers
                            </span>
                        </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between text-sm">
                        <span className="text-neutral-500">Customer Offer</span>
                        <span className="text-base font-bold text-neutral-400 line-through">
                            {formatMoney(request.proposedPrice, request.currency)}
                        </span>
                    </div>

                    <div className="mt-2 rounded-2xl border-2 border-[#ff6b1a] bg-orange-100 p-4 text-center">
                        <p className="text-xs font-black uppercase tracking-[0.16em] text-[#ff6b1a]">Your Counter-Offer</p>
                        <p className="mt-2 text-2xl font-black text-neutral-900">
                            {formatMoney(Number(amount) || 0, request.currency)}
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-2 bg-orange-50 px-5 pb-3">
                    {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((n) => (
                        <button
                            key={n}
                            type="button"
                            onClick={() => append(n)}
                            className="h-12 rounded-xl bg-white text-lg font-black shadow-sm active:scale-[0.98]"
                        >
                            {n}
                        </button>
                    ))}
                    <button
                        type="button"
                        onClick={() => append("000")}
                        className="h-12 rounded-xl bg-white text-sm font-bold text-neutral-500 shadow-sm active:scale-[0.98]"
                    >
                        000
                    </button>
                    <button
                        type="button"
                        onClick={() => append("0")}
                        className="h-12 rounded-xl bg-white text-lg font-black shadow-sm active:scale-[0.98]"
                    >
                        0
                    </button>
                    <button
                        type="button"
                        onClick={backspace}
                        aria-label="Backspace"
                        className="flex h-12 items-center justify-center rounded-xl bg-orange-100 text-[#ff6b1a] active:scale-[0.98]"
                    >
                        <Delete size={18} />
                    </button>
                </div>

                <div className="grid grid-cols-[1fr_2fr] gap-2 border-t border-neutral-200 bg-white p-4">
                    <button
                        type="button"
                        onClick={() => onClose("pass")}
                        className="flex h-12 items-center justify-center gap-1 rounded-xl bg-orange-50 text-sm font-bold text-neutral-700 transition active:scale-[0.98]"
                    >
                        <X size={16} /> Pass
                    </button>
                    <button
                        type="button"
                        onClick={submit}
                        disabled={submitting}
                        className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#ff6b1a] text-sm font-bold text-white shadow-[0_0_20px_rgba(255,107,26,0.35)] transition hover:brightness-110 disabled:opacity-70"
                    >
                        {submitting ? <Loader2 size={16} className="animate-spin" /> : <>Send counter-offer <Send size={14} /></>}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function DriverRequestsPage() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openId, setOpenId] = useState(null);

    const refresh = useCallback(async () => {
        try {
            const data = await logisticsApi.getNearbyRequests();
            setRequests(Array.isArray(data) ? data : []);
        } catch (error) {
            const message = error?.message || "";
            if (message.includes("Driver must publish a location")) {
                setRequests([]);
            } else {
                toast.error(message || "Could not load requests");
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refresh();
    }, [refresh]);

    useBroadcastHub({
        enabled: true,
        handlers: {
            onDeliveryRequestCreated: (payload) => {
                setRequests((current) => {
                    if (current.some((r) => r.deliveryRequestId === payload.deliveryRequestId)) return current;
                    return [
                        {
                            deliveryRequestId: payload.deliveryRequestId,
                            goodsType: payload.goodsType,
                            proposedPrice: payload.proposedPrice,
                            currency: payload.currency,
                            pickupAddress: payload.pickupAddress,
                            dropoffAddress: payload.dropoffAddress,
                            createdAtUtc: payload.createdAtUtc,
                            responseCount: 0,
                        },
                        ...current,
                    ];
                });
            },
            onDeliveryRequestCancelled: (payload) => {
                setRequests((current) => current.filter((r) => r.deliveryRequestId !== payload.deliveryRequestId));
                if (openId === payload.deliveryRequestId) setOpenId(null);
            },
        },
    });

    const openRequest = useMemo(() => requests.find((r) => r.deliveryRequestId === openId), [requests, openId]);

    const handleClose = (reason) => {
        if (reason === "expired") toast("Request timed out", { icon: "⏰" });
        setOpenId(null);
    };

    const handleSubmitted = (id) => {
        setRequests((current) => current.filter((r) => r.deliveryRequestId !== id));
        setOpenId(null);
    };

    return (
        <div className="space-y-4 px-4 pt-5">
            <header>
                <h1 className="text-2xl font-black tracking-tight">Incoming Requests</h1>
                <p className="text-sm text-neutral-500">Tap a request to send a counter-offer.</p>
            </header>

            {loading ? (
                <div className="flex min-h-[40vh] items-center justify-center">
                    <Loader2 className="animate-spin text-[#ff6b1a]" size={26} />
                </div>
            ) : requests.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-8 text-center">
                    <Truck className="mx-auto text-[#ff6b1a]" size={28} />
                    <p className="mt-3 text-base font-bold">No live requests in range</p>
                    <p className="mt-1 text-sm text-neutral-500">
                        Go online from the home screen so the matching service can route loads to you.
                    </p>
                </div>
            ) : (
                <ul className="space-y-3">
                    {requests.map((request) => (
                        <li key={request.deliveryRequestId}>
                            <button
                                type="button"
                                onClick={() => setOpenId(request.deliveryRequestId)}
                                className="w-full rounded-2xl border border-neutral-200 bg-white p-4 text-left shadow-sm transition active:scale-[0.99]"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0 flex-1">
                                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#ff6b1a]">{request.goodsType}</p>
                                        <p className="mt-1 truncate text-sm font-bold text-neutral-900">
                                            <MapPin size={12} className="mr-1 inline text-green-600" />
                                            {request.pickupAddress}
                                        </p>
                                        <p className="mt-0.5 truncate text-sm text-neutral-500">
                                            <MapPin size={12} className="mr-1 inline text-red-500" />
                                            {request.dropoffAddress}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-base font-black text-neutral-900">
                                            {formatMoney(request.proposedPrice, request.currency)}
                                        </p>
                                        <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#ff6b1a]">
                                            Counter <ArrowRight size={10} />
                                        </p>
                                    </div>
                                </div>
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            {openRequest && (
                <CounterOfferModal request={openRequest} onClose={handleClose} onSubmitted={handleSubmitted} />
            )}
        </div>
    );
}
