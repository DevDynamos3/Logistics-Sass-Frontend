"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { motion } from "framer-motion";

export default function BackButton({ className = "" }) {
    const router = useRouter();

    return (
        <motion.button
            whileHover={{ x: -4 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => router.back()}
            className={`group flex items-center gap-2 text-sm font-bold text-gray-500 transition hover:text-[#006e2f] ${className}`}
        >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm border border-gray-100 group-hover:border-[#cde5d2] group-hover:bg-[#f1f8f3]">
                <ChevronLeft size={18} />
            </div>
            <span>Back</span>
        </motion.button>
    );
}
