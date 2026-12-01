"use client";

import { motion } from "framer-motion";

export default function LoadingScreen() {
    return (
        <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white">
            {/* Animated Logo / Branding */}
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    repeatType: "reverse",
                }}
                className="mb-8"
            >
                <h1 className="text-4xl font-black font-heading text-[var(--primary-green)] ">
                    SAM<span className="text-zinc-300">.</span>
                </h1>
            </motion.div>

            {/* Loading Bar Container */}
            <div className="w-48 h-1 bg-zinc-100 rounded-full overflow-hidden relative">
                <motion.div
                    initial={{ x: "-100%" }}
                    animate={{ x: "100%" }}
                    transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-[var(--primary-green)] to-transparent"
                />
            </div>

            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-4 text-[10px] font-bold text-zinc-400 uppercase "
            >
                Synchronizing Enterprise Resources
            </motion.p>
        </div>
    );
}
