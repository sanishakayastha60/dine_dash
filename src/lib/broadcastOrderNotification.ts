import "server-only";

import { supabaseAdmin } from "@/lib/supabase/server";

type NotificationPayload = {
  id: string;
  userId: string;
  title: string;
  message: string;
  link?: string | null;
};

export async function broadcastOrderNotification(
  notification: NotificationPayload,
) {
  const channel = supabaseAdmin.channel(`customer:${notification.userId}`, {
    config: { private: true },
  });

  try {
    const result = await channel.send({
      type: "broadcast",
      event: "order_notification",
      payload: notification,
    });

    if (result !== "ok") {
      console.error("Notification broadcast failed:", result);
    }

    return result;
  } finally {
    await supabaseAdmin.removeChannel(channel);
  }
}
