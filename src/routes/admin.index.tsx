import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { useEffect, useMemo, useRef, useState } from "react";
import { adminVerify, adminLogout } from "@/lib/admin-auth.functions";
import { listContactMessages, listJobApplications } from "@/lib/leads.functions";
import { getSiteContent, updateSiteContent } from "@/lib/site-content.functions";
import { uploadImage } from "@/lib/upload.functions";
import { removePushSubscription } from "@/lib/push.functions";
import { currentSubscription } from "@/lib/push-client";
import PushToggle from "@/components/PushToggle";
import { defaultContent, type SiteContent } from "@/data/site";
import { LogOut, Save, Plus, Trash2, Upload, GripVertical } from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export const Route = createFileRoute("/admin/")({
  component: AdminPage,
  head: () => ({ meta: [{ title: "Faii House — لوحة التحكم" }] }),
});

type Tab = "hero" | "about" | "stats" | "contact" | "services" | "portfolio" | "clients" | "leads";

type LeadsSub = "contact" | "jobs";

// A tapped notification opens /admin?tab=leads&sub=jobs. Kept here while the login page is open.
const OPEN_KEY = "faii_admin_open";
const leadsTarget = (search: string): LeadsSub | null => {
  const q = new URLSearchParams(search);
  if (q.get("tab") !== "leads") return null;
  return q.get("sub") === "jobs" ? "jobs" : "contact";
};

