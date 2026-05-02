"use client";

import { useState } from "react";
import { Loader2, RotateCcw } from "lucide-react";
import { toast } from "react-hot-toast";
import { logisticsApi } from "@/lib/logisticsApi";

export default function AdminOutboxPage() {
    const [batchSize, setBatchSize] = useState(100);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);

    const retry = async (event) => {
        event.preventDefault();
        setLoading(true);
        try {
            const response = await logisticsApi.retryOutbox(Number(batchSize));
            setResult(response);
            toast.success(`${response.requeuedCount || 0} messages requeued.`);
        } catch (error) {
            toast.error(error.message || "Could not retry outbox");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <section className="rounded-[32px] bg-[#111] p-6 text-white md:p-8">
                <RotateCcw className="text-[#b7ff64]" />
                <p className="mt-5 text-[11px] font-black uppercase tracking-[0.16em] text-[#b7ff64]">Outbox recovery</p>
                <h1 className="mt-2 text-3xl font-black tracking-tight md:text-5xl">Retry failed platform messages.</h1>
                <p className="mt-3 text-sm text-white/70">Uses only `POST /api/admin/outbox/retry` with a batch size.</p>
            </section>
            <form onSubmit={retry} className="rounded-[28px] border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                <label className="text-xs font-black uppercase tracking-[0.14em] text-neutral-400">Batch size</label>
                <input type="number" min="1" max="1000" value={batchSize} onChange={(e) => setBatchSize(e.target.value)} className="mt-2 h-14 w-full rounded-2xl bg-neutral-50 px-4 text-sm font-bold outline-none focus:ring-2 focus:ring-primary-200 dark:bg-neutral-800" />
                <button disabled={loading} className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary-600 text-xs font-black uppercase tracking-[0.14em] text-white disabled:opacity-60">
                    {loading ? <Loader2 className="animate-spin" size={16} /> : "Retry outbox"}
                </button>
                {result && <p className="mt-4 rounded-2xl bg-primary-50 p-4 text-sm font-bold text-primary-800">{result.requeuedCount || 0} messages were requeued.</p>}
            </form>
        </div>
    );
}
