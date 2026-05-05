"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, MapPin, MessageCircle, Phone, Star, Truck, XCircle } from "lucide-react";
import { toast } from "react-hot-toast";
import RouteGuard from "@/components/RouteGuard";
import { logisticsApi, formatEnum } from "@/lib/logisticsApi";
import { useRideHub } from "@/lib/hooks/useRideHub";

const DriverMap = dynamic(() => import("@/components/DriverMap"), { ssr: false });
const money = (value, currency = "NGN") => new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(value || 0);

const activeStatuses = new Set(["awaitingPayment", "paymentHeldInEscrow", "inTransit", "AwaitingPayment", "PaymentHeldInEscrow", "InTransit"]);

export default function CustomerRidePage({ params }) {
    const rideId = params.id;
    const [ride, setRide] = useState(null);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);

    const load = useCallback(async () => {
        try {
            setRide(await logisticsApi.getRide(rideId));
        } catch (error) {
            toast.error(error.message || "Could not load ride");
        } finally {
            setLoading(false);
        }
    }, [rideId]);

    useEffect(() => {
        load();
    }, [load]);

    useRideHub({
        enabled: !!ride,
        rideId,
        handlers: {
            onDriverLocationUpdated: (payload) => {
                if (payload.rideId !== rideId) return;
                setRide((current) => current ? {
                    ...current,
                    driverLatitude: payload.latitude,
                    driverLongitude: payload.longitude,
                    driverLocationAddress: payload.address,
                } : current);
            },
            onRideCancelled: (payload) => {
                if (payload.rideId === rideId) load();
            },
            onDeliveryConfirmed: (payload) => {
                if (payload.rideId === rideId) load();
            },
            onPaymentUpdated: (payload) => {
                if (payload.rideId === rideId) load();
            },
        },
    });

    const confirm = async () => {
        setBusy(true);
        try {
            await logisticsApi.confirmRideDelivery(rideId);
            toast.success("Delivery confirmation submitted.");
            await load();
        } catch (error) {
            toast.error(error.message || "Could not confirm delivery");
        } finally {
            setBusy(false);
        }
    };

    const cancel = async () => {
        setBusy(true);
        try {
            await logisticsApi.cancelRide(rideId, "mutualAgreement");
            toast.success("Ride cancellation requested.");
            await load();
        } catch (error) {
            toast.error(error.message || "Could not cancel ride");
        } finally {
            setBusy(false);
        }
    };

    const mapPoints = useMemo(() => {
        if (!ride) return {};
        return {
            pickup: { latitude: ride.pickupLatitude, longitude: ride.pickupLongitude, address: ride.pickupAddress },
            dropoff: { latitude: ride.dropoffLatitude, longitude: ride.dropoffLongitude, address: ride.dropoffAddress },
            driverLatitude: ride.driverLatitude ?? ride.pickupLatitude,
            driverLongitude: ride.driverLongitude ?? ride.pickupLongitude,
        };
    }, [ride]);

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[#050507] pb-28 text-white">
                <div className="mx-auto max-w-5xl">
                    <header className="flex items-center justify-between px-5 py-5">
                        <Link href="/customer/orders" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white">
                            <ArrowLeft size={18} />
                        </Link>
                        <h1 className="text-2xl font-black text-[#ff6b1a]">LoadLink</h1>
                        <span className="h-11 w-11" />
                    </header>

                    {loading ? (
                        <div className="mx-5 flex min-h-[420px] items-center justify-center rounded-3xl bg-[#1f1f20]">
                            <Loader2 className="animate-spin text-[#ff6b1a]" size={30} />
                        </div>
                    ) : !ride ? (
                        <section className="mx-5 rounded-3xl border border-white/10 bg-[#1f1f20] p-8 text-center">
                            <h2 className="text-2xl font-black">Ride not found</h2>
                        </section>
                    ) : (
                        <div className="grid gap-5 px-5 lg:grid-cols-5">
                            <section className="space-y-5 lg:col-span-3">
                                <article className="overflow-hidden rounded-3xl border border-white/10 bg-[#1f1f20]">
                                    <DriverMap
                                        latitude={mapPoints.driverLatitude}
                                        longitude={mapPoints.driverLongitude}
                                        address={ride.driverLocationAddress || "Driver location"}
                                        pickup={mapPoints.pickup}
                                        dropoff={mapPoints.dropoff}
                                        height={420}
                                    />
                                    <div className="p-5">
                                        <p className="text-sm font-black uppercase tracking-[0.16em] text-[#ff6b1a]">{formatEnum(ride.status)}</p>
                                        <h2 className="mt-2 text-3xl font-black">{ride.pickupAddress?.split(",")[0]} {"->"} {ride.dropoffAddress?.split(",")[0]}</h2>
                                        <p className="mt-2 text-white/55">{money(ride.finalPrice, ride.currency)} · Payment {formatEnum(ride.paymentStatus)}</p>
                                    </div>
                                </article>

                                <article className="rounded-3xl border border-white/10 bg-[#1f1f20] p-5">
                                    <h3 className="text-xl font-black">Route</h3>
                                    <div className="mt-5 space-y-5">
                                        {[["Pickup", ride.pickupAddress, "text-blue-400"], ["Dropoff", ride.dropoffAddress, "text-[#ff6b1a]"]].map(([label, address, color]) => (
                                            <div key={label} className="flex gap-3">
                                                <MapPin className={color} size={20} />
                                                <div>
                                                    <p className="text-xs font-black uppercase tracking-[0.14em] text-white/40">{label}</p>
                                                    <p className="font-semibold">{address}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </article>
                            </section>

                            <aside className="space-y-4 lg:col-span-2">
                                <article className="rounded-3xl border border-white/10 bg-[#1f1f20] p-5">
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 text-2xl font-black text-[#ff6b1a]">
                                            {(ride.driverName || "D").charAt(0)}
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-black">{ride.driverName}</h3>
                                            <p className="flex items-center gap-1 text-white/55"><Star size={15} /> {(ride.driverAverageRating || 0).toFixed(1)} · {ride.driverCompletedJobs || 0} jobs</p>
                                        </div>
                                    </div>
                                    <p className="mt-4 flex items-center gap-2 text-white/65"><Truck size={18} /> {(ride.vehicleTypes || []).join(", ") || ride.unitName || "Assigned vehicle"}</p>
                                    <div className="mt-5 grid grid-cols-2 gap-3">
                                        <a href={ride.driverPhoneNo ? `tel:${ride.driverPhoneNo}` : "#"} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-white/10 font-bold">
                                            <Phone size={17} /> Call
                                        </a>
                                        <button className="flex h-12 items-center justify-center gap-2 rounded-xl bg-white/10 font-bold">
                                            <MessageCircle size={17} /> Chat
                                        </button>
                                    </div>
                                </article>

                                <article className="rounded-3xl border border-white/10 bg-[#1f1f20] p-5">
                                    <h3 className="text-lg font-black">Timeline</h3>
                                    <div className="mt-4 space-y-4">
                                        {[
                                            ["Accepted", true],
                                            ["Escrow funded", ride.paymentStatus === "escrowHeld" || ride.paymentStatus === "released" || ride.paymentStatus === "EscrowHeld" || ride.paymentStatus === "Released"],
                                            ["In transit", activeStatuses.has(ride.status)],
                                            ["Delivered", ride.status === "deliveryConfirmed" || ride.status === "DeliveryConfirmed"],
                                        ].map(([label, done]) => (
                                            <div key={label} className="flex items-center gap-3">
                                                <span className={`h-3 w-3 rounded-full ${done ? "bg-[#ff6b1a]" : "bg-white/20"}`} />
                                                <p className={done ? "font-bold" : "text-white/45"}>{label}</p>
                                            </div>
                                        ))}
                                    </div>
                                </article>

                                {ride.status === "awaitingPayment" || ride.status === "AwaitingPayment" ? (
                                    <Link href={`/customer/rides/${rideId}/pay`} className="block rounded-2xl bg-[#ff6b1a] px-5 py-4 text-center font-black text-white">
                                        Fund escrow
                                    </Link>
                                ) : null}
                                {ride.canReview ? (
                                    <Link href={`/customer/rate-delivery?rideId=${rideId}`} className="block rounded-2xl bg-white px-5 py-4 text-center font-black text-[#ff6b1a]">
                                        Review delivery
                                    </Link>
                                ) : null}
                                <button disabled={busy} onClick={confirm} className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-green-600 px-5 py-4 text-sm font-black uppercase tracking-[0.14em] text-white disabled:opacity-60">
                                    <CheckCircle2 size={18} /> Confirm delivery
                                </button>
                                <button disabled={busy} onClick={cancel} className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-red-500/15 px-5 py-4 text-sm font-black uppercase tracking-[0.14em] text-red-200 disabled:opacity-60">
                                    <XCircle size={18} /> Cancel ride
                                </button>
                            </aside>
                        </div>
                    )}
                </div>
            </main>
        </RouteGuard>
    );
}
