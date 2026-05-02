"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, MapPin, XCircle } from "lucide-react";
import { toast } from "react-hot-toast";
import RouteGuard from "@/components/RouteGuard";
import { logisticsApi, formatEnum } from "@/lib/logisticsApi";

const money = (value, currency = "NGN") => new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(value || 0);

export default function CustomerRidePage({ params }) {
    const rideId = params.id;
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);

    const ride = useMemo(() => history.find((item) => item.rideId === rideId), [history, rideId]);

    const load = async () => {
        try {
            setHistory(await logisticsApi.getRideHistory());
        } catch (error) {
            toast.error(error.message || "Could not load ride");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, [rideId]);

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

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_36%,#f5f7fb_100%)] px-4 py-6 text-gray-900">
                <div className="mx-auto max-w-4xl">
                    <Link href="/customer/orders" className="mb-6 flex h-11 w-11 items-center justify-center rounded-full bg-white text-green-700 shadow-sm">
                        <ArrowLeft size={18} />
                    </Link>
                    {loading ? (
                        <div className="flex min-h-[320px] items-center justify-center rounded-2xl bg-white">
                            <Loader2 className="animate-spin text-green-700" size={28} />
                        </div>
                    ) : !ride ? (
                        <section className="rounded-2xl border border-dashed border-gray-200 bg-white p-8 text-center">
                            <h1 className="text-2xl font-black">Ride not found in your history</h1>
                            <p className="mt-2 text-sm text-gray-500">The backend exposes ride lookup through customer ride history, so this ride must belong to your session.</p>
                        </section>
                    ) : (
                        <div className="grid gap-5 lg:grid-cols-3">
                            <section className="space-y-5 lg:col-span-2">
                                <article className="rounded-3xl bg-[#111] p-6 text-white">
                                    <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#b7ff64]">{formatEnum(ride.status)}</p>
                                    <h1 className="mt-2 text-3xl font-black tracking-tight">{ride.driverName}</h1>
                                    <p className="mt-2 text-sm text-white/70">{money(ride.finalPrice, ride.currency)} | Payment {formatEnum(ride.paymentStatus)}</p>
                                </article>
                                <article className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                                    <h2 className="font-black">Route</h2>
                                    <div className="mt-5 space-y-5">
                                        {[["Pickup", ride.pickupAddress], ["Dropoff", ride.dropoffAddress]].map(([label, address]) => (
                                            <div key={label} className="flex gap-3">
                                                <MapPin className="mt-0.5 text-green-700" size={18} />
                                                <div>
                                                    <p className="text-[11px] font-black uppercase tracking-[0.12em] text-gray-400">{label}</p>
                                                    <p className="font-semibold">{address}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </article>
                            </section>
                            <aside className="space-y-4">
                                <button disabled={busy} onClick={confirm} className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-green-700 px-5 py-4 text-sm font-black uppercase tracking-[0.14em] text-white disabled:opacity-60">
                                    <CheckCircle2 size={18} /> Confirm delivery
                                </button>
                                <button disabled={busy} onClick={cancel} className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-red-50 px-5 py-4 text-sm font-black uppercase tracking-[0.14em] text-red-700 disabled:opacity-60">
                                    <XCircle size={18} /> Cancel ride
                                </button>
                                <Link href={`/customer/rides/${rideId}/pay`} className="block rounded-2xl border border-gray-100 bg-white p-5 text-center text-sm font-black text-green-700 shadow-sm">
                                    Open payment
                                </Link>
                            </aside>
                        </div>
                    )}
                </div>
            </main>
        </RouteGuard>
    );
}
