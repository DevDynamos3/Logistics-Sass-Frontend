"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, Loader2, MapPin, Navigation } from "lucide-react";
import { toast } from "react-hot-toast";
import { logisticsApi } from "@/lib/logisticsApi";

const emptyLocation = { latitude: "", longitude: "", address: "", landmark: "", lga: "", state: "" };

export default function DriverActiveRidePage() {
    const { id } = useParams();
    const [location, setLocation] = useState({ ...emptyLocation });
    const [saving, setSaving] = useState(false);
    const [confirming, setConfirming] = useState(false);

    const captureGps = () => {
        navigator.geolocation.getCurrentPosition((position) => {
            setLocation((current) => ({ ...current, latitude: position.coords.latitude.toFixed(6), longitude: position.coords.longitude.toFixed(6) }));
            toast.success("Live coordinates captured.");
        });
    };

    const updateLocation = async (event) => {
        event.preventDefault();
        setSaving(true);
        try {
            await logisticsApi.updateRideLocation(id, {
                latitude: Number(location.latitude),
                longitude: Number(location.longitude),
                address: location.address,
                landmark: location.landmark || null,
                lga: location.lga || null,
                state: location.state || null,
            });
            toast.success("Ride location updated.");
        } catch (error) {
            toast.error(error.message || "Could not update ride location");
        } finally {
            setSaving(false);
        }
    };

    const confirmDelivery = async () => {
        setConfirming(true);
        try {
            await logisticsApi.confirmRideDelivery(id);
            toast.success("Delivery confirmation sent.");
        } catch (error) {
            toast.error(error.message || "Could not confirm delivery");
        } finally {
            setConfirming(false);
        }
    };

    return (
        <div className="mx-auto max-w-5xl space-y-6">
            <section className="rounded-[32px] bg-[#111] p-6 text-white md:p-8">
                <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#b7ff64]">Active ride tools</p>
                <h1 className="mt-2 break-all text-3xl font-black tracking-tight md:text-5xl">{id === "active" ? "Current ride" : id}</h1>
                <p className="mt-3 text-sm text-white/70">Update in-transit coordinates and confirm delivery through the documented ride endpoints.</p>
            </section>
            <div className="grid gap-6 lg:grid-cols-5">
                <form onSubmit={updateLocation} className="rounded-[28px] border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 lg:col-span-3">
                    <div className="mb-5 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <MapPin className="text-primary-600" />
                            <h2 className="text-xl font-black dark:text-white">Live location update</h2>
                        </div>
                        <button type="button" onClick={captureGps} className="rounded-xl bg-neutral-100 p-3 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                            <Navigation size={16} />
                        </button>
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                        {[
                            ["address", "Current address"],
                            ["landmark", "Landmark"],
                            ["lga", "LGA"],
                            ["state", "State"],
                            ["latitude", "Latitude"],
                            ["longitude", "Longitude"],
                        ].map(([field, label]) => (
                            <input key={field} required={["address", "latitude", "longitude"].includes(field)} type={["latitude", "longitude"].includes(field) ? "number" : "text"} step="any" value={location[field]} onChange={(e) => setLocation((current) => ({ ...current, [field]: e.target.value }))} placeholder={label} className="h-12 rounded-xl bg-neutral-50 px-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary-200 dark:bg-neutral-800" />
                        ))}
                    </div>
                    <button disabled={saving} className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary-600 text-xs font-black uppercase tracking-[0.14em] text-white disabled:opacity-60">
                        {saving ? <Loader2 className="animate-spin" size={16} /> : "Publish ride location"}
                    </button>
                </form>
                <aside className="rounded-[28px] border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 lg:col-span-2">
                    <CheckCircle2 className="text-primary-600" />
                    <h2 className="mt-4 text-xl font-black dark:text-white">Confirm delivery</h2>
                    <p className="mt-2 text-sm text-neutral-500">Use this after goods are handed over. Payment releases only after both sides confirm.</p>
                    <button onClick={confirmDelivery} disabled={confirming} className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#111] text-xs font-black uppercase tracking-[0.14em] text-[#b7ff64] disabled:opacity-60">
                        {confirming ? <Loader2 className="animate-spin" size={16} /> : "Confirm delivery"}
                    </button>
                </aside>
            </div>
        </div>
    );
}
