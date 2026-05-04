"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Award, CheckCircle2, Loader2, Star, Wallet } from "lucide-react";
import { toast } from "react-hot-toast";
import { logisticsApi } from "@/lib/logisticsApi";
import { useDriverLocation } from "@/lib/hooks/useDriverLocation";
import { useBroadcastHub } from "@/lib/hooks/useBroadcastHub";

const DriverMap = dynamic(() => import("@/components/DriverMap"), { ssr: false });

const formatMoney = (amount, currency = "NGN") =>
    new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount || 0);

const formatDate = (iso) => {
    if (!iso) return null;
    try {
        return new Date(iso).toLocaleDateString("en-NG", { year: "numeric", month: "long", day: "numeric" });
    } catch {
        return null;
    }
};

export default function DriverHomePage() {
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [toggling, setToggling] = useState(false);
    const [incomingCount, setIncomingCount] = useState(0);

    const refresh = useCallback(async () => {
        try {
            const data = await logisticsApi.getDriverHomeSummary();
            setSummary(data);
        } catch (error) {
            toast.error(error.message || "Could not load driver home");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refresh();
    }, [refresh]);

    const isOnline = !!summary?.isOnline;
    const { coords } = useDriverLocation({ enabled: isOnline });

    useBroadcastHub({
        enabled: isOnline,
        handlers: {
            onDeliveryRequestCreated: () => setIncomingCount((c) => c + 1),
            onDeliveryRequestCancelled: () => setIncomingCount((c) => Math.max(0, c - 1)),
        },
    });

    const goOnline = async () => {
        if (typeof navigator === "undefined" || !navigator.geolocation) {
            toast.error("Geolocation is not available on this device.");
            return;
        }
        setToggling(true);
        try {
            const pos = await new Promise((resolve, reject) =>
                navigator.geolocation.getCurrentPosition(resolve, reject, {
                    enableHighAccuracy: true,
                    timeout: 12000,
                }),
            );
            await logisticsApi.updateDriverLocation({
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
                address: "Live GPS",
                landmark: null,
                lga: null,
                state: null,
            });
            toast.success("You're online. Receiving live load requests.");
            await refresh();
        } catch (error) {
            toast.error(error.message || "Could not go online");
        } finally {
            setToggling(false);
        }
    };

    const goOffline = async () => {
        setToggling(true);
        try {
            await logisticsApi.goOffline();
            toast.success("You're now offline.");
            await refresh();
        } catch (error) {
            toast.error(error.message || "Could not go offline");
        } finally {
            setToggling(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Loader2 className="animate-spin text-[#ff6b1a]" size={28} />
            </div>
        );
    }

    const lat = coords?.latitude ?? summary?.lastLocation?.latitude;
    const lng = coords?.longitude ?? summary?.lastLocation?.longitude;
    const address = summary?.lastLocation?.address;
    const subscriptionEndsAt = formatDate(summary?.subscriptionEndsAtUtc);

    return (
        <div className="space-y-5 px-4 pt-5">
            <section className="rounded-full border border-neutral-200 bg-white p-1.5 shadow-sm">
                <div className="grid grid-cols-2 gap-1">
                    <button
                        type="button"
                        onClick={goOnline}
                        disabled={toggling || isOnline}
                        className={`flex h-11 items-center justify-center gap-2 rounded-full text-sm font-bold transition ${
                            isOnline ? "bg-green-700 text-white" : "text-neutral-500"
                        }`}
                    >
                        {isOnline ? <span className="h-2 w-2 rounded-full bg-green-300" /> : null}
                        Online
                    </button>
                    <button
                        type="button"
                        onClick={goOffline}
                        disabled={toggling || !isOnline}
                        className={`flex h-11 items-center justify-center rounded-full text-sm font-bold transition ${
                            !isOnline ? "bg-neutral-900 text-white" : "text-neutral-500"
                        }`}
                    >
                        Offline
                    </button>
                </div>
            </section>
            <p className="text-center text-sm text-neutral-500">
                {isOnline
                    ? `You are currently receiving live load requests${incomingCount ? ` · ${incomingCount} new` : ""}.`
                    : "Tap Online to publish your location and start receiving loads."}
            </p>

            {summary?.subscriptionActive && (
                <section className="flex items-center gap-3 rounded-2xl bg-orange-100/70 p-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#ff6b1a] text-white">
                        <Award size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-base font-bold text-neutral-900">Premium Status</p>
                        <p className="text-sm text-neutral-600">
                            {subscriptionEndsAt ? `Active until ${subscriptionEndsAt}` : "Active"}
                        </p>
                    </div>
                </section>
            )}

            {(lat != null && lng != null) && (
                <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                    <DriverMap
                        latitude={lat}
                        longitude={lng}
                        address={address}
                        height={220}
                        showPulse={isOnline}
                    />
                </section>
            )}

            <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-500">Available Balance</p>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-100 text-[#ff6b1a]">
                        <Wallet size={16} />
                    </div>
                </div>
                <p className="mt-2 text-3xl font-black tracking-tight">{formatMoney(summary?.walletBalance, summary?.currency)}</p>
                <Link
                    href="/driver/wallet"
                    className="mt-5 flex h-12 items-center justify-center gap-2 rounded-xl bg-[#ff6b1a] text-sm font-bold text-white shadow-[0_0_20px_rgba(255,107,26,0.35)] transition hover:brightness-110"
                >
                    <Wallet size={16} /> Withdraw Funds
                </Link>
            </section>

            <section className="grid grid-cols-1 gap-3">
                <div className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-green-100 text-green-700">
                        <CheckCircle2 size={20} />
                    </div>
                    <div>
                        <p className="text-xl font-black">{summary?.totalJobsCompleted ?? 0}</p>
                        <p className="text-xs text-neutral-500">Completed Loads</p>
                    </div>
                </div>
                <div className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-100 text-[#ff6b1a]">
                        <Star size={20} />
                    </div>
                    <div>
                        <p className="text-xl font-black">{(summary?.averageRating || 0).toFixed(1)}</p>
                        <p className="text-xs text-neutral-500">Driver Rating</p>
                    </div>
                </div>
            </section>
        </div>
    );
}
