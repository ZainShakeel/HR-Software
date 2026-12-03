import { Logo } from "@/components/Logo";
import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center bg-white px-6">
      <div className="max-w-md text-center">
        <Logo size={36} className="mx-auto" />
        <p className="mt-10 font-display text-[88px] font-extrabold leading-none tracking-tighter text-brand-600">404</p>
        <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink">This page does not exist</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">The link may be old or the address mistyped.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="inline-flex h-11 items-center rounded-lg bg-brand-600 px-5 text-[14.5px] font-semibold text-white hover:bg-brand-700">Go to the home page</Link>
          <Link href="/login" className="inline-flex h-11 items-center rounded-lg border border-line px-5 text-[14.5px] font-semibold text-ink hover:bg-canvas">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
