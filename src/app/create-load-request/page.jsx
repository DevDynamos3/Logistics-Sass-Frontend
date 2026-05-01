"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, ImageIcon, Loader2, MapPin, Navigation, Package2, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import RouteGuard from "@/components/RouteGuard";
import { logisticsApi } from "@/lib/logisticsApi";

const emptyLocation = { latitude: "", longitude: "", address: "", landmark: "", lga: "", state: "" };

export default function CreateLoadRequest() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [pickup, setPickup] = useState({ ...emptyLocation });
    const [dropoff, setDropoff] = useState({ ...emptyLocation });
    const [goodsType, setGoodsType] = useState("");
    const [proposedPrice, setProposedPrice] = useState("");
    const [mediaUrl, setMediaUrl] = useState("");
    const [mediaType, setMediaType] = useState("image");

    const captureGps = async (setter) => {
        if (!navigator.geolocation) {
            toast.error("Location services are not available in this browser.");
            return;
        }
        const position = await new Promise((resolve, reject) =>
            navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000 }),
        );
        setter((current) => ({
            ...current,
            latitude: position.coords.latitude.toFixed(6),
            longitude: position.coords.longitude.toFixed(6),
        }));
        toast.success("Coordinates captured.");
    };

    const updateLocation = (setter, field, value) => setter((current) => ({ ...current, [field]: value }));

    const handleSubmit = async (event) => {
        event.preventDefault();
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
                proposedPrice: Number(proposedPrice),
                currency: "NGN",
                media: mediaUrl ? [{ url: mediaUrl, assetType: mediaType }] : [],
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

    const locationCard = (title, tone, value, setter) => (
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}>
                        <MapPin size={18} />
                    </div>
                    <div>
                        <h2 className="text-lg font-black">{title}</h2>
                        <p className="text-xs text-gray-500">Address plus precise coordinates</p>
                    </div>
                </div>
                <button type="button" onClick={() => captureGps(setter)} className="rounded-xl bg-gray-100 p-3 text-gray-700">
                    <Navigation size={16} />
                </button>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
                <input required value={value.address} onChange={(e) => updateLocation(setter, "address", e.target.value)} placeholder="Street address" className="h-12 rounded-xl bg-gray-50 px-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-green-200 md:col-span-2" />
                <input value={value.landmark} onChange={(e) => updateLocation(setter, "landmark", e.target.value)} placeholder="Landmark" className="h-12 rounded-xl bg-gray-50 px-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-green-200" />
                <input value={value.lga} onChange={(e) => updateLocation(setter, "lga", e.target.value)} placeholder="LGA" className="h-12 rounded-xl bg-gray-50 px-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-green-200" />
                <input value={value.state} onChange={(e) => updateLocation(setter, "state", e.target.value)} placeholder="State" className="h-12 rounded-xl bg-gray-50 px-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-green-200" />
                <input required type="number" step="any" value={value.latitude} onChange={(e) => updateLocation(setter, "latitude", e.target.value)} placeholder="Latitude" className="h-12 rounded-xl bg-gray-50 px-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-green-200" />
                <input required type="number" step="any" value={value.longitude} onChange={(e) => updateLocation(setter, "longitude", e.target.value)} placeholder="Longitude" className="h-12 rounded-xl bg-gray-50 px-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-green-200" />
            </div>
        </section>
    );

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_36%,#f5f7fb_100%)] px-4 py-6 text-gray-900">
                <div className="mx-auto max-w-5xl">
                    <header className="mb-6 flex items-center justify-between">
                        <Link href="/customer" className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-green-700 shadow-sm">
                            <ArrowLeft size={18} />
                        </Link>
                        <span className="text-sm font-black uppercase tracking-[0.2em] text-green-700">New delivery request</span>
                    </header>

                    <section className="mb-6 overflow-hidden rounded-3xl bg-[#111] p-6 text-white">
                        <div className="max-w-2xl">
                            <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#b7ff64]">Live marketplace</p>
                            <h1 className="mt-2 text-3xl font-black tracking-tight md:text-5xl">Broadcast a delivery and let nearby drivers compete.</h1>
                            <p className="mt-3 text-sm text-white/70">Media is URL-based because the backend does not expose upload. Paste an already hosted image or video link when needed.</p>
                        </div>
                    </section>

                    <form onSubmit={handleSubmit} className="grid gap-5 lg:grid-cols-5">
                        <div className="space-y-5 lg:col-span-3">
                            {locationCard("Pickup", "bg-green-100 text-green-700", pickup, setPickup)}
                            {locationCard("Dropoff", "bg-orange-100 text-orange-700", dropoff, setDropoff)}
                        </div>

                        <aside className="space-y-5 lg:col-span-2">
                            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                                <div className="mb-5 flex items-center gap-3">
                                    <Package2 className="text-green-700" size={20} />
                                    <h2 className="text-lg font-black">Goods and price</h2>
                                </div>
                                <div className="space-y-3">
                                    <input required value={goodsType} onChange={(e) => setGoodsType(e.target.value)} placeholder="Goods type" className="h-12 w-full rounded-xl bg-gray-50 px-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-green-200" />
                                    <input required type="number" min="1" value={proposedPrice} onChange={(e) => setProposedPrice(e.target.value)} placeholder="Proposed price (NGN)" className="h-12 w-full rounded-xl bg-gray-50 px-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-green-200" />
                                </div>
                            </section>

                            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                                <div className="mb-5 flex items-center gap-3">
                                    <ImageIcon className="text-green-700" size={20} />
                                    <h2 className="text-lg font-black">Media URL</h2>
                                </div>
                                <input value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} placeholder="https://..." className="h-12 w-full rounded-xl bg-gray-50 px-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-green-200" />
                                <div className="mt-3 grid grid-cols-2 gap-2">
                                    {["image", "video"].map((type) => (
                                        <button key={type} type="button" onClick={() => setMediaType(type)} className={`h-11 rounded-xl text-xs font-black uppercase tracking-[0.12em] ${mediaType === type ? "bg-green-700 text-white" : "bg-gray-100 text-gray-600"}`}>
                                            {type}
                                        </button>
                                    ))}
                                </div>
                            </section>

                            <section className="rounded-2xl border border-green-100 bg-green-50 p-5 text-sm text-green-900">
                                <div className="flex gap-3">
                                    <ShieldCheck size={18} className="mt-0.5 shrink-0" />
                                    <p>After publishing, drivers send negotiated offers. You choose one, then pay 50% or 100% into escrow before movement begins.</p>
                                </div>
                            </section>

                            <button disabled={loading} className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-green-700 text-sm font-black uppercase tracking-[0.16em] text-white shadow-lg shadow-green-700/20 disabled:opacity-60">
                                {loading ? <Loader2 className="animate-spin" size={18} /> : <>Publish <ArrowRight size={18} /></>}
                            </button>
                        </aside>
                    </form>
                </div>
            </main>
        </RouteGuard>
    );
}
