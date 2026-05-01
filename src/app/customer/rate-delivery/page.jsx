"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
    ArrowLeft,
    ArrowRight,
    HeartHandshake,
    Home,
    Loader2,
    MapPin,
    Package2,
    Star,
    User,
    Wallet,
} from "lucide-react";
import RouteGuard from "@/components/RouteGuard";
import { logisticsApi } from "@/lib/logisticsApi";
import { toast } from "react-hot-toast";

const formatNaira = (value) =>
    new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        maximumFractionDigits: 0,
    }).format(value || 0);

const feedbackTags = ["Fast Delivery", "Great Handling", "Professional Driver", "Clean Vehicle", "Safe Navigation"];

function CustomerRateDeliveryContent() {
    const searchParams = useSearchParams();
    const shipmentId = searchParams.get("shipmentId") || "FLT-882910";
    const [loading, setLoading] = useState(true);
    const [drivers, setDrivers] = useState([]);
    const [rating, setRating] = useState(4);
    const [selectedTags, setSelectedTags] = useState(["Great Handling"]);
    const [comment, setComment] = useState("");
    const [tip, setTip] = useState(5000);

    useEffect(() => {
        let active = true;
        const loadData = async () => {
            try {
                const data = await logisticsApi.getDrivers();
                if (!active) return;
                setDrivers(data);
            } catch (error) {
                if (!active) return;
                toast.error(error.message || "Could not load delivery context");
                setDrivers([]);
            } finally {
                if (active) setLoading(false);
            }
        };
        loadData();
        return () => {
            active = false;
        };
    }, []);

    const activeDriver = useMemo(() => drivers.find((driver) => driver.status === "Active") || drivers[0] || null, [drivers]);

    const toggleTag = (value) => {
        setSelectedTags((prev) => (prev.includes(value) ? prev.filter((tag) => tag !== value) : [...prev, value]));
    };

    const submitReview = () => {
        toast.success("Review captured. Review submission endpoint will be connected when exposed by backend.");
    };

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] pb-24 text-gray-900">
                <header className="sticky top-0 z-20 border-b border-gray-100 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex h-16 w-full max-w-4xl items-center px-4 md:px-6">
                        <Link href="/customer" className="mr-3 rounded-full p-2 text-green-700 transition hover:bg-green-50">
                            <ArrowLeft size={18} />
                        </Link>
                        <h1 className="text-lg font-bold tracking-tight text-green-700">Rate Delivery</h1>
                    </div>
                </header>

                <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 md:px-6">
                    <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-gray-500">Current Order</p>
                                <h2 className="text-2xl font-black tracking-tight">#{shipmentId}</h2>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-gray-500">Delivered</p>
                                <p className="text-sm font-semibold">Today, 2:45 PM</p>
                            </div>
                        </div>

                        <div className="mt-4 flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
                                <User size={20} />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Your Courier</p>
                                {loading ? (
                                    <div className="flex items-center gap-2 text-sm text-gray-500">
                                        <Loader2 size={14} className="animate-spin" />
                                        Loading driver...
                                    </div>
                                ) : (
                                    <p className="text-base font-bold">{activeDriver?.name || "Assigned Fleetra Driver"}</p>
                                )}
                            </div>
                            <span className="ml-auto rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                                {activeDriver?.status === "Active" ? "5.0 ★" : "4.7 ★"}
                            </span>
                        </div>
                    </section>

                    <section className="space-y-3 text-center">
                        <h3 className="text-xl font-bold tracking-tight">How was your experience?</h3>
                        <div className="flex justify-center gap-1">
                            {Array.from({ length: 5 }).map((_, index) => (
                                <button key={index} onClick={() => setRating(index + 1)} className="p-1">
                                    <Star
                                        size={34}
                                        className={index < rating ? "fill-green-500 text-green-500" : "text-gray-300"}
                                    />
                                </button>
                            ))}
                        </div>
                    </section>

                    <section className="space-y-3">
                        <p className="text-center text-sm font-bold uppercase tracking-[0.1em] text-gray-500">What went well?</p>
                        <div className="flex flex-wrap justify-center gap-2">
                            {feedbackTags.map((tag) => {
                                const selected = selectedTags.includes(tag);
                                return (
                                    <button
                                        key={tag}
                                        onClick={() => toggleTag(tag)}
                                        className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                                            selected
                                                ? "bg-green-100 text-green-700 ring-1 ring-green-300"
                                                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                        }`}
                                    >
                                        {tag}
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    <section className="space-y-2">
                        <label htmlFor="review" className="ml-1 text-sm font-bold uppercase tracking-[0.1em] text-gray-500">
                            Additional Comments
                        </label>
                        <textarea
                            id="review"
                            rows={4}
                            value={comment}
                            onChange={(event) => setComment(event.target.value)}
                            placeholder="Tell us more about your delivery..."
                            className="w-full rounded-2xl border border-gray-200 bg-gray-50 p-4 outline-none transition focus:border-green-400"
                        />
                    </section>

                    <section className="space-y-4 rounded-3xl border border-gray-100 bg-gray-50 p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <h4 className="text-base font-bold">Add a Tip</h4>
                                <p className="text-xs text-gray-500">100% of the tip goes to your courier</p>
                            </div>
                            <HeartHandshake className="text-green-700" size={22} />
                        </div>
                        <div className="grid grid-cols-4 gap-2">
                            {[2000, 5000, 10000].map((value) => (
                                <button
                                    key={value}
                                    onClick={() => setTip(value)}
                                    className={`rounded-xl py-3 text-sm font-bold transition ${
                                        tip === value
                                            ? "bg-green-600 text-white"
                                            : "border border-gray-200 bg-white text-gray-700 hover:border-green-300"
                                    }`}
                                >
                                    {formatNaira(value)}
                                </button>
                            ))}
                            <button
                                onClick={() => setTip(0)}
                                className={`rounded-xl py-3 text-sm font-bold transition ${
                                    tip === 0
                                        ? "bg-green-600 text-white"
                                        : "border border-gray-200 bg-white text-gray-700 hover:border-green-300"
                                }`}
                            >
                                Custom
                            </button>
                        </div>
                    </section>

                    <button
                        onClick={submitReview}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-green-700 to-green-500 py-4 text-lg font-black text-white shadow-lg shadow-green-500/25 transition active:scale-[0.98]"
                    >
                        Submit Review
                        <ArrowRight size={18} />
                    </button>
                </div>

                <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-100 bg-white/95 px-2 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur">
                    <div className="mx-auto grid w-full max-w-md grid-cols-5 gap-1">
                        {[
                            { label: "Home", icon: Home, href: "/customer" },
                            { label: "Track", icon: MapPin, href: `/customer/track/${shipmentId}` },
                            { label: "Orders", icon: Package2, href: "/customer/shipment/review" },
                            { label: "Wallet", icon: Wallet, href: "/customer/wallet" },
                            { label: "Profile", icon: User, href: "/customer/profile/settings" },
                        ].map((item) => (
                            <Link key={item.label} href={item.href} className="flex flex-col items-center justify-center rounded-xl px-2 py-2 text-[11px] font-semibold text-gray-500">
                                <item.icon size={16} />
                                <span className="mt-1">{item.label}</span>
                            </Link>
                        ))}
                    </div>
                </nav>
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