function AdminPage() {
  const verify = useServerFn(adminVerify);
  const logout = useServerFn(adminLogout);
  const fetchContent = useServerFn(getSiteContent);
  const saveContent = useServerFn(updateSiteContent);
  const navigate = useNavigate();

  const [ready, setReady] = useState(false);
  const [content, setContent] = useState<SiteContent>(defaultContent);
  const [tab, setTab] = useState<Tab>("hero");
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  // n changes on every open, so the panel reloads its list.
  const [leads, setLeads] = useState<{ sub: LeadsSub; n: number }>({ sub: "contact", n: 0 });
  const unsubscribePush = useServerFn(removePushSubscription);

  const token = typeof window !== "undefined" ? localStorage.getItem("faii_admin_token") : null;

  const mergeFromDb = (remote: Partial<SiteContent> | null | undefined): SiteContent => {
    if (!remote) return defaultContent;
    return {
      hero: { ...defaultContent.hero, ...(remote.hero ?? {}) },
      about: { ...defaultContent.about, ...(remote.about ?? {}) },
      contact: { ...defaultContent.contact, ...(remote.contact ?? {}) },
      showreelUrl: remote.showreelUrl || defaultContent.showreelUrl,
      stats: remote.stats?.length ? remote.stats : defaultContent.stats,
      services: remote.services?.length ? remote.services : defaultContent.services,
      portfolio: remote.portfolio?.length ? remote.portfolio : defaultContent.portfolio,
      clients: remote.clients?.length ? remote.clients : defaultContent.clients,
    };
  };

  useEffect(() => {
    const open = (search: string) => {
      const sub = leadsTarget(search);
      if (!sub) return;
      setTab("leads");
      setLeads((l) => ({ sub, n: l.n + 1 }));
    };
    open(window.location.search || sessionStorage.getItem(OPEN_KEY) || "");
    const onMessage = (e: MessageEvent) => {
      if (e.data?.type === "open-leads") open(new URL(e.data.url).search);
    };
    navigator.serviceWorker?.addEventListener("message", onMessage);
    return () => navigator.serviceWorker?.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    (async () => {
      if (leadsTarget(window.location.search)) sessionStorage.setItem(OPEN_KEY, window.location.search);
      if (!token) { navigate({ to: "/admin/login" }); return; }
      const v = await verify({ data: { token } });
      if (!v.valid) { localStorage.removeItem("faii_admin_token"); navigate({ to: "/admin/login" }); return; }
      const c = await fetchContent();
      setContent(mergeFromDb(c.data as Partial<SiteContent> | null));
      sessionStorage.removeItem(OPEN_KEY);
      setReady(true);
    })();
  }, []);


  const onSave = async () => {
    if (!token) return;
    setSaving(true);
    try {
      await saveContent({ data: { token, data: content } });
      const c = await fetchContent();
      setContent(mergeFromDb(c.data as Partial<SiteContent> | null));
      setSavedAt(new Date().toLocaleTimeString("ar"));
      toast.success("تم الحفظ بنجاح");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "فشل الحفظ");
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        onSave();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [content, token]);


  const onLogout = async () => {
    if (token) {
      // This phone stops getting notifications once its admin signs out.
      try {
        const push = await currentSubscription();
        if (push) {
          await unsubscribePush({ data: { token, endpoint: push.endpoint } });
          await push.unsubscribe();
        }
      } catch (e) {
        console.error(e);
      }
      await logout({ data: { token } });
    }
    localStorage.removeItem("faii_admin_token");
    navigate({ to: "/admin/login" });
  };

  if (!ready) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">جارٍ التحميل...</div>;

  const tabs: { id: Tab; label: string }[] = [
    { id: "hero", label: "الهيرو" },
    { id: "about", label: "عن فَيّ" },
    { id: "stats", label: "الإحصائيات" },
    { id: "contact", label: "التواصل" },
    { id: "services", label: "الخدمات" },
    { id: "portfolio", label: "المشاريع" },
    { id: "clients", label: "الشركاء" },
    { id: "leads", label: "الرسائل والطلبات" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <h1 className="font-display text-xl text-primary">لوحة فَيّ هاوس</h1>
          <div className="flex items-center gap-3">
            {savedAt && <span className="text-xs text-muted-foreground">تم الحفظ {savedAt}</span>}
            <button onClick={onSave} disabled={saving} className="inline-flex items-center gap-2 bg-gradient-primary text-primary-foreground px-4 py-2 rounded-lg text-sm disabled:opacity-60">
              <Save size={16} /> {saving ? "..." : "حفظ"}
            </button>
            <button onClick={onLogout} className="inline-flex items-center gap-2 border border-border px-4 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground">
              <LogOut size={16} /> خروج
            </button>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-6 flex gap-1 overflow-x-auto">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`px-4 py-2 text-sm border-b-2 whitespace-nowrap transition-colors ${tab === t.id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
              {t.label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-4">
        {token && <PushToggle token={token} showWhenOn={tab === "leads"} />}
        {tab === "hero" && <HeroEditor content={content} setContent={setContent} />}
        {tab === "about" && <AboutEditor content={content} setContent={setContent} />}
        {tab === "stats" && <ListEditor items={content.stats} setItems={(stats) => setContent({ ...content, stats })} fields={[{ k: "value", l: "القيمة" }, { k: "label", l: "الوصف" }, { k: "hint", l: "السياق (سطر تفسيري صغير)" }]} blank={{ value: "", label: "", hint: "" }} />}
        {tab === "contact" && <ContactEditor content={content} setContent={setContent} />}
        {tab === "services" && <ListEditor items={content.services} setItems={(services) => setContent({ ...content, services })} fields={[{ k: "title", l: "العنوان" }, { k: "desc", l: "الوصف", textarea: true }]} blank={{ title: "", desc: "" }} />}
        {tab === "portfolio" && <ListEditor items={content.portfolio} setItems={(portfolio) => setContent({ ...content, portfolio: portfolio as SiteContent["portfolio"] })} fields={[{ k: "title", l: "العنوان" }, { k: "image", l: "رابط الصورة" }, { k: "category", l: "التصنيف", options: [{ value: "film", label: "فيلم" }, { value: "documentary", label: "وثائقي" }, { value: "ads", label: "إعلان" }] }, { k: "behance", l: "رابط Behance" }]} blank={{ title: "", image: "", category: "film", behance: "" }} />}
        {tab === "clients" && <ListEditor items={content.clients} setItems={(clients) => setContent({ ...content, clients })} fields={[{ k: "name", l: "الاسم" }, { k: "image", l: "رابط اللوغو" }]} blank={{ name: "", image: "" }} />}
        {tab === "leads" && <LeadsPanel key={leads.n} token={token} initialSub={leads.sub} />}
      </main>
    </div>
  );
}

type ContactRow = { id: string; name: string; email: string; message: string; created_at: string };
type JobRow = {
  id: string; name: string; email: string; phone: string | null; location: string | null;
  start_when: string | null; portfolio_url: string | null; why: string | null;
  skills: string | null; edge: string | null; created_at: string;
};

function LeadsPanel({ token, initialSub }: { token: string | null; initialSub: LeadsSub }) {
  const listContacts = useServerFn(listContactMessages);
  const listJobs = useServerFn(listJobApplications);
  const [sub, setSub] = useState<LeadsSub>(initialSub);
  const [contacts, setContacts] = useState<ContactRow[]>([]);
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [contactCount, setContactCount] = useState(10);
  const [jobCount, setJobCount] = useState(10);

  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        const [c, j] = await Promise.all([
          listContacts({ data: { token } }),
          listJobs({ data: { token } }),
        ]);
        setContacts(c.rows as ContactRow[]);
        setJobs(j.rows as JobRow[]);
      } catch (e) {
        setErr(e instanceof Error ? e.message : "فشل التحميل");
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fmt = (s: string) => new Date(s).toLocaleString("ar");

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {(["contact", "jobs"] as const).map((k) => (
          <button key={k} onClick={() => setSub(k)}
            className={`px-4 py-2 rounded-lg text-sm border transition-colors ${sub === k ? "border-primary text-primary bg-primary/10" : "border-border text-muted-foreground hover:text-foreground"}`}>
            {k === "contact" ? `الرسائل (${contacts.length})` : `طلبات التوظيف (${jobs.length})`}
          </button>
        ))}
      </div>
      {loading && <div className="text-muted-foreground text-sm">جارٍ التحميل...</div>}
      {err && <div className="text-destructive text-sm">{err}</div>}
      
      {!loading && sub === "contact" && (
        <div className="space-y-3">
          {contacts.length === 0 && <div className="text-muted-foreground text-sm">لا توجد رسائل بعد.</div>}
          {contacts.slice(0, contactCount).map((r) => (
            <div key={r.id} className="bg-card/40 border border-border rounded-xl p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <div className="font-medium text-foreground">{r.name}</div>
                <div className="text-xs text-muted-foreground">{fmt(r.created_at)}</div>
              </div>
              <a href={`mailto:${r.email}`} className="text-xs text-primary" dir="ltr">{r.email}</a>
              <div className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">{r.message}</div>
            </div>
          ))}
          {contactCount < contacts.length && (
            <button onClick={() => setContactCount(c => c + 10)} className="w-full py-3 text-sm text-primary hover:bg-primary/10 rounded-xl transition-colors border border-primary/20">
              عرض المزيد ({contacts.length - contactCount} متبقي)
            </button>
          )}
        </div>
      )}

      {!loading && sub === "jobs" && (
        <div className="space-y-3">
          {jobs.length === 0 && <div className="text-muted-foreground text-sm">لا توجد طلبات بعد.</div>}
          {jobs.slice(0, jobCount).map((r) => (
            <div key={r.id} className="bg-card/40 border border-border rounded-xl p-4 space-y-2 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-medium text-foreground">{r.name}</div>
                <div className="text-xs text-muted-foreground">{fmt(r.created_at)}</div>
              </div>
              <div className="grid md:grid-cols-2 gap-x-4 gap-y-1 text-xs">
                <div><span className="text-muted-foreground">البريد: </span><span dir="ltr">{r.email}</span></div>
                {r.phone && <div><span className="text-muted-foreground">الهاتف: </span><span dir="ltr">{r.phone}</span></div>}
                {r.location && <div><span className="text-muted-foreground">السكن: </span>{r.location}</div>}
                {r.start_when && <div><span className="text-muted-foreground">البدء: </span>{r.start_when}</div>}
                {r.portfolio_url && (
                  <div className="md:col-span-2">
                    <span className="text-muted-foreground">الأعمال: </span>
                    <a href={r.portfolio_url} target="_blank" rel="noopener noreferrer" className="text-primary" dir="ltr">{r.portfolio_url}</a>
                  </div>
                )}
              </div>
              {r.why && <div><div className="text-xs text-muted-foreground mb-1">لماذا فَيّ؟</div><div className="whitespace-pre-wrap">{r.why}</div></div>}
              {r.skills && <div><div className="text-xs text-muted-foreground mb-1">المهارات</div><div className="whitespace-pre-wrap">{r.skills}</div></div>}
              {r.edge && <div><div className="text-xs text-muted-foreground mb-1">الإضافة الخاصة</div><div className="whitespace-pre-wrap">{r.edge}</div></div>}
            </div>
          ))}
          {jobCount < jobs.length && (
            <button onClick={() => setJobCount(c => c + 10)} className="w-full py-3 text-sm text-primary hover:bg-primary/10 rounded-xl transition-colors border border-primary/20">
              عرض المزيد ({jobs.length - jobCount} متبقي)
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, textarea, options }: { label: string; value: string; onChange: (v: string) => void; textarea?: boolean; options?: { value: string; label: string }[] }) {
  const isImage = /صورة|لوغو|logo|image|avatar/i.test(label);
  const [localVal, setLocalVal] = useState(value);
  
  useEffect(() => { setLocalVal(value); }, [value]);

  const onBlur = () => {
    if (localVal !== value) onChange(localVal);
  };

  return (
    <label className="block space-y-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      {options ? (
        <select value={localVal} onChange={(e) => { setLocalVal(e.target.value); onChange(e.target.value); }} className="w-full bg-card border border-border rounded-lg px-3 py-2 outline-none focus:border-primary">
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      ) : textarea ? (
        <textarea value={localVal} onChange={(e) => setLocalVal(e.target.value)} onBlur={onBlur} rows={4} className="w-full bg-card border border-border rounded-lg px-3 py-2 outline-none focus:border-primary" />
      ) : (
        <div className="flex gap-2 items-stretch">
          <input value={localVal} onChange={(e) => setLocalVal(e.target.value)} onBlur={onBlur} className="flex-1 bg-card border border-border rounded-lg px-3 py-2 outline-none focus:border-primary" />
          {isImage && <ImageUploadButton onUploaded={(url) => { setLocalVal(url); onChange(url); }} />}
        </div>
      )}
      {isImage && localVal && (
        <div className="relative inline-block mt-2">
          <img src={localVal} alt="" className="h-16 w-auto rounded border border-border object-cover bg-card" />
          <button type="button" onClick={() => { setLocalVal(""); onChange(""); }} className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 hover:scale-110 transition-transform shadow-lg">
            <Trash2 size={12} />
          </button>
        </div>
      )}
    </label>
  );
}

function ImageUploadButton({ onUploaded }: { onUploaded: (url: string) => void }) {
  const upload = useServerFn(uploadImage);
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const onPick = async (file: File) => {
    const token = localStorage.getItem("faii_admin_token");
    if (!token) return;
    if (file.size > 8 * 1024 * 1024) { alert("الحد الأقصى 8MB"); return; }
    setBusy(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(",")[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const res = await upload({ data: { token, filename: file.name, contentType: file.type || "image/jpeg", base64 } });
      onUploaded(res.url);
      toast.success("تم رفع الصورة");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "فشل الرفع");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };
  return (
    <>
      <input ref={inputRef} type="file" accept="image/*" hidden
        onChange={(e) => e.target.files?.[0] && onPick(e.target.files[0])} />
      <button type="button" onClick={() => inputRef.current?.click()} disabled={busy}
        className="inline-flex items-center gap-1.5 px-3 rounded-lg border border-border text-xs text-muted-foreground hover:text-primary hover:border-primary disabled:opacity-60">
        <Upload size={14} /> {busy ? "..." : "رفع"}
      </button>
    </>
  );
}

function HeroEditor({ content, setContent }: { content: SiteContent; setContent: (c: SiteContent) => void }) {
  const h = content.hero;
  const set = (p: Partial<SiteContent["hero"]>) => setContent({ ...content, hero: { ...h, ...p } });
  return (
    <div className="space-y-3 bg-card/40 border border-border rounded-xl p-5">
      <Field label="نص علوي صغير (Kicker)" value={h.kicker} onChange={(v) => set({ kicker: v })} />
      <Field label="السطر الأول" value={h.title1} onChange={(v) => set({ title1: v })} />
      <Field label="الكلمة المُبرَزة" value={h.titleHighlight} onChange={(v) => set({ titleHighlight: v })} />
      <Field label="السطر الثاني (التاغ لاين)" value={h.tagline ?? ""} onChange={(v) => set({ tagline: v })} />
      <Field label="الوصف" value={h.subtitle} onChange={(v) => set({ subtitle: v })} textarea />
      <Field label="رابط الشوريل (YouTube)" value={content.showreelUrl} onChange={(v) => setContent({ ...content, showreelUrl: v })} />
    </div>
  );
}

function AboutEditor({ content, setContent }: { content: SiteContent; setContent: (c: SiteContent) => void }) {
  const a = content.about;
  const set = (p: Partial<SiteContent["about"]>) => setContent({ ...content, about: { ...a, ...p } });
  return (
    <div className="space-y-3 bg-card/40 border border-border rounded-xl p-5">
      <Field label="العنوان" value={a.title} onChange={(v) => set({ title: v })} />
      <Field label="النبذة" value={a.body} onChange={(v) => set({ body: v })} textarea />
      <Field label="أهدافنا" value={a.goals} onChange={(v) => set({ goals: v })} textarea />
      <Field label="طموحنا" value={a.ambition} onChange={(v) => set({ ambition: v })} textarea />
    </div>
  );
}

function ContactEditor({ content, setContent }: { content: SiteContent; setContent: (c: SiteContent) => void }) {
  const c = content.contact;
  const set = (p: Partial<SiteContent["contact"]>) => setContent({ ...content, contact: { ...c, ...p } });
  return (
    <div className="grid md:grid-cols-2 gap-3 bg-card/40 border border-border rounded-xl p-5">
      <Field label="الهاتف الأساسي" value={c.phone} onChange={(v) => set({ phone: v })} />
      <Field label="الهاتف الثانوي" value={c.phone2 || ""} onChange={(v) => set({ phone2: v })} />
      <Field label="الإيميل" value={c.email} onChange={(v) => set({ email: v })} />
      <Field label="العنوان" value={c.address} onChange={(v) => set({ address: v })} />
      <Field label="Instagram" value={c.instagram} onChange={(v) => set({ instagram: v })} />
      <Field label="Facebook" value={c.facebook} onChange={(v) => set({ facebook: v })} />
      <Field label="LinkedIn" value={c.linkedin} onChange={(v) => set({ linkedin: v })} />
      <Field label="Behance" value={c.behance} onChange={(v) => set({ behance: v })} />
    </div>
  );
}

type FieldDef<T> = { k: keyof T & string; l: string; textarea?: boolean; options?: { value: string; label: string }[] };

function SortableRow<T extends Record<string, string>>({
  id, item, idx, fields, onChange, onRemove,
}: {
  id: string;
  item: T;
  idx: number;
  fields: FieldDef<T>[];
  onChange: (k: keyof T & string, v: string) => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const isLikelyNew = !item[fields[0]?.k];
  const [expanded, setExpanded] = useState(isLikelyNew);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  const displayTitle = item.title || item.name || item.value || `عنصر #${idx + 1}`;

  return (
    <>
      {expanded && <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 animate-in fade-in duration-300" onClick={() => setExpanded(false)} />}
      <div ref={setNodeRef} style={style} className={`bg-card/40 border border-border rounded-xl p-4 space-y-2 relative transition-all duration-300 ${expanded ? "z-50 ring-2 ring-primary shadow-2xl bg-card scale-[1.01]" : "z-10"}`}>
        <div className="flex items-center gap-3">
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label="سحب لإعادة الترتيب"
            className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-primary p-1.5 rounded hover:bg-primary/10 touch-none shrink-0"
          >
            <GripVertical size={16} />
          </button>
          <button onClick={() => setExpanded(!expanded)} className="flex-1 text-right font-medium text-sm text-foreground hover:text-primary py-1 truncate">
            {displayTitle}
          </button>
          <button onClick={onRemove}
            className="shrink-0 text-destructive/70 hover:text-destructive p-1.5 rounded hover:bg-destructive/10">
            <Trash2 size={16} />
          </button>
        </div>
        {expanded && (
          <div className="pt-4 space-y-3 border-t border-border mt-3 animate-in slide-in-from-top-4 fade-in duration-300 relative z-50">
            {fields.map((f) => (
              <Field key={f.k} label={f.l} value={String(item[f.k] ?? "")} textarea={f.textarea} options={f.options}
                onChange={(v) => onChange(f.k, v)} />
            ))}
            <div className="pt-2">
              <button onClick={() => setExpanded(false)} className="w-full py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors">
                تم التعديل
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function ListEditor<T extends Record<string, string>>({
  items, setItems, fields, blank,
}: {
  items: T[];
  setItems: (v: T[]) => void;
  fields: FieldDef<T>[];
  blank: T;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  
  const [visibleCount, setVisibleCount] = useState(10);
  const visibleItems = items.slice(0, visibleCount);
  const ids = visibleItems.map((_, i) => `row-${i}`);

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIndex = ids.indexOf(String(active.id));
    const newIndex = ids.indexOf(String(over.id));
    if (oldIndex < 0 || newIndex < 0) return;
    setItems(arrayMove(items, oldIndex, newIndex));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <p className="text-xs text-muted-foreground">اسحب من المقبض <GripVertical size={12} className="inline" /> لإعادة الترتيب، ثم اضغط "حفظ" أعلى الصفحة.</p>
      </div>
      
      <button onClick={() => { setItems([{ ...blank }, ...items]); setVisibleCount(v => v + 1); }}
        className="w-full border border-dashed border-border rounded-xl py-4 mb-2 text-muted-foreground hover:text-primary hover:border-primary inline-flex items-center justify-center gap-2">
        <Plus size={16} /> إضافة عنصر
      </button>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          {visibleItems.map((it, idx) => (
            <SortableRow
              key={ids[idx]}
              id={ids[idx]}
              item={it}
              idx={idx}
              fields={fields}
              onChange={(k, v) => {
                const next = [...items];
                next[idx] = { ...next[idx], [k]: v };
                setItems(next);
              }}
              onRemove={() => { if(window.confirm("هل أنت متأكد من الحذف؟")) setItems(items.filter((_, i) => i !== idx)); }}
            />
          ))}
        </SortableContext>
      </DndContext>
      
      {visibleCount < items.length && (
        <button onClick={() => setVisibleCount(v => v + 10)} className="w-full py-3 text-sm text-primary hover:bg-primary/10 rounded-xl transition-colors border border-primary/20">
          عرض المزيد ({items.length - visibleCount} متبقي)
        </button>
      )}
    </div>
  );
}
