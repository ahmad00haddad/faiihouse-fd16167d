import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { generateVapidKeys, sendPush, type PushTarget, type VapidKeys } from "./web-push";

// Push services ask for a contact URL in the VAPID token.
const SUBJECT = "https://faiihouse.lovable.app";

export type PushMessage = { title: string; body: string; url: string };

export async function requireAdmin(token: string) {
  const { data } = await supabaseAdmin
    .from("admin_sessions")
    .select("expires_at")
    .eq("token", token)
    .maybeSingle();
  if (!data) throw new Error("Unauthorized");
  if (new Date(data.expires_at).getTime() < Date.now()) throw new Error("Session expired");
}

async function readKeys(): Promise<VapidKeys | null> {
  const { data, error } = await supabaseAdmin
    .from("push_config")
    .select("public_key, private_key")
    .eq("id", 1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data && { publicKey: data.public_key, privateKey: data.private_key };
}

/** Created once, on first use. Two first calls at once still end on the same stored pair. */
export async function getVapidKeys(): Promise<VapidKeys> {
  const existing = await readKeys();
  if (existing) return existing;
  const fresh = await generateVapidKeys();
  const { error } = await supabaseAdmin
    .from("push_config")
    .upsert(
      { id: 1, public_key: fresh.publicKey, private_key: fresh.privateKey },
      { onConflict: "id", ignoreDuplicates: true },
    );
  if (error) throw new Error(error.message);
  const stored = await readKeys();
  if (!stored) throw new Error("Push keys were not saved");
  return stored;
}

export async function deliver(targets: PushTarget[], message: PushMessage): Promise<number> {
  if (targets.length === 0) return 0;
  const keys = await getVapidKeys();
  const payload = JSON.stringify(message);
  const results = await Promise.allSettled(
    targets.map(async (target) => {
      const res = await sendPush(target, payload, keys, SUBJECT);
      if (res.status === 404 || res.status === 410) {
        // The phone removed the app or turned notifications off.
        await supabaseAdmin.from("push_subscriptions").delete().eq("endpoint", target.endpoint);
      }
      if (!res.ok) throw new Error(`Push service answered ${res.status}`);
    }),
  );
  for (const r of results) if (r.status === "rejected") console.error("[push]", r.reason);
  return results.filter((r) => r.status === "fulfilled").length;
}

/** Never throws: a failed notification must not fail the visitor's form. */
export async function notifyAdmins(message: PushMessage): Promise<void> {
  try {
    const { data, error } = await supabaseAdmin
      .from("push_subscriptions")
      .select("endpoint, p256dh, auth");
    if (error) throw new Error(error.message);
    await deliver(data ?? [], message);
  } catch (e) {
    console.error("[push]", e);
  }
}
