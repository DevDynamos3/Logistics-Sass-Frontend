"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Loader2, Send } from "lucide-react";
import { toast } from "react-hot-toast";
import { logisticsApi } from "@/lib/logisticsApi";

export default function DriverRequestDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const [form, setForm] = useState({ price: "", currency: "NGN" });
    const [submitting, setSubmitting] = useState(false);

    const submit = async (event) => {
        event.preventDefault();
        setSubmitting(true);
        try {
            await logisticsApi.respondToDeliveryRequest(id, { price: Number(form.price), currency: form.currency });
            toast.success("Offer sent to customer.");
            router.push("/driver/nearby-requests");
        } catch (error) {
            toast.error(error.message || "Could not send offer");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <Link href="/driver/nearby-requests" className="text-sm font-black text-primary-700">Back to nearby requests</Link>
            <section className="rounded-[32px] bg-[#111] p-6 text-white md:p-8">
                <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#b7ff64]">Delivery request</p>
                <h1 className="mt-2 break-all text-3xl font-black tracking-tight">{id}</h1>
                <p className="mt-3 text-sm text-white/70">Submit the exact negotiated price. The backend accepts only price and currency for this response.</p>
            </section>
            <form onSubmit={submit} className="rounded-[28px] border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                <div className="grid gap-3 sm:grid-cols-3">
                    <input required type="number" min="1" value={form.price} onChange={(e) => setForm((current) => ({ ...current, price: e.target.value }))} placeholder="Offer amount" className="h-14 rounded-2xl bg-neutral-50 px-4 text-sm font-bold outline-none focus:ring-2 focus:ring-primary-200 dark:bg-neutral-800 sm:col-span-2" />
                    <select value={form.currency} onChange={(e) => setForm((current) => ({ ...current, currency: e.target.value }))} className="h-14 rounded-2xl bg-neutral-50 px-4 text-sm font-bold outline-none focus:ring-2 focus:ring-primary-200 dark:bg-neutral-800">
                        <option>NGN</option>
                    </select>
                </div>
                <button disabled={submitting} className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary-600 text-xs font-black uppercase tracking-[0.14em] text-white disabled:opacity-60">
                    {submitting ? <Loader2 className="animate-spin" size={16} /> : <><Send size={16} /> Send counter offer</>}
                </button>
            </form>
        </div>
    );
}
