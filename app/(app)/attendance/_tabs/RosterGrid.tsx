"use client";
/** Editable week grid of the shift roster (admins). One select per employee and day; changed cells are highlighted. */
import { useState, useTransition } from "react";
import { Save } from "lucide-react";
import type { ActionResult } from "@/lib/action";
import { Button } from "@/components/ui";
import { useToast } from "@/components/ui/client";

export interface GridDay { ymd: string; top: string; num: number; past: boolean; today: boolean; weekend: boolean; holiday: string | null }
export interface GridRow { id: string; name: string; sub: string; usual: string; values: Record<string, string> }
export interface GridShift { id: string; label: string; tone: string }

export function RosterGrid({ action, days, rows, shifts }: { action: (prev: ActionResult | null, fd: FormData) => Promise<ActionResult>; days: GridDay[]; rows: GridRow[]; shifts: GridShift[] }) {
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(rows.flatMap((r) => days.map((d) => [`${r.id}|${d.ymd}`, r.values[d.ymd] ?? ""]))));
  const [saved, setSaved] = useState(values);
  const [pending, start] = useTransition();
  const toast = useToast();
  const dirty = Object.keys(values).filter((k) => values[k] !== saved[k]).length;
  const toneOf = (v: string) => (v === "" ? "border-line bg-white text-muted" : v === "OFF" ? "border-slate-300 bg-slate-100 text-slate-700" : shifts.find((x) => x.id === v)?.tone ?? "border-line bg-white");

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      const fd = new FormData();
      for (const [k, v] of Object.entries(values)) fd.set(`c|${k}`, v);
      start(async () => { const r = await action(null, fd); if (r.ok) setSaved(values); toast(r.ok ? r.message ?? "Saved" : r.error ?? "Something went wrong", r.ok); });
    }}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 min-w-48 border-b border-line bg-canvas px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-muted">Employee</th>
              {days.map((d) => (
                <th key={d.ymd} className={`min-w-36 border-b border-line px-2 py-2 text-center text-[12px] font-medium ${d.today ? "bg-brand-50 text-brand-700" : "bg-canvas/60 text-muted"}`}>
                  <div>{d.top} <span className="text-ink">{d.num}</span></div>
                  <div className="text-[10.5px] font-normal">{d.holiday ? `Holiday: ${d.holiday}` : d.weekend ? "Weekend" : d.today ? "Today" : " "}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="sticky left-0 z-10 bg-white px-4 py-2">
                  <div className="max-w-48 truncate text-[13px] font-medium text-ink">{r.name}</div>
                  <div className="max-w-48 truncate text-[11px] text-muted">{r.sub}</div>
                  <div className="max-w-48 truncate text-[11px] text-muted">Usual: {r.usual}</div>
                </td>
                {days.map((d) => {
                  const k = `${r.id}|${d.ymd}`, v = values[k] ?? "";
                  return (
                    <td key={d.ymd} className="p-1.5">
                      <select aria-label={`${r.name}, ${d.top} ${d.num}`} value={v} disabled={d.past || pending}
                        onChange={(e) => setValues((cur) => ({ ...cur, [k]: e.target.value }))}
                        className={`h-9 w-full rounded-lg border px-2 text-[12.5px] font-medium outline-none focus:ring-2 focus:ring-brand-500/40 disabled:cursor-not-allowed disabled:opacity-60 ${toneOf(v)} ${v !== saved[k] ? "ring-2 ring-amber-400" : ""}`}>
                        <option value="">{d.weekend ? "Usual (off)" : "Usual shift"}</option>
                        <option value="OFF">Day off</option>
                        {shifts.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
                      </select>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
        <p className="text-[13px] text-muted">{dirty ? `${dirty} unsaved change${dirty === 1 ? "" : "s"} (outlined in amber).` : "Pick a shift or a day off for any date from today onward. Past dates are locked."}</p>
        <div className="flex gap-2">
          {dirty > 0 && <Button type="button" variant="ghost" onClick={() => setValues(saved)}>Undo changes</Button>}
          <Button type="submit" disabled={pending || dirty === 0}><Save className="h-4 w-4" />{pending ? "Saving..." : "Save roster"}</Button>
        </div>
      </div>
    </form>
  );
}
