"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
    AlertTriangle,
    AppWindow,
    ArrowLeft,
    Camera,
    Home,
    MapPin,
    Package2,
    Send,
    Truck,
    User,
} from "lucide-react";
import { toast } from "react-hot-toast";
import RouteGuard from "@/components/RouteGuard";
import { logisticsApi } from "@/lib/logisticsApi";

const ISSUE_OPTIONS = [
    { value: "damaged-item", label: "Damaged item", icon: AlertTriangle },
    { value: "missing-item", label: "Missing item", icon: Package2 },
    { value: "late-delivery", label: "Late delivery", icon: Truck },
    { value: "poor-handling", label: "Poor handling", icon: User },
    { value: "app-issue", label: "App issue", icon: AppWindow },
];

function CustomerReportIssueContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const shipmentId = searchParams.get("shipmentId") || "ORD-88291";

    const [organizations, setOrganizations] = useState([]);
    const [selectedIssue, setSelectedIssue] = useState("damaged-item");
    const [details, setDetails] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        let active = true;

        const loadContext = async () => {
            try {
                const data = await logisticsApi.getOrganizationsWithDetails();
                if (!active) return;
                setOrganizations(data);
            } catch {
                if (!active) return;
                setOrganizations([]);
            }
        };

        loadContext();

        return () => {
            active = false;
        };
    }, []);

    const organizationLabel = useMemo(() => {
        const name = organizations[0]?.name || "Fleetra Logistics";
        return `${name} • Premium Handling`;
    }, [organizations]);

    const submitReport = async () => {
        if (!selectedIssue) {
            toast.error("Please select an issue type.");
            return;
        }

        setSubmitting(true);
        try {
            await new Promise((resolve) => setTimeout(resolve, 500));
            toast.success("Report submitted. Support will follow up within 24 hours.");
            router.push(`/customer/report-issue/submitted?shipmentId=${encodeURIComponent(shipmentId)}`);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] pb-32 text-gray-900">
                <header className="fixed top-0 z-30 w-full border-b border-gray-100 bg-white/90 backdrop-blur">
                    <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-4 md:px-6">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => router.back()}
                                aria-label="Go back"
                                className="rounded-full p-2 text-green-700 transition hover:bg-green-50"
                            >
                                <ArrowLeft size={18} />
                            </button>
                            <h1 className="text-lg font-semibold tracking-tight">Report Issue</h1>
                        </div>
                        <span className="text-lg font-black tracking-tight text-green-700">FLEETRA</span>
                    </div>
                </header>

                <div className="mx-auto w-full max-w-3xl px-4 pt-24 md:px-6">
                    <section className="mb-6 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
                        <div className="mb-4 flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-700">
                                    <Truck size={26} />
                                </div>
                                <div>
                                    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-gray-500">Order Summary</p>
                                    <h2 className="text-2xl font-black tracking-tight">#{shipmentId}</h2>
                                    <p className="text-sm text-gray-500">{organizationLabel}</p>
                                </div>
                            </div>
                            <span className="rounded-full bg-green-100 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-green-700">
                                Delivered: Today
                            </span>
                        </div>
                    </section>

                    <section className="mb-8">
                        <div className="mb-4 flex items-end justify-between">
                            <h3 className="text-xl font-black tracking-tight">What went wrong?</h3>
                            <span className="text-xs font-medium text-gray-500">Select one option</span>
                        </div>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            {ISSUE_OPTIONS.map((option) => {
                                const selected = selectedIssue === option.value;
                                return (
                                    <button
                                        key={option.value}
                                        onClick={() => setSelectedIssue(option.value)}
                                        className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                                            selected
                                                ? "border-green-300 bg-green-50"
                                                : "border-transparent bg-white hover:border-green-200"
                                        } ${option.value === "app-issue" ? "md:col-span-2" : ""}`}
                                    >
                                        <div
                                            className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                                                selected ? "bg-white text-green-700" : "bg-gray-100 text-gray-600"
                                            }`}
                                        >
                                            <option.icon size={18} />
                                        </div>
                                        <span className="text-sm font-semibold">{option.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    <section className="mb-8">
                        <h3 className="mb-3 text-xl font-black tracking-tight">Additional details</h3>
                        <div className="rounded-2xl bg-white p-2">
                            <textarea
                                rows={6}
                                value={details}
                                onChange={(event) => setDetails(event.target.value)}
                                className="min-h-[160px] w-full resize-none rounded-xl border-0 bg-gray-50 p-4 text-sm outline-none ring-0 transition focus:ring-2 focus:ring-green-200"
                                placeholder="Describe the issue in detail to help our logistics team..."
                            />
                        </div>
                    </section>

                    <section className="mb-10">
                        <h3 className="mb-3 text-xl font-black tracking-tight">Evidence</h3>
                        <div className="grid grid-cols-3 gap-3">
                            <button className="col-span-2 flex aspect-video flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-white text-gray-500 transition hover:bg-gray-50">
                                <Camera size={22} />
                                <span className="mt-2 text-xs font-bold uppercase tracking-[0.1em]">Add Photo</span>
                            </button>
                            <div className="relative aspect-video overflow-hidden rounded-2xl bg-gray-200">
                                <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                                    <Package2 size={18} className="text-white/70" />
                                </div>
                            </div>
                        </div>
                    </section>

                    <button
                        onClick={submitReport}
                        disabled={submitting}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-green-700 to-green-500 py-4 text-lg font-bold text-white shadow-lg shadow-green-500/20 transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <span>{submitting ? "Submitting..." : "Submit Report"}</span>
                        <Send size={16} />
                    </button>
                    <p className="mt-3 text-center text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-500">
                        Fleetra Quality Assurance Protocol v4.2
                    </p>
                </div>

                <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-100 bg-white/90 px-2 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur md:hidden">
                    <div className="mx-auto grid w-full max-w-md grid-cols-4 gap-1">
                        {[
                            { label: "Home", icon: Home, href: "/customer" },
                            { label: "Active", icon: Truck, href: `/customer/track/${encodeURIComponent(shipmentId)}` },
                            { label: "Issues", icon: AlertTriangle, href: `/customer/report-issue?shipmentId=${encodeURIComponent(shipmentId)}`, active: true },
                            { label: "Account", icon: User, href: "/customer" },
                        ].map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={`flex flex-col items-center justify-center rounded-2xl px-2 py-2 text-[11px] font-semibold ${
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

export default function CustomerReportIssuePage() {
    return (
        <Suspense fallback={null}>
            <CustomerReportIssueContent />
        </Suspense>
    );
}
