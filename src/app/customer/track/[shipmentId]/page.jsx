"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Truck } from "lucide-react";
import { toast } from "react-hot-toast";
import RouteGuard from "@/components/RouteGuard";
import { logisticsApi } from "@/lib/logisticsApi";

const guidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function CustomerTrackPage() {
    const params = useParams();
    const router = useRouter();
    const shipmentId = params?.shipmentId || "";
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                if (guidPattern.test(shipmentId)) {
                    router.replace(`/customer/rides/${shipmentId}`);
                    return;
                }

                const activeRide = await logisticsApi.getActiveCustomerRide();
                if (activeRide?.rideId) {
                    router.replace(`/customer/rides/${activeRide.rideId}`);
                    return;
                }
            } catch (error) {
                toast.error(error.message || "Could not load active ride");
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [router, shipmentId]);

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[#050507] px-5 py-5 text-white">
                <div className="mx-auto max-w-xl">
                    <Link href="/customer" className="mb-6 flex h-11 w-11 items-center justify-center rounded-full bg-white/10">
                        <ArrowLeft size={18} />
                    </Link>
                    <section className="rounded-3xl border border-white/10 bg-[#1f1f20] p-8 text-center">
                        {loading ? (
                            <Loader2 className="mx-auto animate-spin text-[#ff6b1a]" size={30} />
                        ) : (
                            <>
                                <Truck className="mx-auto text-[#ff6b1a]" size={34} />
                                <h1 className="mt-4 text-2xl font-black">No active ride to track</h1>
                                <p className="mt-2 text-sm text-white/55">Accept a driver offer and fund escrow to start tracking.</p>
                                <Link href="/customer/orders" className="mt-5 inline-flex rounded-xl bg-[#ff6b1a] px-5 py-3 font-black text-white">
                                    Open ride history
                                </Link>
                            </>
                        )}
                    </section>
                </div>
            </main>
        </RouteGuard>
    );
}
