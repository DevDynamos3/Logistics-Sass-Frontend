"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, MapPin, Navigation, Radio, RefreshCcw, Wallet } from "lucide-react";
import { toast } from "react-hot-toast";
import { logisticsApi } from "@/lib/logisticsApi";

const emptyLocation = { latitude: "", longitude: "", address: "", landmark: "", lga: "", state: "" };
const money = (value, currency = "NGN") => new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(value || 0);

export default function DriverDashboard() {
    const [location, setLocation] = useState({ ...emptyLocation });
    const [wallet, setWallet] = useState(null);
    const [nearby, setNearby] = useState([]);
    const [loading, setLoading] = useState(true);
    const [publishing, setPublishing] = useState(false);
    const [lastUpdated, setLastUpdated] = useState("");

    const load = async () => {
        try {
            const [walletData, nearbyData] = await Promise.all([
                logisticsApi.getDriverWallet().catch(() => null),
                logisticsApi.getNearbyRequests().catch(() => []),
            ]);
            setWallet(walletData);
            setNearby(nearbyData || []);
        } catch (error) {
            toast.error(error.message || "Could not load driver operations");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const captureGps = async () => {
        const position = await new Promise((resolve, reject) =>
            navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000 }),
        );
        setLocation((current) => ({
            ...current,
            latitude: position.coords.latitude.toFixed(6),
            longitude: position.coords.longitude.toFixed(6),
        }));
        toast.success("Coordinates captured.");
    };

    const publishLocation = async (event) => {
        event.preventDefault();
        setPublishing(true);
        try {
            await logisticsApi.updateDriverLocation({
                latitude: Number(location.latitude),
                longitude: Number(location.longitude),
                address: location.address,
                landmark: location.landmark || null,
                lga: location.lga || null,
                state: location.state || null,
            });
            setLastUpdated(new Date().toLocaleTimeString("en-NG", { timeStyle: "short" }));
            toast.success("Availability location published.");
            await load();
        } catch (error) {
            toast.error(error.message || "Could not publish location");
        } finally {
            setPublishing(false);
        }
    };

    return (
        <div className="mx-auto max-w-6xl space-y-6">
            <section className="rounded-[32px] bg-[#111] p-6 text-white md:p-8">
                <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                    <div>
                        <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#b7ff64]">Driver operations</p>
                        <h1 className="mt-2 text-3xl font-black tracking-tight md:text-5xl">Go online, scan requests, earn into wallet.</h1>
                        <p className="mt-3 text-sm text-white/70">Last location update: {lastUpdated || "not published this session"}</p>
                    </div>
                    <Link href="/driver/nearby-requests" className="inline-flex h-12 items-center justify-center rounded-2xl bg-[#b7ff64] px-6 text-xs font-black uppercase tracking-[0.16em] text-[#111]">
                        Open nearby requests
                    </Link>
                </div>
            </section>

            {loading ? (
                <div className="flex min-h-[240px] items-center justify-center rounded-3xl bg-white dark:bg-neutral-900">
                    <Loader2 className="animate-spin text-primary-600" size={28} />
                </div>
            ) : (
                <div className="grid gap-6 lg:grid-cols-5">
                    <section className="rounded-[28px] border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 lg:col-span-3">
                        <div className="mb-5 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Radio className="text-primary-600" />
                                <h2 className="text-xl font-black dark:text-white">Availability location</h2>
                            </div>
                            <button onClick={captureGps} className="rounded-xl bg-neutral-100 p-3 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                                <Navigation size={16} />
                            </button>
                        </div>
                        <form onSubmit={publishLocation} className="grid gap-3 md:grid-cols-2">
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
                            <button disabled={publishing} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary-600 text-xs font-black uppercase tracking-[0.14em] text-white disabled:opacity-60 md:col-span-2">
                                {publishing ? <Loader2 className="animate-spin" size={16} /> : <><CheckCircle2 size={16} /> Publish online status</>}
                            </button>
                        </form>
                    </section>

                    <aside className="space-y-4 lg:col-span-2">
                        <section className="rounded-[28px] border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                            <Wallet className="text-primary-600" />
                            <p className="mt-4 text-[11px] font-black uppercase tracking-[0.14em] text-neutral-400">Wallet balance</p>
                            <p className="mt-1 text-4xl font-black dark:text-white">{money(wallet?.balance, wallet?.currency || "NGN")}</p>
                            <Link href="/driver/wallet" className="mt-4 inline-flex text-sm font-black text-primary-700 dark:text-primary-300">Open wallet</Link>
                        </section>
                        <section className="rounded-[28px] border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                            <div className="flex items-center justify-between">
                                <h2 className="font-black dark:text-white">Nearby request count</h2>
                                <button onClick={load}><RefreshCcw size={16} /></button>
                            </div>
                            <p className="mt-3 text-5xl font-black text-primary-700">{nearby.length}</p>
                            <p className="mt-1 text-sm text-neutral-500">Polling fallback from `/api/drivers/nearby-requests`.</p>
                        </section>
                    </aside>
                </div>
            )}
        </div>
    );
}
