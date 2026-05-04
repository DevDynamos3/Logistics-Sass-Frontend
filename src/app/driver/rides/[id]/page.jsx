"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CheckCircle2, ChevronLeft, Loader2, Navigation, X } from "lucide-react";
import { toast } from "react-hot-toast";
import { logisticsApi } from "@/lib/logisticsApi";
import { useDriverLocation } from "@/lib/hooks/useDriverLocation";

const DriverMap = dynamic(() => import("@/components/DriverMap"), { ssr: false });

const formatMoney = (amount, currency = "NGN") =>
    new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount || 0);

const RIDE_STATUS_LABEL = {
    AwaitingPayment: "Awaiting Payment",
    PaymentHeldInEscrow: "Payment Secured",
    InTransit: "In Transit",
    DeliveryConfirmed: "Delivered",
    Cancelled: "Cancelled",
};

export default function DriverActiveRidePage() {
    const { id } = useParams();
    const router = useRouter();
    const [ride, setRide] = useState(null);
    const [loading, setLoading] = useState(true);
    const [confirming, setConfirming] = useState(false);
    const [cancelling, setCancelling] = useState(false);

    const refresh = useCallback(async () => {
        try {
            const data = await logisticsApi.getActiveDriverRide();
            setRide(data);
        } catch (error) {
            toast.error(error.message || "Could not load active ride");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refresh();
    }, [refresh]);

    const { coords } = useDriverLocation({ enabled: !!ride });

    useEffect(() => {
        if (!ride || !coords) return;
        logisticsApi
            .updateRideLocation(ride.rideId, {
                latitude: coords.latitude,
                longitude: coords.longitude,
                address: "Live GPS",
                landmark: null,
                lga: null,
                state: null,
            })
            .catch(() => {});
    }, [ride, coords]);

    const confirmDelivery = async () => {
        if (!ride) return;
        setConfirming(true);
        try {
            await logisticsApi.confirmRideDelivery(ride.rideId);
            toast.success("Delivery confirmation sent.");
            await refresh();
        } catch (error) {
            toast.error(error.message || "Could not confirm delivery");
        } finally {
            setConfirming(false);
        }
    };

    const cancel = async () => {
        if (!ride) return;
        const reason = window.prompt("Reason for cancellation?", "DriverUnavailable");
        if (!reason) return;
        setCancelling(true);
        try {
            await logisticsApi.cancelRide(ride.rideId, reason);
            toast.success("Ride cancelled.");
            router.push("/driver");
        } catch (error) {
            toast.error(error.message || "Could not cancel ride");
        } finally {
            setCancelling(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Loader2 className="animate-spin text-[#ff6b1a]" size={28} />
            </div>
        );
    }

    if (!ride) {
        return (
            <div className="px-4 pt-6">
                <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-8 text-center">
                    <p className="text-base font-bold">No active ride</p>
                    <p className="mt-1 text-sm text-neutral-500">Accepted load offers will appear here.</p>
                    <Link
                        href="/driver/requests"
                        className="mt-4 inline-flex h-11 items-center justify-center rounded-xl bg-[#ff6b1a] px-5 text-sm font-bold text-white"
                    >
                        See incoming requests
                    </Link>
                </div>
            </div>
        );
    }

    const driverPos = coords && { latitude: coords.latitude, longitude: coords.longitude };
    const pickupPos = { latitude: ride.pickupLatitude, longitude: ride.pickupLongitude, address: ride.pickupAddress };
    const dropoffPos = { latitude: ride.dropoffLatitude, longitude: ride.dropoffLongitude, address: ride.dropoffAddress };

    return (
        <div className="space-y-4 px-4 pt-3">
            <button
                type="button"
                onClick={() => router.push("/driver")}
                className="flex items-center gap-1 text-sm font-semibold text-neutral-600 hover:text-[#ff6b1a]"
            >
                <ChevronLeft size={16} /> Back
            </button>

            <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                <DriverMap
                    latitude={driverPos?.latitude}
                    longitude={driverPos?.longitude}
                    pickup={pickupPos}
                    dropoff={dropoffPos}
                    height={260}
                />
                <div className="px-4 py-3">
                    <div className="flex items-center justify-between text-xs">
                        <span className="font-bold uppercase tracking-[0.16em] text-[#ff6b1a]">Active Ride</span>
                        <span className="rounded-full bg-orange-100 px-3 py-1 font-bold text-[#ff6b1a]">
                            {RIDE_STATUS_LABEL[ride.status] || ride.status}
                        </span>
                    </div>
                </div>
            </section>

            <section className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
                <div className="flex gap-3">
                    <div className="flex flex-col items-center pt-1">
                        <span className="h-3 w-3 rounded-full border-2 border-[#ff6b1a]" />
                        <span className="my-1 h-7 w-px bg-orange-300" />
                        <span className="h-3 w-3 rounded-full bg-red-500" />
                    </div>
                    <div className="flex-1 space-y-3">
                        <div>
                            <p className="text-xs text-neutral-500">Pickup</p>
                            <p className="text-sm font-bold text-neutral-900">{ride.pickupAddress}</p>
                        </div>
                        <div>
                            <p className="text-xs text-neutral-500">Dropoff</p>
                            <p className="text-sm font-bold text-neutral-900">{ride.dropoffAddress}</p>
                        </div>
                    </div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-3 text-sm">
                    <span className="text-neutral-500">Final price</span>
                    <span className="text-base font-black text-neutral-900">
                        {formatMoney(ride.finalPrice, ride.currency)}
                    </span>
                </div>
            </section>

            <section className="grid grid-cols-2 gap-3">
                <button
                    type="button"
                    onClick={cancel}
                    disabled={cancelling}
                    className="flex h-12 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 text-sm font-bold text-red-700 transition active:scale-[0.98] disabled:opacity-70"
                >
                    {cancelling ? <Loader2 size={16} className="animate-spin" /> : <><X size={16} /> Cancel</>}
                </button>
                <button
                    type="button"
                    onClick={confirmDelivery}
                    disabled={confirming}
                    className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#ff6b1a] text-sm font-bold text-white shadow-[0_0_20px_rgba(255,107,26,0.35)] transition hover:brightness-110 disabled:opacity-70"
                >
                    {confirming ? <Loader2 size={16} className="animate-spin" /> : <><CheckCircle2 size={16} /> Confirm delivery</>}
                </button>
            </section>

            <p className="px-1 text-center text-xs text-neutral-500">
                <Navigation size={12} className="mr-1 inline" />
                Your live GPS is published to the customer every 30 seconds while this screen is open.
            </p>
        </div>
    );
}
