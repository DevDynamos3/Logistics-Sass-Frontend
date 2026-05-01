"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, BadgeCheck, Wallet } from "lucide-react";
import OnboardingLayout from "@/components/onboarding/OnboardingLayout";
import { setOnboardingCompleted } from "@/lib/onboarding";

export default function OnboardingStepThreePage() {
    const router = useRouter();

    const handleComplete = () => {
        setOnboardingCompleted(true);
        router.push("/app");
    };

    return (
        <OnboardingLayout
            backHref="/onboarding/step-2"
            skipHref="/app"
            onSkip={handleComplete}
            step={3}
            progressLabel="3 of 3"
        >
            <main className="relative mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-12 px-6 py-10 lg:grid-cols-12">
                <section className="lg:col-span-7">
                    <div className="relative mx-auto aspect-square w-full max-w-xl">
                        <div className="absolute inset-0 -rotate-3 rounded-[32px] bg-[#dce2f7]" />
                        <div className="absolute inset-0 overflow-hidden rounded-[32px] border border-neutral-100 bg-white shadow-2xl">
                            <div className="relative flex h-full flex-col items-center justify-center gap-8">
                                <div className="relative flex h-48 w-48 items-center justify-center rounded-full bg-gradient-to-br from-[#006e2f] to-[#22c55e] shadow-xl shadow-[#006e2f]/30">
                                    <Wallet size={74} className="text-white" />
                                    <div className="absolute -right-2 -top-2 flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-white text-[#006e2f] shadow-lg">
                                        <BadgeCheck size={28} />
                                    </div>
                                </div>

                                <div className="absolute left-6 top-10 rounded-xl border border-neutral-200 bg-white/90 px-4 py-3 shadow-lg backdrop-blur">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#3d4a3d]">Instant</p>
                                    <p className="text-lg font-black text-[#006e2f]">NGN 8,500</p>
                                </div>

                                <div className="absolute bottom-10 right-6 rounded-xl border border-neutral-200 bg-white/90 px-4 py-3 shadow-lg backdrop-blur">
                                    <p className="text-xs font-bold text-[#141b2b]">Weekly Payout</p>
                                    <p className="text-sm font-black text-[#006e2f]">NGN 125,000</p>
                                </div>

                                <div className="absolute -z-10 h-64 w-64 rounded-full bg-[#afefb4]/40 blur-[100px]" />
                            </div>
                        </div>
                    </div>
                </section>

                <section className="space-y-8 text-center lg:col-span-5 lg:text-left">
                    <div className="space-y-4">
                        <h1 className="text-5xl font-black leading-[1.02] tracking-tighter text-[#141b2b] md:text-6xl">
                            Transparent
                            <br />
                            <span className="text-[#006e2f]">Earnings</span>
                        </h1>
                        <p className="max-w-md text-lg font-medium leading-relaxed text-[#3d4a3d]">
                            Get paid faster with instant digital payouts and clear earnings visibility for every completed job.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm">
                            <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#3d4a3d]">Active Drivers</p>
                            <p className="mt-1 text-2xl font-black text-[#006e2f]">42</p>
                        </div>
                        <div className="rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm">
                            <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#3d4a3d]">Weekly Growth</p>
                            <p className="mt-1 text-2xl font-black text-[#006e2f]">+18%</p>
                        </div>
                    </div>

                    <div className="w-full max-w-xs pt-2">
                        <button
                            type="button"
                            onClick={handleComplete}
                            className="group inline-flex h-16 w-full items-center justify-center gap-3 rounded-full bg-gradient-to-r from-[#006e2f] to-[#22c55e] text-lg font-black text-white shadow-xl shadow-[#006e2f]/25 transition hover:brightness-105 active:scale-95"
                        >
                            Get Started
                            <ArrowRight size={18} className="transition group-hover:translate-x-1" />
                        </button>
                        <p className="mt-5 text-center text-xs font-bold uppercase tracking-[0.2em] text-[#3d4a3d] lg:text-left">
                            Onboarding Complete
                        </p>
                    </div>
                </section>
            </main>

            <div className="pointer-events-none fixed inset-0 -z-10 opacity-[0.06]">
                <Image
                    src="https://images.unsplash.com/photo-1557683311-eac922347aa1?auto=format&fit=crop&w=1600&q=80"
                    alt="Abstract logistics pattern"
                    fill
                    sizes="100vw"
                    className="object-cover grayscale"
                />
            </div>
        </OnboardingLayout>
    );
}
