import Link from "next/link";
import { redirect } from "next/navigation";
import { getPendingLogin } from "@/lib/two-step";
import { Field, Input } from "@/components/ui";
import { ActionForm } from "@/components/ui/client";
import { verifyTwoStep } from "../../actions";

export const metadata = { title: "Two-step verification" };

export default async function VerifyPage() {
  if (!(await getPendingLogin())) redirect("/login");
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Enter your code</h1>
      <p className="mt-1 text-sm text-muted">Your password is correct. Open the authenticator app on your phone and enter the 6-digit code shown for NexHR.</p>
      <ActionForm action={verifyTwoStep} submitLabel="Verify and sign in" className="mt-6 [&_button[type=submit]]:h-10 [&_button[type=submit]]:w-full" resetOnSuccess={false}>
        <Field label="Code" hint="Lost your phone? Enter one of your recovery codes instead.">
          <Input name="code" inputMode="text" autoComplete="one-time-code" autoCapitalize="none" autoCorrect="off" spellCheck={false} required autoFocus maxLength={12} className="text-center font-mono text-lg tracking-[0.3em]" />
        </Field>
      </ActionForm>
      <p className="mt-6 text-sm text-muted">No phone and no recovery code? Ask your HR admin to switch two-step verification off for your account. <Link href="/login" className="font-medium text-brand-700 hover:underline">Back to sign in</Link></p>
    </>
  );
}
