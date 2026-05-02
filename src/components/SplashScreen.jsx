import Image from "next/image";
import { ShieldCheck, Truck, Zap } from "lucide-react";

export default function SplashScreen({ progress = 85 }) {
    const boundedProgress = Math.max(0, Math.min(100, progress));

    return (
        <main className="relative flex min-h-screen w-full flex-col items-center justify-between overflow-hidden bg-[#f9f9ff] px-8 py-16 text-[#141b2b] antialiased">
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#22c55e]/10 blur-3xl" />
                <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-[#f1f3ff] blur-3xl" />
            </div>

            <div className="flex-1" />

            <div className="z-10 flex flex-col items-center space-y-6 text-center">
                <div className="relative mb-4 flex h-24 w-24 items-center justify-center">
                    <div className="absolute inset-0 scale-125 rounded-full bg-gradient-to-br from-[#006e2f] to-[#22c55e] opacity-10 blur-xl" />
                    <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-gradient-to-br from-[#006e2f] to-[#22c55e] shadow-2xl">
                        <Truck size={42} className="text-white" />
                    </div>
                </div>

                <div className="space-y-2">
                    <h1 className="text-5xl font-black leading-none tracking-tighter text-[#006e2f]">Fleetra</h1>
                    <p className="text-sm font-medium uppercase tracking-[0.2em] text-[#3d4a3d]/80">
                        Logistics for the Modern World
                    </p>
                </div>
            </div>

            <div className="z-10 flex w-full max-w-xs flex-1 flex-col items-center justify-end space-y-8">
                <div className="w-full space-y-3">
                    <div className="flex items-end justify-between px-1">
                        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#006e2f]">
                            Initializing System
                        </span>
                        <span className="text-[11px] font-medium text-[#3d4a3d]">{boundedProgress}%</span>
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-[#dce2f7]">
                        <div
                            className="h-full rounded-full bg-[#006e2f] transition-all duration-1000 ease-out"
                            style={{ width: `${boundedProgress}%` }}
                        />
                    </div>
                </div>

                <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1.5 rounded-full bg-[#f1f3ff] px-3 py-1">
                        <ShieldCheck size={14} className="text-[#006e2f]" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#3d4a3d]">Secure Node</span>
                    </div>
                    <div className="flex items-center space-x-1.5 rounded-full bg-[#f1f3ff] px-3 py-1">
                        <Zap size={14} className="text-[#006e2f]" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#3d4a3d]">Low Latency</span>
                    </div>
                </div>
            </div>

            <div className="pointer-events-none absolute inset-0 opacity-[0.03] mix-blend-multiply">
                <Image
                    alt="Subtle geometric texture"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCrc5wa8V2vuuDDpvmADXPR32mYu2L9Bs9Su3p98oYW-71NOW8_JSUZxO1EoBuhVw7k7U3OF9aHwug53Nk0zX5D16fBNWNGgxxvd5NHhp6GrVuA2KvDDfRuTiqRu4PB7TIWCqmvFV3LPfd0t4J6Vg4OlArcFm52NSL-5WuGpfHqa3LnBuT8i0teD3L3BvmSLuYV7HtgEP7DICaP8PT5FukZRykg4xXNfwbLjGykFdzSnGSOn5XGdaow-ymK9X6lH9oxj0zSffmY1PBB"
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover"
                />
            </div>
        </main>
    );
}
