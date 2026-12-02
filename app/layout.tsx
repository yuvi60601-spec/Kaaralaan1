import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";
import ReduxProvider from "@/components/ReduxProvider";
import HeaderMegaMenu from "@/components/HeaderMegaMenu";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kaaraalan Goli Soda — Operations & Sales",
  description: "Modern operations, sales, and reporting suite for Kaaraalan Goli Soda.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)]">
        <ReduxProvider>
          <Suspense
            fallback={
              <div className="h-[4.5rem] border-b border-[var(--border-subtle)] bg-[var(--header-bg)]" />
            }
          >
            <HeaderMegaMenu />
          </Suspense>
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
            {children}
          </main>
          <Toaster position="top-right" />
        </ReduxProvider>
      </body>
    </html>
  );
}
