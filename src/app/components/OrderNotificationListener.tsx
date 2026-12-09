"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase/client";

type OrderNotificationPayload = {
  id: string;
  userId: string;
  title: string;
  message: string;
  link?: string | null;
};

export default function OrderNotificationListener() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status !== "authenticated" || !session?.user?.id) return;

    let cancelled = false;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    const setupRealtime = async () => {
      try {
        const response = await fetch("/api/notifications/realtime-token", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to authorize notifications");
        }

        const { token } = await response.json();

        if (cancelled) return;

        await supabase.realtime.setAuth(token);

        channel = supabase
          .channel(`customer:${session.user.id}`, {
            config: { private: true },
          })
          .on("broadcast", { event: "order_notification" }, (event) => {
            const payload = event.payload as OrderNotificationPayload;

            if (!payload || payload.userId !== session.user.id) {
              return;
            }

            toast(payload.title, {
              description: payload.message,
              duration: 5000,
              action: payload.link
                ? {
                    label: "View order",
                    onClick: () => {
                      router.push(payload.link!);
                    },
                  }
                : undefined,
            });

            // Refresh server-rendered notification data if needed.
            router.refresh();
          })
          .subscribe((subscriptionStatus, err) => {
            console.log("Realtime status:", subscriptionStatus);

            if (err) {
              console.error("Realtime error:", err);
            }

            if (subscriptionStatus === "SUBSCRIBED") {
              console.log("Customer notification channel connected!");
            }
          });

        if (cancelled && channel) {
          await supabase.removeChannel(channel);
        }
      } catch (error) {
        console.error("ORDER NOTIFICATION ERROR:", error);
      }
    };

    void setupRealtime();

    return () => {
      cancelled = true;

      if (channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, [session?.user?.id, status, router]);

  return null;
}
