"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase/client";

type OrderNotificationPayload = {
  id: string;
  userId?: string;
  businessId?: string;
  title: string;
  message: string;
  link?: string | null;
};

export default function OrderNotificationListener() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status !== "authenticated" || !session?.user?.id) {
      return;
    }

    let cancelled = false;

    const channels: ReturnType<typeof supabase.channel>[] = [];

    const setupRealtime = async () => {
      try {
        const response = await fetch("/api/notifications/realtime-token", {
          method: "GET",
          cache: "no-store",
          credentials: "include",
        });

        if (!response.ok) {
          const errorText = await response.text();

          console.error("Notification authorization failed:", {
            status: response.status,
            response: errorText,
          });

          return;
        }

        const { token } = await response.json();

        if (!token || cancelled) return;

        await supabase.realtime.setAuth(token);

        if (cancelled) return;

        const role = session.user.role;
        const userId = session.user.id;

        let channelName: string;

        if (role === "USER") {
          channelName = `customer:${userId}`;
        } else if (role === "BUSINESS") {
          // Replace this with the actual business ID
          // if your notification channels use business IDs.
          channelName = `business:${userId}`;
        } else {
          return;
        }

        const channel = supabase
          .channel(channelName, {
            config: {
              private: true,
            },
          })
          .on("broadcast", { event: "order_notification" }, (event) => {
            const payload = event.payload as OrderNotificationPayload;

            if (!payload) return;

            // Verify notification recipient.
            if (role === "USER" && payload.userId !== userId) {
              return;
            }

            if (
              role === "BUSINESS" &&
              payload.businessId !== undefined &&
              !payload.businessId
            ) {
              return;
            }

            toast(payload.title, {
              description: payload.message,
              duration: 5000,
              action: payload.link
                ? {
                    label: "View",
                    onClick: () => {
                      router.push(payload.link!);
                    },
                  }
                : undefined,
            });

            router.refresh();
          })
          .subscribe((subscriptionStatus, err) => {
            console.log("Realtime status:", subscriptionStatus);

            if (err) {
              console.error("Realtime error:", err);
            }

            if (subscriptionStatus === "SUBSCRIBED") {
              console.log(`${role} notification channel connected!`);
            }
          });

        channels.push(channel);

        if (cancelled) {
          await Promise.all(
            channels.map((item) => supabase.removeChannel(item)),
          );
        }
      } catch (error) {
        console.error("ORDER NOTIFICATION ERROR:", error);
      }
    };

    void setupRealtime();

    return () => {
      cancelled = true;

      void Promise.all(
        channels.map((channel) => supabase.removeChannel(channel)),
      );
    };
  }, [session?.user?.id, session?.user?.role, status, router]);

  return null;
}
