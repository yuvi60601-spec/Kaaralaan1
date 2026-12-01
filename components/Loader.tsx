"use client";

import React from "react";

interface LoaderProps {
    message?: string;
    fullPage?: boolean;
}

const Loader: React.FC<LoaderProps> = ({ message = "Loading...", fullPage = true }) => {
    const loaderContent = (
        <div className="flex flex-col items-center gap-4">
            <div className="global-loader"></div>
            <p className="text-xs font-medium text-[var(--primary-green)]  animate-pulse">
                {message}
            </p>
        </div>
    );

    if (fullPage) {
        return (
            <div className="loader-overlay backdrop-blur-[2px] bg-white/60">
                {loaderContent}
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center p-8 w-full min-h-[200px]">
            {loaderContent}
        </div>
    );
};

export default Loader;
