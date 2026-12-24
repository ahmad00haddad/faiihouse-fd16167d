import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Bell, BellOff } from "lucide-react";
import { toast } from "sonner";
import {
  getPushPublicKey,
  removePushSubscription,
  savePushSubscription,
} from "@/lib/push.functions";
import {
  canPush,
  currentSubscription,
  isPhone,
  subscribePhone,
  subscriptionFields,
} from "@/lib/push-client";

type State = "hidden" | "install" | "blocked" | "off" | "on";

/** Phone only. While on, it shows only where `showWhenOn` is set, to stay out of the way. */
export default function PushToggle({ token, showWhenOn }: { token: string; showWhenOn: boolean }) {
  const getKey = useServerFn(getPushPublicKey);
  const save = useServerFn(savePushSubscription);
  const remove = useServerFn(removePushSubscription);
  const [state, setState] = useState<State>("hidden");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isPhone()) return;
    if (!canPush()) return setState("install");
    if (Notification.permission === "denied") return setState("blocked");
    (async () => {
      const sub = await currentSubscription();
      if (!sub) return setState("off");
      setState("on");
      // Keep the server copy right if it was lost.
      await save({ data: { token, ...subscriptionFields(sub), confirm: false } });
    })().catch((e) => console.error(e));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const enable = async () => {
    setBusy(true);
    try {
      // Must come first: iPhone allows the prompt only directly after the tap.
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        if (permission === "denied") setState("blocked");
        return;
      }
      const { publicKey } = await getKey({ data: { token } });
      const sub = await subscribePhone(publicKey);
      try {
        const res = await save({ data: { token, ...subscriptionFields(sub), confirm: true } });
        setState("on");
        if (res.delivered) toast.success("تم التفعيل، سيصلك إشعار تأكيد الآن");
        else toast.error("حُفظ الهاتف، لكن إشعار التأكيد لم يُرسل");
      } catch (e) {
        await sub.unsubscribe();
        throw e;
      }
    } catch (e) {
      console.error(e);
      toast.error("تعذّر تفعيل الإشعارات، حاول مجددًا");
    } finally {
      setBusy(false);
    }
  };

  const disable = async () => {
    setBusy(true);
    try {
      const sub = await currentSubscription();
      if (sub) {
        await remove({ data: { token, endpoint: sub.endpoint } });
        await sub.unsubscribe();
      }
      setState("off");
    } catch (e) {
      console.error(e);
      toast.error("تعذّر إيقاف الإشعارات، حاول مجددًا");
    } finally {
      setBusy(false);
    }
  };

  if (state === "hidden" || (state === "on" && !showWhenOn)) return null;

  const text = {
    install: "لتفعيل الإشعارات: أضف الموقع إلى الشاشة الرئيسية، ثم افتحه منها وادخل من رابط «الإدارة» أسفل الصفحة.",
    blocked: "الإشعارات محظورة. اسمح بها من إعدادات الهاتف لهذا التطبيق، ثم أعد فتح الصفحة.",
    off: "إشعار على هذا الهاتف عند وصول رسالة أو طلب توظيف.",
    on: "الإشعارات مفعّلة على هذا الهاتف.",
  }[state];

  return (
    <div className="bg-card/40 border border-border rounded-xl p-4 flex items-center justify-between gap-4">
      <p className="text-sm text-foreground leading-relaxed">{text}</p>
      {state === "off" && (
        <button onClick={enable} disabled={busy} className="shrink-0 inline-flex items-center gap-2 bg-gradient-primary text-primary-foreground px-4 py-3 rounded-lg text-sm disabled:opacity-60">
          <Bell size={16} /> {busy ? "..." : "تفعيل"}
        </button>
      )}
      {state === "on" && (
        <button onClick={disable} disabled={busy} className="shrink-0 inline-flex items-center gap-2 border border-border px-4 py-3 rounded-lg text-sm text-muted-foreground disabled:opacity-60">
          <BellOff size={16} /> {busy ? "..." : "إيقاف"}
        </button>
      )}
    </div>
  );
}
