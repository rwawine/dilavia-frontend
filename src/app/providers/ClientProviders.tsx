"use client";

import { ReactNode } from "react";
import { Toaster } from "sonner";
import NextTopLoader from "nextjs-toploader";

import { NotificationProvider } from "./NotificationProvider";
import { ContactClickTracker } from "@/widgets/analytics/ContactClickTracker";

interface ClientProvidersProps {
  children: ReactNode;
}

export function ClientProviders({ children }: ClientProvidersProps) {
  return (
    <>
      <ContactClickTracker />
      <NextTopLoader
        color="#005fcc"
        initialPosition={0.08}
        crawlSpeed={200}
        height={3}
        crawl={true}
        showSpinner={false}
        easing="ease"
        speed={200}
        shadow="0 0 10px #005fcc,0 0 5px #005fcc"
      />
      {children}
      <NotificationProvider />
      <Toaster position="top-center" richColors />
    </>
  );
}
