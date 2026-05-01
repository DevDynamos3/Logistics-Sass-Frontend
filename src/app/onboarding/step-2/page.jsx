"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles, Truck } from "lucide-react";
import OnboardingLayout from "@/components/onboarding/OnboardingLayout";
import { setOnboardingCompleted } from "@/lib/onboarding";

export default function OnboardingStepTwoPage() {
    const router = useRouter();

    const handleSkip = () => {
        setOnboardingCompleted(true);
        router.push("/app");
    };

    return (
        <OnboardingLayout
            backHref="/onboarding/step-1"
            skipHref="/app"
            onSkip={handleSkip}
            step={2}
            progressLabel="2 of 3"
        >
            <main className="relative mx-auto flex w-full max-w-5xl flex-grow flex-col items-center justify-center px-6 py-8">
                <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12">
                    <div className="order-2 lg:order-1 lg:col-span-5">
                        <div className="space-y-6">
                            <span className="inline-block rounded-full bg-[#afefb4] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.05em] text-[#346e40]">
                                Step 02 - Logistics Intelligence
                            </span>
                            <h1 className="text-5xl font-black leading-none tracking-tight text-[#141b2b] lg:text-6xl">
                                Optimized Assignments
                            </h1>
                            <p className="max-w-md text-lg leading-relaxed text-[#3d4a3d]">
                                Intelligent job matching connects the right drivers with the right shipments, maximizing efficiency for everyone.
                            </p>
                        </div>
                    </div>

                    <div className="relative order-1 lg:order-2 lg:col-span-7">
                        <div className="relative w-full overflow-hidden rounded-full shadow-2xl">
                            <div className="relative aspect-[4/3] w-full">
                                <Image
                                    alt="Digital route visualization"
                                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuBbzi4fU-4FBbWVzw3nKZyKbGA7_APjKk28_gG--141AdO-zT6_aJ7Fb1AMgZT05FBT96rlg4UL7wmoaF-7nF5GkUcCigdDcLYXsuT5cyjpJkBCLz0elj9ifpvFwNafTu0UZWsAGQqpyCfttAFDAtgiie2wOIjnlASliAAUH6gc85vFZtgdW9BKZVAs6mRi44aPY7K9bfQOzJ4ZVbBuDrYDbroq5hD2t8-E_rO9feqWHJIjHJNeGxFy6HG-Q4F3tzZ29P0JAtQ4jK6E"
                                    fill
                                    sizes="(max-width: 1024px) 100vw, 58vw"
                                    className="object-cover"
                                />
                                <div className="absolute inset-0 bg-black/10" />

                                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-white/85 p-8 shadow-2xl backdrop-blur">
                                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#006e2f] to-[#22c55e] text-white shadow-lg shadow-[#006e2f]/40">
                                        <Sparkles size={34} />
                                    </div>
                                </div>

                                <div className="absolute left-[25%] top-[20%] flex items-center gap-3 rounded-xl border border-white/20 bg-white/85 px-4 py-3 shadow-lg backdrop-blur">
                                    <div className="h-2 w-2 animate-pulse rounded-full bg-[#006e2f]" />
                                    <span className="text-xs font-bold tracking-tight text-[#141b2b]">DRV_772 MATCHED</span>
                                </div>

                                <div className="absolute bottom-[30%] right-[15%] flex items-center gap-3 rounded-xl border border-white/20 bg-white/85 px-4 py-3 shadow-lg backdrop-blur">
                                    <Truck size={14} className="text-[#006e2f]" />
                                    <span className="text-xs font-bold tracking-tight text-[#141b2b]">CARGO_8892</span>
                                </div>
                            </div>
                        </div>

                        <div className="absolute -right-12 -top-12 -z-10 h-64 w-64 rounded-full bg-[#22c55e]/20 blur-3xl" />
                        <div className="absolute -bottom-8 -left-8 -z-10 h-48 w-48 rounded-full bg-[#afefb4]/30 blur-2xl" />
                    </div>
                </div>

                <div className="mt-24 flex w-full flex-col items-center justify-between gap-8 md:flex-row">
                    <div className="flex items-center gap-2">
                        <div className="h-1.5 w-12 rounded-full bg-[#22c55e] opacity-30" />
                        <div className="h-1.5 w-12 rounded-full bg-gradient-to-r from-[#006e2f] to-[#22c55e] shadow-sm" />
                        <div className="h-1.5 w-12 rounded-full bg-[#dce2f7]" />
                        <span className="ml-4 text-xs font-bold uppercase tracking-widest text-[#3d4a3d]">2 of 3</span>
                    </div>

                    <Link
                        href="/onboarding/step-3"
                        className="flex items-center gap-3 rounded-full bg-gradient-to-br from-[#006e2f] to-[#22c55e] px-10 py-5 text-lg font-bold text-white shadow-xl shadow-[#006e2f]/20 transition-all duration-150 active:scale-95"
                    >
                        Next
                        <ArrowRight size={18} />
                    </Link>
                </div>
            </main>
        </OnboardingLayout>
    );
}
