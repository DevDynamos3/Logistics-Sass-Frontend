"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Loader2, LockKeyhole, ShieldCheck } from "lucide-react";
import { toast } from "react-hot-toast";
import RouteGuard from "@/components/RouteGuard";
import { logisticsApi } from "@/lib/logisticsApi";

export default function RidePaymentPage({ params }) {
    const rideId = params.id;
    const [percentage, setPercentage] = useState(50);
    const [loading, setLoading] = useState(false);
    const [payment, setPayment] = useState(null);

    const initiate = async () => {
        setLoading(true);
        try {
            const result = await logisticsApi.payRide(rideId, percentage);
            setPayment(result);
            toast.success("Payment authorization created.");
            if (result.authorizationUrl) window.location.href = result.authorizationUrl;
        } catch (error) {
            toast.error(error.message || "Could not initiate payment");
        } finally {
            setLoading(false);
        }
    };

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_36%,#f5f7fb_100%)] px-4 py-6 text-gray-900">
                <div className="mx-auto max-w-3xl">
                    <Link href="/customer/orders" className="mb-6 flex h-11 w-11 items-center justify-center rounded-full bg-white text-green-700 shadow-sm">
                        <ArrowLeft size={18} />
                    </Link>
                    <section className="rounded-3xl bg-[#111] p-6 text-white">
                        <LockKeyhole className="text-[#b7ff64]" size={26} />
                        <h1 className="mt-4 text-3xl font-black tracking-tight md:text-5xl">Fund escrow for this ride.</h1>
                        <p className="mt-3 text-sm text-white/70">Paystack handles the card/bank handoff. Fleetra holds escrow until both customer and driver confirm delivery.</p>
                    </section>

                    <section className="mt-6 grid gap-4 md:grid-cols-2">
                        {[50, 100].map((option) => (
                            <button key={option} onClick={() => setPercentage(option)} className={`rounded-2xl border p-5 text-left shadow-sm ${percentage === option ? "border-green-600 bg-green-50" : "border-gray-100 bg-white"}`}>
                                <p className="text-4xl font-black text-green-700">{option}%</p>
                                <h2 className="mt-3 font-black">{option === 50 ? "Split escrow" : "Full escrow"}</h2>
                                <p className="mt-1 text-sm text-gray-500">{option === 50 ? "Start movement with half of the agreed fare held." : "Hold the full fare upfront for maximum certainty."}</p>
                            </button>
                        ))}
                    </section>

                    <section className="mt-6 rounded-2xl border border-green-100 bg-green-50 p-5 text-sm text-green-900">
                        <div className="flex gap-3">
                            <ShieldCheck size={18} className="mt-0.5 shrink-0" />
                            <p>Payment states move from initiated to escrow held, then released, refunded, or failed based on Paystack and delivery confirmation events.</p>
                        </div>
                    </section>

                    {payment ? (
                        <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <h2 className="font-black">Authorization ready</h2>
                            <p className="mt-2 text-sm text-gray-500">Reference: {payment.reference}</p>
                            {payment.authorizationUrl ? (
                                <a href={payment.authorizationUrl} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-black text-white">
                                    Open Paystack <ExternalLink size={16} />
                                </a>
                            ) : null}
                        </section>
                    ) : null}

                    <button onClick={initiate} disabled={loading} className="mt-6 flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-green-700 text-sm font-black uppercase tracking-[0.16em] text-white shadow-lg shadow-green-700/20 disabled:opacity-60">
                        {loading ? <Loader2 className="animate-spin" size={18} /> : "Continue to payment"}
                    </button>
                </div>
            </main>
        </RouteGuard>
    );
}
