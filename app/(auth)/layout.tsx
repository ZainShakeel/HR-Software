import { Logo } from "@/components/Logo";
import Link from "next/link";
import { Check } from "lucide-react";
import { Toaster } from "@/components/ui/client";
import { InstallApp, InstallButton } from "@/components/pwa/Pwa";

const POINTS = [
  "Employee records, documents and org chart",
  "Attendance with office geofencing, shifts and leave balances",
  "Monthly payroll with tax, deductions, loans and payslips",
  "Hiring pipeline, onboarding checklists and performance reviews",
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <Toaster>
      <div className="grid min-h-dvh bg-white lg:grid-cols-[1fr_1fr]">
        <div className="flex flex-col px-6 py-7 sm:px-12">
          <Link href="/" className="inline-flex items-center gap-2.5 self-start">
            <Logo size={36} />
          </Link>
          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10 [&_h1]:font-display [&_h1]:text-[28px] [&_h1]:font-bold">{children}</div>
          <p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-muted"><span>© {new Date().getFullYear()} NexHR</span><InstallButton className="inline-flex min-h-9 items-center gap-1.5 font-medium text-brand-700 hover:underline" /></p>
        </div>
        <div className="hidden bg-noir-900 lg:flex lg:flex-col lg:justify-center lg:px-16 xl:px-24">
          <p className="text-[13px] font-semibold text-brand-300">HR, attendance and payroll</p>
          <h2 className="mt-3 max-w-md font-display text-[34px] font-bold leading-[1.15] tracking-tight text-white">Run the whole month from one workspace.</h2>
          <ul className="mt-8 max-w-md space-y-4">
            {POINTS.map((t) => (
              <li key={t} className="flex gap-3 text-[15px] leading-relaxed text-white/75">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-500 text-white"><Check className="h-3 w-3" strokeWidth={3} /></span>{t}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <InstallApp />
    </Toaster>
  );
}
