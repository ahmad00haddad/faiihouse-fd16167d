import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const token = z.string().min(10).max(200);

// The server posts to this address, so only real push services are accepted.
const PUSH_HOSTS = [
  "fcm.googleapis.com",
  "push.apple.com",
  "push.services.mozilla.com",
  "notify.windows.com",
];
const endpoint = z
  .string()
  .url()
  .max(1000)
  .refine((value) => {
    const { protocol, hostname, port } = new URL(value);
    return (
      protocol === "https:" &&
      port === "" &&
      PUSH_HOSTS.some((h) => hostname === h || hostname.endsWith(`.${h}`))
    );
  }, "Unknown push service");

export const getPushPublicKey = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ token }).parse(input))
  .handler(async ({ data }) => {
    const { requireAdmin, getVapidKeys } = await import("./push.server");
    await requireAdmin(data.token);
    return { publicKey: (await getVapidKeys()).publicKey };
  });

const subscribeSchema = z.object({
  token,
  endpoint,
  p256dh: z.string().regex(/^[\w-]{87}$/),
  auth: z.string().regex(/^[\w-]{22}$/),
  /** Send a confirmation notification to this phone. */
  confirm: z.boolean(),
});

export const savePushSubscription = createServerFn({ method: "POST" })
  .inputValidator((input) => subscribeSchema.parse(input))
  .handler(async ({ data }) => {
    const { requireAdmin, deliver } = await import("./push.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await requireAdmin(data.token);
    const target = { endpoint: data.endpoint, p256dh: data.p256dh, auth: data.auth };
    const { error } = await supabaseAdmin.from("push_subscriptions").upsert(target);
    if (error) throw new Error(error.message);
    if (!data.confirm) return { delivered: true };
    const sent = await deliver([target], {
      title: "تم تفعيل الإشعارات",
      body: "ستصلك هنا الرسائل وطلبات التوظيف الجديدة.",
      url: "/admin?tab=leads",
    });
    return { delivered: sent === 1 };
  });

export const removePushSubscription = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ token, endpoint }).parse(input))
  .handler(async ({ data }) => {
    const { requireAdmin } = await import("./push.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await requireAdmin(data.token);
    const { error } = await supabaseAdmin
      .from("push_subscriptions")
      .delete()
      .eq("endpoint", data.endpoint);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
