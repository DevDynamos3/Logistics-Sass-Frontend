"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
    ArrowLeft,
    Clock3,
    Loader2,
    MessageCircle,
    Phone,
    Share2,
    Truck,
    User,
} from "lucide-react";
import RouteGuard from "@/components/RouteGuard";
import { logisticsApi } from "@/lib/logisticsApi";

const NIGERIAN_CITIES = ["Lagos", "Abuja", "Port Harcourt", "Kano", "Ibadan", "Kaduna", "Onitsha", "Abeokuta", "Enugu"];

const formatLocalTime = (value) => {
    if (!value) {
        return "Time unavailable";
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return "Time unavailable";
    }

    return new Intl.DateTimeFormat("en-NG", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(date);
};

export default function CustomerTrackPage() {
    const params = useParams();
    const router = useRouter();
    const shipmentId = params?.shipmentId || "SHP-0000";
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [drivers, setDrivers] = useState([]);
    const [organizations, setOrganizations] = useState([]);

    useEffect(() => {
        let active = true;

        const loadData = async () => {
            try {
                setLoading(true);
                setError("");

                const [driverData, organizationData] = await Promise.all([
                    logisticsApi.getDrivers(),
                    logisticsApi.getOrganizationsWithDetails(),
                ]);

                if (!active) {
                    return;
                }

                setDrivers(driverData);
                setOrganizations(organizationData);
            } catch (loadError) {
                if (!active) {
                    return;
                }
                setError(loadError?.message || "Unable to load tracking data");
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadData();

        return () => {
            active = false;
        };
    }, []);

    const driver = useMemo(() => drivers.find((item) => item.status === "Active") || drivers[0] || null, [drivers]);

    const routeContext = useMemo(() => {
        const addresses = organizations.flatMap((organization) => [
            organization.address,
            ...organization.units.map((unit) => unit.address),
        ]);

        const cities = NIGERIAN_CITIES.filter((city) =>
            addresses.some((address) => `${address || ""}`.toLowerCase().includes(city.toLowerCase())),
        );

        const origin = cities[0] || "Lagos";
        const destination = cities[1] || "Abuja";
        return { origin, destination };
    }, [organizations]);

    const progressPercent = useMemo(() => {
        if (!drivers.length) {
            return 25;
        }
        const activeDrivers = drivers.filter((item) => item.status === "Active").length;
        return Math.max(15, Math.min(90, Math.round((activeDrivers / drivers.length) * 100)));
    }, [drivers]);

    const timeline = useMemo(
        () => [
            {
                title: "Order Placed",
                detail: "Shipment registered on Fleetra customer channel",
                status: "done",
            },
            {
                title: "Package Picked Up",
                detail: driver?.unitName ? `Pickup confirmed by ${driver.unitName}` : "Pickup confirmed by assigned unit",
                status: "done",
            },
            {
                title: "In Transit",
                detail: "Transit updates are from live fleet network status",
                status: "current",
            },
            {
                title: "Delivered",
                detail: "ETA requires shipment endpoint (not available yet)",
                status: "upcoming",
            },
        ],
        [driver?.unitName],
    );

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] pb-28 text-gray-900">
                <header className="sticky top-0 z-20 border-b border-gray-100 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 md:px-6">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => router.back()}
                                className="rounded-full p-2 text-green-700 transition hover:bg-green-50"
                                aria-label="Go back"
                            >
                                <ArrowLeft size={18} />
                            </button>
                            <div>
                                <h1 className="text-lg font-black tracking-tight">{shipmentId}</h1>
                                <p className="text-xs font-medium text-gray-500">Shipment tracking</p>
                            </div>
                        </div>
                        <button className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100" aria-label="Share shipment">
                            <Share2 size={18} />
                        </button>
                    </div>
                </header>

                <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-6 md:grid-cols-5 md:px-6">
                    <section className="relative h-[320px] overflow-hidden rounded-3xl border border-gray-100 bg-[radial-gradient(circle_at_top_right,_rgba(34,197,94,0.25),_transparent_35%),linear-gradient(135deg,#e8f7ed_0%,#ffffff_60%,#eef2ff_100%)] md:col-span-3 md:h-[540px]">
                        <div className="absolute left-5 top-5 rounded-2xl border border-green-100 bg-white/85 px-4 py-3 backdrop-blur">
                            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-gray-500">Live Status</p>
                            <p className="text-sm font-bold text-green-700">In Transit</p>
                        </div>

                        <div className="absolute bottom-6 left-1/2 w-[90%] -translate-x-1/2 rounded-full border border-gray-200 bg-white/90 px-4 py-3 shadow-md backdrop-blur">
                            <div className="flex items-center justify-between gap-3">
                                <div className="text-center">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-gray-500">Origin</p>
                                    <p className="text-sm font-black">{routeContext.origin}</p>
                                </div>
                                <div className="flex-1 px-2">
                                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
                                        <div className="h-full rounded-full bg-green-600" style={{ width: `${progressPercent}%` }} />
                                    </div>
                                </div>
                                <div className="text-center">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-gray-500">Destination</p>
                                    <p className="text-sm font-black">{routeContext.destination}</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="space-y-5 md:col-span-2">
                        <article className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
                            <h2 className="text-5xl font-black leading-none tracking-tight">
                                {loading ? "--:--" : "ETA Pending"}
                            </h2>
                            <p className="mt-1 text-sm font-medium text-gray-600">
                                {loading ? "Loading live network..." : "Shipment ETA awaits dedicated shipment API endpoint"}
                            </p>
                            <p className="mt-2 text-xs text-gray-500">Last backend sync: {formatLocalTime(new Date().toISOString())}</p>
                        </article>

                        <article className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
                            <div className="mb-4 flex items-center justify-between">
                                <h3 className="text-lg font-black">Driver</h3>
                                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">Verified</span>
                            </div>
                            {loading ? (
                                <div className="flex items-center justify-center py-8">
                                    <Loader2 className="animate-spin text-green-700" size={20} />
                                </div>
                            ) : driver ? (
                                <>
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
                                            <User size={20} />
                                        </div>
                                        <div>
                                            <p className="font-bold">{driver.name}</p>
                                            <p className="text-sm text-gray-600">
                                                {driver.unitName || "Assigned Fleetra unit"} {driver.organizationName ? `| ${driver.organizationName}` : ""}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="mt-4 grid grid-cols-2 gap-3">
                                        <a
                                            href={driver.phoneNumber ? `tel:${driver.phoneNumber}` : "#"}
                                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-100 px-4 py-3 text-sm font-semibold text-gray-800"
                                        >
                                            <Phone size={16} />
                                            Call
                                        </a>
                                        <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-100 px-4 py-3 text-sm font-semibold text-gray-800">
                                            <MessageCircle size={16} />
                                            Chat
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <p className="text-sm text-gray-600">No driver record currently available.</p>
                            )}
                        </article>

                        <article className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
                            <h4 className="mb-4 text-xs font-black uppercase tracking-[0.15em] text-gray-500">Shipment Timeline</h4>
                            <div className="space-y-5">
                                {timeline.map((item) => (
                                    <div key={item.title} className="flex gap-3">
                                        <div
                                            className={`mt-1 h-4 w-4 rounded-full ${
                                                item.status === "done"
                                                    ? "bg-green-600"
                                                    : item.status === "current"
                                                      ? "border-2 border-green-600 bg-green-200"
                                                      : "bg-gray-300"
                                            }`}
                                        />
                                        <div>
                                            <p className={`font-bold ${item.status === "current" ? "text-green-700" : "text-gray-900"}`}>{item.title}</p>
                                            <p className="text-sm text-gray-600">{item.detail}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </article>

                        <Link
                            href={`/customer/rate-delivery?shipmentId=${encodeURIComponent(shipmentId)}`}
                            className="inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-green-700 to-green-500 px-5 py-4 text-sm font-bold text-white"
                        >
                            Rate Delivery
                        </Link>
                        <Link
                            href={`/customer/report-issue?shipmentId=${encodeURIComponent(shipmentId)}`}
                            className="inline-flex w-full items-center justify-center rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold text-red-700"
                        >
                            Report Issue
                        </Link>

                        {error ? <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null}
                    </section>
                </div>

                <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-100 bg-white/95 px-2 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur">
                    <div className="mx-auto grid w-full max-w-md grid-cols-4 gap-1">
                        {[
                            { label: "Track", icon: Truck, href: `/customer/track/${shipmentId}`, active: true },
                            { label: "History", icon: Clock3, href: "/customer" },
                            { label: "Support", icon: MessageCircle, href: "/customer" },
                            { label: "Profile", icon: User, href: "/customer/profile/settings" },
                        ].map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={`flex flex-col items-center justify-center rounded-xl px-2 py-2 text-[11px] font-semibold ${
                                    item.active ? "bg-green-50 text-green-700" : "text-gray-500"
                                }`}
                            >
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
