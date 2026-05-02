"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    Bell,
    Building2,
    CircleDot,
    CreditCard,
    Headset,
    Home,
    Loader2,
    MapPin,
    Package2,
    Plus,
    Truck,
    User,
    Wallet,
} from "lucide-react";
import RouteGuard from "@/components/RouteGuard";
import { useAuth } from "@/context/AuthContext";
import { logisticsApi } from "@/lib/logisticsApi";

const NIGERIAN_CITIES = ["Lagos", "Abuja", "Port Harcourt", "Kano", "Ibadan", "Kaduna", "Onitsha", "Enugu"];

export default function CustomerDashboardPage() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [organizations, setOrganizations] = useState([]);
    const [drivers, setDrivers] = useState([]);

    useEffect(() => {
        let active = true;

        const loadDashboard = async () => {
            try {
                setLoading(true);
                setError("");

                const [organizationData, driverData] = await Promise.all([
                    logisticsApi.getOrganizationsWithDetails(),
                    logisticsApi.getDrivers(),
                ]);

                if (!active) {
                    return;
                }

                setOrganizations(organizationData);
                setDrivers(driverData);
            } catch (loadError) {
                if (!active) {
                    return;
                }
                setError(loadError?.message || "Could not load customer dashboard data");
                setOrganizations([]);
                setDrivers([]);
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadDashboard();

        return () => {
            active = false;
        };
    }, []);

    const summary = useMemo(() => {
        const unitCount = organizations.reduce((total, organization) => total + (organization.unitsCount || 0), 0);
        const activeDrivers = drivers.filter((driver) => driver.status === "Active").length;
        const addresses = organizations.flatMap((organization) => [
            organization.address,
            ...organization.units.map((unit) => unit.address),
        ]);
        const coveredCities = NIGERIAN_CITIES.filter((city) =>
            addresses.some((address) => `${address || ""}`.toLowerCase().includes(city.toLowerCase())),
        ).length;

        return {
            organizationCount: organizations.length,
            unitCount,
            driverCount: drivers.length,
            activeDrivers,
            coveredCities,
        };
    }, [drivers, organizations]);

    const recentActivity = useMemo(() => drivers.slice(0, 3), [drivers]);

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] pb-28 text-gray-900">
                <header className="sticky top-0 z-20 border-b border-gray-100 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 md:px-6">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-sm font-black text-green-800">
                                {(user?.name || user?.email || "U").charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h1 className="text-2xl font-black tracking-tight text-green-700">Fleetra</h1>
                                <p className="text-xs font-medium text-gray-500">Customer Dashboard</p>
                            </div>
                        </div>
                        <button className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100">
                            <Bell size={20} />
                        </button>
                    </div>
                </header>

                <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 md:px-6">
                    <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-green-700 to-green-500 p-6 text-white shadow-[0_18px_50px_rgba(34,197,94,0.3)]">
                        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                            <div className="max-w-2xl">
                                <h2 className="text-3xl font-black leading-tight md:text-4xl">Logistics built for Nigerian business speed.</h2>
                                <p className="mt-3 text-sm text-green-50 md:text-base">
                                    Start a new shipment from Lagos, Abuja, Port Harcourt, and other active Fleetra corridors.
                                </p>
                            </div>
                            <Link
                                href="/create-load-request"
                                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-green-700 transition hover:bg-green-50"
                            >
                                <Plus size={16} />
                                Start New Shipment
                            </Link>
                        </div>
                        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/20 blur-2xl" />
                    </section>

                    <section className="grid gap-4 md:grid-cols-3">
                        {[
                            {
                                title: "Instant Quote",
                                subtitle: "Estimate routes with live fleet coverage.",
                                icon: CreditCard,
                                href: "/create-load-request",
                            },
                            {
                                title: "Saved Addresses",
                                subtitle: "Reuse your common pickup and drop-off points.",
                                icon: MapPin,
                                href: "/customer/addresses",
                            },
                            {
                                title: "Support",
                                subtitle: "Talk to Fleetra support for shipment help.",
                                icon: Headset,
                                href: "/customer/support",
                            },
                        ].map((item) => (
                            <Link
                                key={item.title}
                                href={item.href}
                                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-[0_8px_28px_rgba(0,0,0,0.04)] transition hover:border-green-200"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-700">
                                        <item.icon size={20} />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold">{item.title}</h3>
                                        <p className="text-sm text-gray-500">{item.subtitle}</p>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </section>

                    <section className="grid gap-6 lg:grid-cols-5">
                        <div className="space-y-4 lg:col-span-3">
                            <div className="flex items-end justify-between">
                                <h2 className="text-2xl font-black tracking-tight">Active Shipments</h2>
                                <span className="text-xs font-bold uppercase tracking-[0.12em] text-gray-500">Live Backend</span>
                            </div>
                            <article className="rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_8px_32px_rgba(0,0,0,0.04)]">
                                {loading ? (
                                    <div className="flex min-h-[220px] items-center justify-center">
                                        <Loader2 className="animate-spin text-green-700" size={24} />
                                    </div>
                                ) : (
                                    <div>
                                        <div className="mb-4 flex items-center justify-between">
                                            <span className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-gray-600">
                                                <Package2 size={12} />
                                                No shipment endpoint yet
                                            </span>
                                            <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                                                <CircleDot size={12} />
                                                API Connected
                                            </span>
                                        </div>
                                        <h3 className="text-xl font-black">Customer shipment tracking is not exposed by current API</h3>
                                        <p className="mt-2 text-sm text-gray-600">
                                            Fleetra backend currently provides organizations, units, and driver operations. Shipment history and live
                                            parcel tracking endpoints can be wired once available.
                                        </p>
                                        {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
                                        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
                                            {[
                                                { label: "Hubs", value: summary.organizationCount, icon: Building2 },
                                                { label: "Units", value: summary.unitCount, icon: MapPin },
                                                { label: "Drivers", value: summary.driverCount, icon: Truck },
                                                { label: "Cities", value: summary.coveredCities || 3, icon: Home },
                                            ].map((item) => (
                                                <div key={item.label} className="rounded-xl bg-gray-50 px-3 py-4">
                                                    <item.icon size={14} className="text-green-700" />
                                                    <p className="mt-2 text-lg font-black">{item.value}</p>
                                                    <p className="text-[11px] text-gray-500">{item.label}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </article>
                        </div>

                        <aside className="space-y-4 lg:col-span-2">
                            <h2 className="text-2xl font-black tracking-tight">Recent Activity</h2>
                            <div className="space-y-3">
                                {loading ? (
                                    <div className="rounded-2xl border border-gray-100 bg-white p-5">
                                        <Loader2 className="animate-spin text-green-700" size={18} />
                                    </div>
                                ) : recentActivity.length > 0 ? (
                                    recentActivity.map((driver) => (
                                        <article key={driver.id} className="rounded-2xl bg-gray-50 p-4">
                                            <div className="flex items-start justify-between gap-3">
                                                <h4 className="text-sm font-bold">{driver.name}</h4>
                                                <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-gray-500">
                                                    {driver.status}
                                                </span>
                                            </div>
                                            <p className="mt-1 text-sm text-gray-600">
                                                {driver.organizationName === "Unassigned"
                                                    ? "Awaiting unit assignment in Fleetra network."
                                                    : `Assigned under ${driver.organizationName}.`}
                                            </p>
                                        </article>
                                    ))
                                ) : (
                                    <article className="rounded-2xl bg-gray-50 p-4 text-sm text-gray-600">No recent network activity yet.</article>
                                )}
                            </div>

                            <article className="relative overflow-hidden rounded-2xl border border-dashed border-green-200 bg-green-50 p-5">
                                <h4 className="font-black text-green-800">Fleetra Business Plus</h4>
                                <p className="mt-1 text-sm text-green-700">
                                    Priority booking lanes for high-volume customers across major Nigerian cities.
                                </p>
                                <button className="mt-4 rounded-full bg-green-600 px-4 py-2 text-xs font-bold uppercase tracking-[0.1em] text-white">
                                    Learn More
                                </button>
                            </article>
                        </aside>
                    </section>
                </div>

                <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-100 bg-white/95 px-2 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur">
                    <div className="mx-auto grid w-full max-w-md grid-cols-5 gap-1">
                        {[
                            { label: "Home", icon: Home, href: "/customer", active: true },
                            { label: "Track", icon: MapPin, href: "/customer/track/SHP-9821-XL" },
                            { label: "Orders", icon: Package2, href: "/customer/orders" },
                            { label: "Wallet", icon: Wallet, href: "/customer/wallet" },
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
