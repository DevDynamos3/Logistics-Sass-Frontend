"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronDown, Crosshair, Layers, Loader2, LocateFixed, MapPin, Menu, Navigation, Package, Route, Scale, UserCircle } from "lucide-react";
import { toast } from "react-hot-toast";
import RouteGuard from "@/components/RouteGuard";
import { logisticsApi } from "@/lib/logisticsApi";

const emptyLocation = { latitude: "", longitude: "", address: "", landmark: "", lga: "", state: "" };
const commodityTypes = ["General Goods", "Electronics", "Building Materials", "Agriculture", "Furniture", "Cold Chain"];
const vehicleTypes = ["", "SmallVan", "LargeVan", "Truck", "Flatbed", "Refrigerated", "Tanker", "BoxTruck", "PickupTruck"];

const money = (value) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value || 0);

export default function CreateLoadRequest() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [pickupMode, setPickupMode] = useState("current");
    const [pickup, setPickup] = useState({ ...emptyLocation });
    const [dropoff, setDropoff] = useState({ ...emptyLocation });
    const [estimatedWeightKg, setEstimatedWeightKg] = useState("1500");
    const [goodsType, setGoodsType] = useState("General Goods");
    const [preferredVehicleType, setPreferredVehicleType] = useState("");
    const [isFragile, setIsFragile] = useState(true);
    const [proposedPrice, setProposedPrice] = useState(45000);

    const routeLabel = useMemo(() => {
        const from = pickup.address?.split(",")[0] || (pickupMode === "current" ? "Current pickup" : "Pickup");
        const to = dropoff.address?.split(",")[0] || "Dropoff";
        return `${from} -> ${to}`;
    }, [dropoff.address, pickup.address, pickupMode]);

    const updateLocation = (setter, field, value) => setter((current) => ({ ...current, [field]: value }));

    const captureGps = async () => {
        if (!navigator.geolocation) {
            toast.error("Location services are not available in this browser.");
            return;
        }

        try {
            const position = await new Promise((resolve, reject) =>
                navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 12000 }),
            );

            setPickup((current) => ({
                ...current,
                latitude: position.coords.latitude.toFixed(6),
                longitude: position.coords.longitude.toFixed(6),
                address: current.address || "Current GPS location",
            }));
            toast.success("Pickup coordinates captured.");
        } catch (error) {
            toast.error(error?.message || "Could not capture current location.");
        }
    };

    const validateLocation = (label, value) => {
        if (!value.address.trim()) return `${label} address is required.`;
        if (!value.latitude || !value.longitude) return `${label} latitude and longitude are required.`;
        if (Number.isNaN(Number(value.latitude)) || Number.isNaN(Number(value.longitude))) return `${label} coordinates must be valid numbers.`;
        return "";
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const locationError = validateLocation("Pickup", pickup) || validateLocation("Dropoff", dropoff);
        if (locationError) {
            toast.error(locationError);
            return;
        }

        setLoading(true);
        try {
            const payload = {
                pickupLatitude: Number(pickup.latitude),
                pickupLongitude: Number(pickup.longitude),
                pickupAddress: pickup.address,
                pickupLandmark: pickup.landmark || null,
                pickupLga: pickup.lga || null,
                pickupState: pickup.state || null,
                dropoffLatitude: Number(dropoff.latitude),
                dropoffLongitude: Number(dropoff.longitude),
                dropoffAddress: dropoff.address,
                dropoffLandmark: dropoff.landmark || null,
                dropoffLga: dropoff.lga || null,
                dropoffState: dropoff.state || null,
                goodsType,
                estimatedWeightKg: estimatedWeightKg ? Number(estimatedWeightKg) : null,
                isFragile,
                preferredVehicleType: preferredVehicleType || null,
                proposedPrice: Number(proposedPrice),
                currency: "NGN",
                media: [],
            };

            const result = await logisticsApi.createDeliveryRequest(payload);
            toast.success("Request broadcast to nearby drivers.");
            router.push(`/customer/requests/${result.id}`);
        } catch (error) {
            toast.error(error.message || "Could not create delivery request");
        } finally {
            setLoading(false);
        }
    };

    const locationFields = (label, value, setter, compact = false) => (
        <section className="rounded-[22px] border border-white/10 bg-[#1f1f20] p-4">
            <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <MapPin className={label === "Pickup" ? "text-blue-400" : "text-[#ff6b1a]"} size={18} />
                    <p className="text-sm font-black text-white">{label}</p>
                </div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/40">Required</p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
                <input required value={value.address} onChange={(e) => updateLocation(setter, "address", e.target.value)} placeholder={`${label} address`} className="h-12 rounded-xl border border-white/10 bg-black/30 px-3 text-sm font-semibold text-white outline-none placeholder:text-white/35 focus:border-[#ff6b1a] sm:col-span-2" />
                {!compact ? (
                    <>
                        <input value={value.landmark} onChange={(e) => updateLocation(setter, "landmark", e.target.value)} placeholder="Landmark" className="h-12 rounded-xl border border-white/10 bg-black/30 px-3 text-sm font-semibold text-white outline-none placeholder:text-white/35 focus:border-[#ff6b1a]" />
                        <input value={value.state} onChange={(e) => updateLocation(setter, "state", e.target.value)} placeholder="State" className="h-12 rounded-xl border border-white/10 bg-black/30 px-3 text-sm font-semibold text-white outline-none placeholder:text-white/35 focus:border-[#ff6b1a]" />
                    </>
                ) : null}
                <input required type="number" step="any" value={value.latitude} onChange={(e) => updateLocation(setter, "latitude", e.target.value)} placeholder="Latitude" className="h-12 rounded-xl border border-white/10 bg-black/30 px-3 text-sm font-semibold text-white outline-none placeholder:text-white/35 focus:border-[#ff6b1a]" />
                <input required type="number" step="any" value={value.longitude} onChange={(e) => updateLocation(setter, "longitude", e.target.value)} placeholder="Longitude" className="h-12 rounded-xl border border-white/10 bg-black/30 px-3 text-sm font-semibold text-white outline-none placeholder:text-white/35 focus:border-[#ff6b1a]" />
            </div>
        </section>
    );

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[#050507] pb-28 text-white">
                <header className="sticky top-0 z-30 border-b border-white/10 bg-[#050507]/95 px-5 py-4 backdrop-blur">
                    <div className="mx-auto flex max-w-5xl items-center justify-between">
                        <Link href="/customer" className="text-white/70"><Menu size={28} /></Link>
                        <h1 className="text-3xl font-black text-[#ff6b1a]">LoadLink</h1>
                        <UserCircle className="text-white/70" size={34} />
                    </div>
                </header>

                <section className="relative mx-auto h-[360px] max-w-5xl overflow-hidden border-b border-white/10 bg-[radial-gradient(circle_at_48%_40%,rgba(255,107,26,0.22),transparent_18%),linear-gradient(135deg,#5f635b_0%,#83847b_55%,#5c6058_100%)]">
                    <div className="absolute inset-0 bg-black/20" />
                    <div className="absolute left-5 top-8 rounded-full bg-[#232325]/95 px-5 py-3 text-lg font-bold shadow-lg">
                        <span className="mr-2 inline-block h-4 w-4 rounded-full bg-[#ff6b1a]" /> 24 Drivers Nearby
                    </div>
                    <div className="absolute left-1/2 top-24 -translate-x-1/2 rounded-full bg-[#232325]/95 px-4 py-2 text-lg shadow-lg">
                        <span className="mr-2 inline-block h-3 w-3 rounded-full bg-blue-500" /> {pickup.address?.split(",")[0] || "Pickup"}
                    </div>
                    <div className="absolute left-1/2 top-40 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full border-4 border-[#111] bg-blue-500 shadow-lg">
                        <MapPin size={26} />
                    </div>
                    <div className="absolute right-5 top-8 grid gap-4">
                        <button onClick={captureGps} className="flex h-16 w-16 items-center justify-center rounded-full bg-[#202124] shadow-lg" aria-label="Use current location">
                            <LocateFixed size={28} />
                        </button>
                        <button className="flex h-16 w-16 items-center justify-center rounded-full bg-[#202124] shadow-lg" aria-label="Map layers">
                            <Layers size={28} />
                        </button>
                    </div>
                    <div className="absolute bottom-0 left-1/2 h-28 w-20 -translate-x-1/2 rounded-t-full border-r-[8px] border-dashed border-[#ff6b1a]" />
                </section>

                <form onSubmit={handleSubmit} className="relative mx-auto -mt-5 max-w-5xl rounded-t-[42px] bg-[#050507] px-5 pt-6">
                    <div className="mx-auto mb-7 h-3 w-24 rounded-full bg-white/25" />
                    <div className="mb-7">
                        <p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-[#ff6b1a]">{routeLabel}</p>
                        <h2 className="text-4xl font-black tracking-tight">New Delivery Request</h2>
                        <p className="mt-2 text-lg text-white/60">Configure your load details to get accurate bids.</p>
                    </div>

                    <section className="mb-5 grid grid-cols-2 gap-2 rounded-2xl bg-[#1f1f20] p-2">
                        {[
                            { id: "current", label: "Current location", icon: Crosshair },
                            { id: "manual", label: "Different pickup", icon: Navigation },
                        ].map((item) => (
                            <button key={item.id} type="button" onClick={() => setPickupMode(item.id)} className={`flex h-12 items-center justify-center gap-2 rounded-xl text-sm font-black ${pickupMode === item.id ? "bg-[#ff6b1a] text-white" : "text-white/55"}`}>
                                <item.icon size={16} /> {item.label}
                            </button>
                        ))}
                    </section>

                    <div className="grid gap-4 lg:grid-cols-2">
                        {pickupMode === "current" ? (
                            <section className="rounded-[22px] border border-[#ff6b1a]/30 bg-[#1f1f20] p-4">
                                <div className="mb-4 flex items-start justify-between gap-4">
                                    <div>
                                        <p className="text-sm font-black text-white">Pickup from current location</p>
                                        <p className="mt-1 text-sm text-white/50">Capture GPS, then add a readable pickup address.</p>
                                    </div>
                                    <button type="button" onClick={captureGps} className="rounded-xl bg-[#ff6b1a] p-3 text-white">
                                        <LocateFixed size={18} />
                                    </button>
                                </div>
                                <div className="grid gap-2 sm:grid-cols-2">
                                    <input required value={pickup.address} onChange={(e) => updateLocation(setPickup, "address", e.target.value)} placeholder="Pickup address" className="h-12 rounded-xl border border-white/10 bg-black/30 px-3 text-sm font-semibold text-white outline-none placeholder:text-white/35 focus:border-[#ff6b1a] sm:col-span-2" />
                                    <input required type="number" step="any" value={pickup.latitude} onChange={(e) => updateLocation(setPickup, "latitude", e.target.value)} placeholder="Latitude" className="h-12 rounded-xl border border-white/10 bg-black/30 px-3 text-sm font-semibold text-white outline-none placeholder:text-white/35 focus:border-[#ff6b1a]" />
                                    <input required type="number" step="any" value={pickup.longitude} onChange={(e) => updateLocation(setPickup, "longitude", e.target.value)} placeholder="Longitude" className="h-12 rounded-xl border border-white/10 bg-black/30 px-3 text-sm font-semibold text-white outline-none placeholder:text-white/35 focus:border-[#ff6b1a]" />
                                </div>
                            </section>
                        ) : locationFields("Pickup", pickup, setPickup, true)}
                        {locationFields("Dropoff", dropoff, setDropoff, true)}
                    </div>

                    <section className="mt-5 grid gap-4 md:grid-cols-2">
                        <label className="block">
                            <span className="mb-2 block text-lg text-white/65">Est. Weight (kg)</span>
                            <div className="flex h-20 items-center gap-3 rounded-2xl border border-white/10 bg-[#1f1f20] px-5">
                                <Scale className="text-white/45" size={28} />
                                <input required type="number" min="1" value={estimatedWeightKg} onChange={(e) => setEstimatedWeightKg(e.target.value)} className="min-w-0 flex-1 bg-transparent text-3xl font-bold outline-none" />
                            </div>
                        </label>
                        <label className="block">
                            <span className="mb-2 block text-lg text-white/65">Commodity Type</span>
                            <div className="flex h-20 items-center gap-3 rounded-2xl border border-white/10 bg-[#1f1f20] px-5">
                                <Package className="text-white/45" size={28} />
                                <select value={goodsType} onChange={(e) => setGoodsType(e.target.value)} className="min-w-0 flex-1 bg-transparent text-2xl font-bold outline-none">
                                    {commodityTypes.map((item) => <option key={item} className="bg-[#1f1f20]">{item}</option>)}
                                </select>
                                <ChevronDown className="text-white/40" size={18} />
                            </div>
                        </label>
                    </section>

                    <section className="mt-5 flex items-center justify-between rounded-[22px] border border-white/10 bg-[#1f1f20] p-5">
                        <div className="flex items-center gap-4">
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#151518] text-[#ff6b1a]">
                                <Route size={24} />
                            </div>
                            <div>
                                <p className="text-xl font-bold">Fragile Load</p>
                                <p className="text-white/55">Requires specialized handling</p>
                            </div>
                        </div>
                        <button type="button" onClick={() => setIsFragile((value) => !value)} className={`relative h-12 w-24 rounded-full transition ${isFragile ? "bg-[#ff6b1a]" : "bg-white/15"}`}>
                            <span className={`absolute top-1 h-10 w-10 rounded-full bg-white transition ${isFragile ? "right-1" : "left-1"}`} />
                        </button>
                    </section>

                    <section className="mt-5 rounded-[22px] border border-[#ff6b1a]/40 bg-[#1f1f20] p-5 shadow-[inset_6px_0_0_#ff6b1a]">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-xl text-white/60">Target Offer Price</p>
                                <p className="mt-4 text-5xl font-black tracking-wide">{money(proposedPrice)}</p>
                            </div>
                            <select value={preferredVehicleType} onChange={(e) => setPreferredVehicleType(e.target.value)} className="h-14 rounded-xl border border-white/10 bg-[#151518] px-3 text-sm font-black text-white outline-none">
                                {vehicleTypes.map((item) => <option key={item || "none"} value={item} className="bg-[#151518]">{item || "Any truck"}</option>)}
                            </select>
                        </div>
                        <input type="range" min="30000" max="60000" step="1000" value={proposedPrice} onChange={(e) => setProposedPrice(Number(e.target.value))} className="mt-8 h-2 w-full accent-[#ff6b1a]" />
                        <div className="mt-4 flex justify-between font-mono text-sm font-bold text-white/55">
                            <span>Min: N30k</span>
                            <span>Market Avg: N42k</span>
                            <span>Max: N60k</span>
                        </div>
                    </section>

                    <button disabled={loading} className="mt-6 flex h-16 w-full items-center justify-center gap-3 rounded-2xl bg-[#ff6b1a] text-lg font-black text-white shadow-[0_0_24px_rgba(255,107,26,0.35)] disabled:opacity-60">
                        {loading ? <Loader2 className="animate-spin" size={22} /> : <>Publish Request <ArrowRight size={22} /></>}
                    </button>
                </form>
            </main>
        </RouteGuard>
    );
}
