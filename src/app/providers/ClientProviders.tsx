"use client";

import { ReactNode } from "react";
import { Toaster } from "sonner";
import NextTopLoader from "nextjs-toploader";

interface ClientProvidersProps {
  children: ReactNode;
}

export function ClientProviders({ children }: ClientProvidersProps) {
  return (
    <>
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
      <Toaster position="top-center" richColors />
    </>
  );
}
