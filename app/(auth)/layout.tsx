import Image from "next/image";
import Link from "next/link";
import { Toaster } from "@/components/ui/client";

const POINTS = [
  ["People", "Employee records, documents and a live org chart"],
  ["Time", "Geofenced attendance, shifts and leave with automatic balances"],
  ["Pay", "One-click payroll with tax, EOBI, loans and payslips"],
  ["Grow", "Hiring pipeline, onboarding checklists and performance reviews"],
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <Toaster>
      <div className="grid min-h-dvh bg-ivory lg:grid-cols-[1fr_1.05fr]">
        <div className="flex flex-col px-6 py-7 sm:px-12">
          <Link href="/" className="inline-flex items-center"><Image src="/nexhr-logo.png" alt="NexHR" width={150} height={62} priority className="h-11 w-auto" /></Link>
          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10 [&_h1]:font-display [&_h1]:text-[30px] [&_h1]:font-medium">{children}</div>
          <p className="text-xs text-muted">© {new Date().getFullYear()} NexHR. Smarter People. Stronger Business.</p>
        </div>
        <div className="relative hidden overflow-hidden bg-noir-950 lg:block">
          <div className="absolute inset-0 bg-[radial-gradient(70%_55%_at_75%_10%,rgba(15,143,99,0.35),transparent_60%),radial-gradient(50%_40%_at_10%_95%,rgba(212,182,118,0.16),transparent_60%)]" />
          <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,0.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.6)_1px,transparent_1px)] [background-size:56px_56px]" />
          <div className="relative flex h-full flex-col justify-center px-14 xl:px-20">
            <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-300"><span className="h-px w-8 bg-gold-400/70" />The complete HR suite</div>
            <h2 className="mt-5 max-w-lg font-display text-[42px] font-light leading-[1.1] tracking-tight text-ivory">One place for your people, time and <em className="text-gold-300">payroll</em>.</h2>
            <dl className="mt-10 max-w-lg divide-y divide-white/10 border-y border-white/10">
              {POINTS.map(([k, v]) => (
                <div key={k} className="flex gap-6 py-4">
                  <dt className="w-16 shrink-0 font-display text-lg text-gold-300">{k}</dt>
                  <dd className="text-[15px] leading-relaxed text-ivory/70">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </Toaster>
  );
}
