"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";
import OrderNotificationListener from "@/app/components/OrderNotificationListener";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <Toaster position="top-right" richColors />
      <OrderNotificationListener />
      {children}
    </SessionProvider>
  );
}
