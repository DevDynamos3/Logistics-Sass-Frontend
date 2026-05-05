"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2, Send, Star } from "lucide-react";
import { toast } from "react-hot-toast";
import RouteGuard from "@/components/RouteGuard";
import { logisticsApi } from "@/lib/logisticsApi";

function CustomerRateDeliveryContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const rideId = searchParams.get("rideId");
    const [ride, setRide] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");

    useEffect(() => {
        let active = true;
        const load = async () => {
            if (!rideId) {
                setLoading(false);
                return;
            }
            try {
                const data = await logisticsApi.getRide(rideId);
                if (active) setRide(data);
            } catch (error) {
                toast.error(error.message || "Could not load ride");
            } finally {
                if (active) setLoading(false);
            }
        };
        load();
        return () => {
            active = false;
        };
    }, [rideId]);

    const submitReview = async () => {
        if (!rideId) {
            toast.error("Ride id is required.");
            return;
        }
        setSubmitting(true);
        try {
            await logisticsApi.createReview({ rideId, rating, comment: comment || null });
            toast.success("Review submitted.");
            router.push("/customer/orders");
        } catch (error) {
            toast.error(error.message || "Could not submit review");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[#050507] px-5 py-5 text-white">
                <div className="mx-auto max-w-2xl">
                    <header className="mb-6 flex items-center justify-between">
                        <Link href={rideId ? `/customer/rides/${rideId}` : "/customer/orders"} className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10">
                            <ArrowLeft size={18} />
                        </Link>
                        <h1 className="text-2xl font-black text-[#ff6b1a]">Review Delivery</h1>
                        <span className="h-11 w-11" />
                    </header>

                    {loading ? (
                        <div className="flex min-h-[360px] items-center justify-center rounded-3xl bg-[#1f1f20]">
                            <Loader2 className="animate-spin text-[#ff6b1a]" size={30} />
                        </div>
                    ) : !rideId || !ride ? (
                        <section className="rounded-3xl border border-white/10 bg-[#1f1f20] p-8 text-center">
                            <h2 className="text-2xl font-black">Ride not found</h2>
                        </section>
                    ) : ride.reviewId ? (
                        <section className="rounded-3xl border border-white/10 bg-[#1f1f20] p-8 text-center">
                            <h2 className="text-2xl font-black">Review already submitted</h2>
                            <p className="mt-2 text-white/55">{ride.reviewComment || "No comment added."}</p>
                        </section>
                    ) : !ride.canReview ? (
                        <section className="rounded-3xl border border-white/10 bg-[#1f1f20] p-8 text-center">
                            <h2 className="text-2xl font-black">Review opens after delivery is completed</h2>
                        </section>
                    ) : (
                        <section className="rounded-3xl border border-white/10 bg-[#1f1f20] p-6">
                            <p className="text-sm font-black uppercase tracking-[0.16em] text-[#ff6b1a]">{ride.pickupAddress?.split(",")[0]} {"->"} {ride.dropoffAddress?.split(",")[0]}</p>
                            <h2 className="mt-3 text-3xl font-black">{ride.driverName}</h2>
                            <p className="mt-1 text-white/55">How was your delivery experience?</p>

                            <div className="mt-8 flex justify-center gap-2">
                                {Array.from({ length: 5 }).map((_, index) => (
                                    <button key={index} type="button" onClick={() => setRating(index + 1)} className="p-1">
                                        <Star size={38} className={index < rating ? "fill-[#ff6b1a] text-[#ff6b1a]" : "text-white/25"} />
                                    </button>
                                ))}
                            </div>

                            <textarea value={comment} onChange={(event) => setComment(event.target.value)} rows={5} placeholder="Tell us more about this driver..." className="mt-8 w-full rounded-2xl border border-white/10 bg-black/30 p-4 text-white outline-none placeholder:text-white/35 focus:border-[#ff6b1a]" />

                            <button onClick={submitReview} disabled={submitting} className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#ff6b1a] font-black text-white disabled:opacity-60">
                                {submitting ? <Loader2 className="animate-spin" size={18} /> : <>Submit Review <Send size={18} /></>}
                            </button>
                        </section>
                    )}
                </div>
            </main>
        </RouteGuard>
    );
}

export default function CustomerRateDeliveryPage() {
    return (
        <Suspense fallback={null}>
            <CustomerRateDeliveryContent />
        </Suspense>
    );
}
