"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Check, HelpCircle, Home } from "lucide-react";
import RouteGuard from "@/components/RouteGuard";

function CustomerReportSubmittedContent() {
    const searchParams = useSearchParams();
    const shipmentId = searchParams.get("shipmentId") || "ORD-88291";

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] p-6 text-gray-900">
                <div className="pointer-events-none absolute -right-16 -top-16 h-80 w-80 rounded-full bg-green-200/30 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-16 -left-16 h-72 w-72 rounded-full bg-emerald-100/40 blur-3xl" />

                <section className="relative z-10 w-full max-w-2xl">
                    <div className="rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-sm md:p-12">
                        <div className="relative mx-auto mb-8 h-24 w-24">
                            <div className="absolute inset-0 scale-150 rounded-full bg-green-200/30 blur-2xl" />
                            <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-green-700 to-green-500 text-white shadow-lg shadow-green-500/30">
                                <Check size={44} />
                            </div>
                        </div>

                        <h1 className="text-4xl font-black tracking-tight md:text-5xl">Report Submitted</h1>
                        <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-gray-600">
                            We have received your report for <span className="font-bold text-green-700">#{shipmentId}</span>. Our support team will review it and get back to you within 24 hours.
                        </p>

                        <div className="mt-10 grid gap-3 text-left md:grid-cols-2">
                            <article className="rounded-2xl bg-gray-50 p-5">
                                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.08em] text-gray-500">Status</p>
                                <div className="flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-green-500" />
                                    <span className="text-sm font-semibold text-green-700">Processing</span>
                                </div>
                            </article>
                            <article className="rounded-2xl bg-gray-50 p-5">
                                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.08em] text-gray-500">Expected Update</p>
                                <p className="text-sm font-semibold">By tomorrow, 4:00 PM</p>
                            </article>
                        </div>

                        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                            <Link
                                href="/customer"
                                className="inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-green-700 to-green-500 px-8 py-4 text-sm font-bold text-white shadow-lg shadow-green-500/25 sm:w-auto"
                            >
                                Go to Home
                            </Link>
                            <Link
                                href={`/customer/track/${encodeURIComponent(shipmentId)}`}
                                className="inline-flex w-full items-center justify-center rounded-full bg-gray-100 px-8 py-4 text-sm font-bold text-gray-800 sm:w-auto"
                            >
                                Back to Order Details
                            </Link>
                        </div>
                    </div>

                    <div className="mt-6 text-center text-sm text-gray-600">
                        <span className="inline-flex items-center gap-2">
                            <HelpCircle size={16} className="text-green-700" />
                            Need immediate assistance?
                            <Link href="/customer/support" className="font-bold text-green-700">
                                Chat with Support
                            </Link>
                        </span>
                    </div>
                </section>

                <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-100 bg-white/90 px-2 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur md:hidden">
                    <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-1">
                        <Link href="/customer" className="flex flex-col items-center justify-center rounded-xl px-2 py-2 text-[11px] font-semibold text-gray-500">
                            <Home size={16} />
                            <span className="mt-1">Home</span>
                        </Link>
                        <button
                            onClick={() => history.back()}
                            className="flex flex-col items-center justify-center rounded-xl px-2 py-2 text-[11px] font-semibold text-gray-500"
                        >
                            <ArrowLeft size={16} />
                            <span className="mt-1">Back</span>
                        </button>
                    </div>
                </nav>
            </main>
        </RouteGuard>
    );
}

export default function CustomerReportSubmittedPage() {
    return (
        <Suspense fallback={null}>
            <CustomerReportSubmittedContent />
        </Suspense>
    );
}
