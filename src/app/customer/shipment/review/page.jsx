"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    ChevronRight,
    CircleCheck,
    Loader2,
    MapPin,
    Navigation,
    Package2,
    Shield,
    Truck,
    Wallet,
} from "lucide-react";
import RouteGuard from "@/components/RouteGuard";
import { logisticsApi } from "@/lib/logisticsApi";

const VEHICLES = [
    { id: "bike", name: "Motorbike", description: "Best for documents and small parcels", fee: 7500 },
    { id: "van", name: "Van", description: "Standard city delivery", fee: 15000 },
    { id: "truck", name: "Truck", description: "Heavy and bulk shipments", fee: 32000 },
];

const formatNaira = (value) =>
    new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        maximumFractionDigits: 0,
    }).format(value);

export default function ShipmentReviewPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedVehicle, setSelectedVehicle] = useState("van");
    const [organizations, setOrganizations] = useState([]);
    const [drivers, setDrivers] = useState([]);

    useEffect(() => {
        let active = true;

        const loadData = async () => {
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
                setError(loadError?.message || "Unable to load shipment review data");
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

    const routeSummary = useMemo(() => {
        const addresses = organizations.flatMap((organization) => [
            { name: organization.name, address: organization.address },
            ...(organization.units || []).map((unit) => ({
                name: unit.name,
                address: unit.address,
            })),
        ]);

        const pickup = addresses.find((item) => item.address)?.address || "Alausa Secretariat, Ikeja, Lagos";
        const dropoff =
            addresses.find((item) => item.address && item.address !== pickup)?.address || "Wuse 2 District, Abuja";

        return { pickup, dropoff };
    }, [organizations]);

    const selectedPlan = useMemo(() => VEHICLES.find((item) => item.id === selectedVehicle) || VEHICLES[1], [selectedVehicle]);
    const tax = useMemo(() => Math.round(selectedPlan.fee * 0.05), [selectedPlan.fee]);
    const insurance = 2500;
    const total = selectedPlan.fee + tax + insurance;

    const eta = useMemo(() => {
        const activeDrivers = drivers.filter((item) => item.status === "Active").length;
        if (activeDrivers >= 10) {
            return "35 mins";
        }
        if (activeDrivers >= 5) {
            return "50 mins";
        }
        return "80 mins";
    }, [drivers]);

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] pb-32 text-gray-900">
                <header className="sticky top-0 z-30 border-b border-gray-100 bg-[#f1f3ff]/90 backdrop-blur">
                    <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4 md:px-6">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => router.back()}
                                className="rounded-full p-2 text-green-700 transition hover:bg-green-50"
                                aria-label="Go back"
                            >
                                <ArrowLeft size={18} />
                            </button>
                            <h1 className="text-xl font-bold tracking-tight">Shipment Review</h1>
                        </div>
                        <nav className="hidden items-center gap-6 md:flex">
                            <Link href="/customer" className="text-sm font-medium text-gray-500 hover:text-gray-700">
                                Home
                            </Link>
                            <Link href="/customer/shipment/review" className="text-sm font-bold text-green-700">
                                Orders
                            </Link>
                            <Link href="/customer/track/SHP-9821-XL" className="text-sm font-medium text-gray-500 hover:text-gray-700">
                                Track
                            </Link>
                            <Link href="/customer" className="text-sm font-medium text-gray-500 hover:text-gray-700">
                                Account
                            </Link>
                        </nav>
                        <span className="text-lg font-black text-green-700">FLEETRA</span>
                    </div>
                </header>

                <div className="mx-auto w-full max-w-5xl px-4 pt-8 md:px-6">
                    <div className="mb-10">
                        <div className="mb-4 flex items-center justify-between">
                            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-green-700">Step 3 of 3</span>
                            <span className="text-xs font-semibold text-gray-500">Final confirmation</span>
                        </div>
                        <div className="flex h-1.5 w-full gap-1 rounded-full bg-gray-200 p-[1px]">
                            <div className="h-full w-1/3 rounded-full bg-green-600" />
                            <div className="h-full w-1/3 rounded-full bg-green-600" />
                            <div className="h-full w-1/3 rounded-full bg-green-600" />
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex min-h-[320px] items-center justify-center">
                            <Loader2 className="animate-spin text-green-700" size={30} />
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                            <section className="space-y-8 lg:col-span-7">
                                <article className="rounded-xl border border-gray-100 bg-white p-6 shadow-[0_16px_32px_rgba(20,27,43,0.04)]">
                                    <h2 className="mb-6 text-xl font-bold tracking-tight">Route Summary</h2>
                                    <div className="relative space-y-8">
                                        <div className="absolute bottom-4 left-[11px] top-4 w-0.5 border-l-2 border-dashed border-gray-300" />
                                        <div className="relative flex gap-4">
                                            <div className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-green-600">
                                                <div className="h-2 w-2 rounded-full bg-white" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-gray-500">Pickup Location</p>
                                                <p className="text-lg font-semibold">{routeSummary.pickup}</p>
                                            </div>
                                        </div>
                                        <div className="relative flex gap-4">
                                            <div className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-700">
                                                <MapPin size={14} />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-gray-500">Drop-off Location</p>
                                                <p className="text-lg font-semibold">{routeSummary.dropoff}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-8 grid grid-cols-2 gap-4 border-t border-gray-100 pt-6">
                                        <div>
                                            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-gray-500">Package Details</p>
                                            <p className="font-medium">Fragile Electronics</p>
                                            <p className="text-sm text-gray-500">Specs are estimates until shipment details endpoint is available.</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-gray-500">Timing</p>
                                            <p className="font-medium">Express Priority</p>
                                            <p className="text-sm text-gray-500">Estimated arrival window: {eta}</p>
                                        </div>
                                    </div>
                                </article>

                                <article>
                                    <h2 className="mb-4 px-1 text-xl font-bold tracking-tight">Select Vehicle Type</h2>
                                    <div className="flex gap-4 overflow-x-auto pb-4">
                                        {VEHICLES.map((vehicle) => {
                                            const active = selectedVehicle === vehicle.id;
                                            return (
                                                <button
                                                    key={vehicle.id}
                                                    onClick={() => setSelectedVehicle(vehicle.id)}
                                                    className={`min-w-[180px] rounded-2xl border-2 p-5 text-left transition ${
                                                        active
                                                            ? "border-green-600 bg-white"
                                                            : "border-transparent bg-white hover:border-green-200"
                                                    }`}
                                                >
                                                    <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-green-100 text-green-700">
                                                        <Truck size={18} />
                                                    </div>
                                                    <p className="font-bold">{vehicle.name}</p>
                                                    <p className="mb-3 mt-1 text-sm text-gray-500">{vehicle.description}</p>
                                                    <p className="text-lg font-black text-green-700">{formatNaira(vehicle.fee)}</p>
                                                    {active ? (
                                                        <div className="absolute right-0 top-0 rounded-bl-lg bg-green-700 px-2 py-1 text-white">
                                                            <CircleCheck size={12} />
                                                        </div>
                                                    ) : null}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </article>
                            </section>

                            <aside className="space-y-6 lg:col-span-5">
                                <article className="relative overflow-hidden rounded-xl bg-gradient-to-br from-green-700 to-green-500 p-8 text-white shadow-xl shadow-green-500/20">
                                    <div className="absolute -right-16 -top-16 h-32 w-32 rounded-full bg-green-200/20 blur-2xl" />
                                    <h2 className="mb-5 flex items-center gap-2 text-lg font-bold">
                                        <Wallet size={18} />
                                        Price Breakdown
                                    </h2>
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between text-sm text-white/90">
                                            <span>Delivery fee ({selectedPlan.name})</span>
                                            <span>{formatNaira(selectedPlan.fee)}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm text-white/90">
                                            <span>Service Tax (5%)</span>
                                            <span>{formatNaira(tax)}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm text-white/90">
                                            <span>Insurance Premium</span>
                                            <span>{formatNaira(insurance)}</span>
                                        </div>
                                    </div>
                                    <div className="mt-5 border-t border-white/25 pt-5">
                                        <div className="flex items-end justify-between">
                                            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/80">Total Amount</span>
                                            <span className="text-4xl font-black tracking-tight">{formatNaira(total)}</span>
                                        </div>
                                    </div>
                                </article>

                                <article className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                                    <div className="mb-5 flex items-center justify-between">
                                        <h2 className="font-bold">Payment Method</h2>
                                        <button className="text-sm font-bold text-green-700">Change</button>
                                    </div>
                                    <div className="flex items-center gap-4 rounded-xl bg-gray-50 p-4">
                                        <div className="flex h-8 w-12 items-center justify-center rounded bg-gray-900 text-[10px] font-bold italic text-white">
                                            CARD
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold">Card / Wallet</p>
                                            <p className="text-xs text-gray-500">Payment API pending for live charge authorization</p>
                                        </div>
                                        <CircleCheck className="ml-auto text-green-700" size={18} />
                                    </div>
                                </article>

                                <article className="relative h-40 overflow-hidden rounded-xl border border-gray-100 bg-gray-100">
                                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(34,197,94,0.18),_transparent_35%),linear-gradient(145deg,#eef2ff_0%,#f9fafb_100%)]" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-white/70 to-transparent" />
                                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="h-2 w-2 rounded-full bg-green-700" />
                                            <span className="text-[10px] font-bold uppercase tracking-[0.1em]">Live Traffic Optimized</span>
                                        </div>
                                        <span className="text-[10px] font-bold text-gray-600">Est. Arrival: {eta}</span>
                                    </div>
                                </article>

                                <article className="rounded-2xl border border-green-100 bg-green-50 p-4">
                                    <div className="flex items-start gap-3 text-sm text-green-900">
                                        <Shield size={16} className="mt-0.5 shrink-0" />
                                        <p>
                                            Price and route are network-assisted estimates from active Fleetra drivers and organizations.
                                            Final live quote requires shipment pricing endpoint.
                                        </p>
                                    </div>
                                </article>
                            </aside>
                        </div>
                    )}

                    {error ? <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null}
                </div>

                <div className="fixed bottom-0 left-0 w-full border-t border-gray-100 bg-white/90 px-4 pb-6 pt-4 backdrop-blur md:px-8">
                    <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4">
                        <div className="md:hidden">
                            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-gray-400">Final Total</p>
                            <p className="text-xl font-black">{formatNaira(total)}</p>
                        </div>
                        <button className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-green-700 to-green-500 px-7 py-4 text-base font-bold text-white shadow-lg shadow-green-500/30">
                            Confirm Request
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>

                <nav className="fixed bottom-0 left-0 z-40 w-full border-t border-gray-100 bg-white/90 px-4 pb-6 pt-3 backdrop-blur md:hidden">
                    <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
                        {[
                            { label: "Home", href: "/customer", icon: Navigation },
                            { label: "Orders", href: "/customer/shipment/review", icon: Package2, active: true },
                            { label: "Track", href: "/customer/track/SHP-9821-XL", icon: MapPin },
                            { label: "Account", href: "/customer", icon: Wallet },
                        ].map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={`flex flex-col items-center rounded-xl px-2 py-2 text-[10px] font-bold uppercase tracking-[0.08em] ${
                                    item.active ? "bg-green-100 text-green-700" : "text-gray-500"
                                }`}
                            >
                                <item.icon size={15} />
                                <span className="mt-1">{item.label}</span>
                            </Link>
                        ))}
                    </div>
                </nav>
            </main>
        </RouteGuard>
    );
}
