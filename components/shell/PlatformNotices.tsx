"use client";
import { useEffect, useState } from "react";
import { Info, TriangleAlert, X } from "lucide-react";

type N = { id: string; title: string; body: string; tone: string };
/** Banners from the platform team. Dismissal is remembered in this browser only. */
export function PlatformNotices({ notices }: { notices: N[] }) {
  const [gone, setGone] = useState<string[]>([]);
  useEffect(() => { try { setGone(JSON.parse(localStorage.getItem("nx-notices") ?? "[]")); } catch { /* storage blocked */ } }, []);
  const hide = (id: string) => { const next = [...gone, id]; setGone(next); try { localStorage.setItem("nx-notices", JSON.stringify(next.slice(-50))); } catch { /* ignore */ } };
  const shown = notices.filter((n) => !gone.includes(n.id));
  if (!shown.length) return null;
  return (
    <div className="mb-5 space-y-2">
      {shown.map((n) => (
        <div key={n.id} role="status" className={`flex items-start gap-3 rounded-xl px-4 py-3 text-sm ring-1 ${n.tone === "WARNING" ? "bg-amber-50 text-amber-900 ring-amber-200" : "bg-brand-50 text-brand-900 ring-brand-200"}`}>
          {n.tone === "WARNING" ? <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" /> : <Info className="mt-0.5 h-4 w-4 shrink-0" />}
          <p className="min-w-0 flex-1"><span className="font-semibold">{n.title}.</span> {n.body}</p>
          <button type="button" onClick={() => hide(n.id)} aria-label="Dismiss" className="shrink-0 rounded p-0.5 hover:bg-black/5"><X className="h-4 w-4" /></button>
        </div>
      ))}
    </div>
  );
}
