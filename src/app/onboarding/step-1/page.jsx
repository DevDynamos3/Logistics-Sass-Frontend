"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, MapPin } from "lucide-react";
import OnboardingLayout from "@/components/onboarding/OnboardingLayout";
import { setOnboardingCompleted } from "@/lib/onboarding";

export default function OnboardingStepOnePage() {
    const router = useRouter();

    const handleSkip = () => {
        setOnboardingCompleted(true);
        router.push("/app");
    };

    return (
        <OnboardingLayout
            backHref="/auth"
            skipHref="/app"
            onSkip={handleSkip}
            step={1}
            progressLabel="Progress 01 / 03"
        >
            <main className="mx-auto flex w-full max-w-7xl flex-col items-center px-6 pb-32 pt-4">
                <div className="group relative mb-12 w-full overflow-hidden rounded-full bg-[#f1f3ff]">
                    <div className="relative aspect-[16/10] w-full md:aspect-[21/9]">
                        <Image
                            alt="Delivery truck on highway"
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBn9IvB11V4wTL0Qi7pZ7G1xxKBgNMRjVBFbl5TdtfYlwoXL2piYOrp6MxLdoKn2VBl0FolTzQXPp5Wvk1wD0PiV8sGE1sgJQSvuQD0SJvEMeIDW1dSeEexf3-EdBfVSpKedU8Fq4efqElCe2btyi5eHh4Bu1OG3YeamyW8kcwkxZS0wmJcaJsaL4HcnGLoS-9MkhooXJ9eU2LOlut0pbtJPs61tZpE_mdIY3qo5fB6qawmRmDEi-Cu_VzqmwHsDlfmvMUMpWdv6IHD"
                            fill
                            priority
                            sizes="100vw"
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />

                        <div className="absolute left-8 top-8 hidden max-w-xs rounded-xl border border-white/20 bg-white/80 p-6 shadow-2xl backdrop-blur md:block">
                            <div className="mb-4 flex items-center gap-3">
                                <div className="h-2 w-2 animate-pulse rounded-full bg-[#22c55e]" />
                                <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#3d4a3d]">Live Telemetry</span>
                            </div>
                            <div className="space-y-4">
                                <div className="flex items-end justify-between">
                                    <span className="text-xs text-[#3d4a3d]/70">Current Velocity</span>
                                    <span className="text-2xl font-black tracking-tighter text-[#141b2b]">68 MPH</span>
                                </div>
                                <div className="h-1 w-full overflow-hidden rounded-full bg-[#e9edff]">
                                    <div className="h-full w-2/3 bg-gradient-to-r from-[#006e2f] to-[#22c55e]" />
                                </div>
                            </div>
                        </div>

                        <div className="absolute bottom-8 right-8 hidden max-w-xs rounded-xl border border-white/20 bg-white/80 p-6 shadow-2xl backdrop-blur md:block">
                            <div className="mb-2 flex items-center gap-3">
                                <MapPin size={14} className="text-[#006e2f]" />
                                <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#3d4a3d]">Destination</span>
                            </div>
                            <p className="text-sm font-semibold text-[#141b2b]">Central Distribution Hub</p>
                            <p className="mt-1 text-[10px] text-[#3d4a3d]">ETA: 14:20 (On Schedule)</p>
                        </div>

                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#f9f9ff]/40 to-transparent" />
                    </div>
                </div>

                <div className="flex w-full max-w-3xl flex-col items-start gap-12 md:flex-row">
                    <div className="flex-1">
                        <h1 className="mb-8 text-6xl font-black leading-[0.9] tracking-tighter text-[#141b2b] md:text-7xl">
                            Track with
                            <br />
                            <span className="bg-gradient-to-br from-[#006e2f] to-[#22c55e] bg-clip-text text-transparent">
                                Precision
                            </span>
                        </h1>
                    </div>

                    <div className="flex-1 pt-2">
                        <p className="mb-8 text-xl font-medium leading-relaxed text-[#3d4a3d]">
                            Real-time visibility into every shipment, from dispatch to delivery. Never lose sight of your fleet.
                        </p>
                        <Link
                            href="/onboarding/step-2"
                            onClick={() => setOnboardingCompleted(false)}
                            className="group flex w-full items-center justify-between rounded-full bg-gradient-to-br from-[#006e2f] to-[#22c55e] px-8 py-5 text-white shadow-xl shadow-[#006e2f]/20 transition-all duration-300 active:scale-[0.98] md:w-auto md:min-w-[240px]"
                        >
                            <span className="text-lg font-bold tracking-tight">Next Step</span>
                            <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
                        </Link>
                    </div>
                </div>
            </main>

            <div className="fixed left-8 top-1/2 hidden -translate-y-1/2 flex-col gap-8 opacity-20 transition-opacity hover:opacity-100 xl:flex">
                <div className="origin-left rotate-90">
                    <span className="whitespace-nowrap text-[10px] font-black uppercase tracking-[0.2em] text-[#141b2b]">
                        Logistics Evolution
                    </span>
                </div>
            </div>
        </OnboardingLayout>
    );
}
