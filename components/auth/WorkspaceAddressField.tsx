import { Field } from "@/components/ui";
import { WORKSPACE_DOMAIN } from "@/lib/tenant-host";

/** "Workspace address" input with the domain shown as a suffix: [ acme ] .nexhr.co */
export function WorkspaceAddressField({ defaultValue, required, hint }: { defaultValue?: string; required?: boolean; hint?: string }) {
  return (
    <Field label="Workspace address" required={required} hint={hint ?? "Letters, numbers and hyphens. Leave blank to use the company name."}>
      <span className="flex h-9 items-stretch overflow-hidden rounded-lg border border-line bg-white focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20">
        <input name="slug" defaultValue={defaultValue} required={required} minLength={3} maxLength={40} pattern="[A-Za-z0-9\-]+" autoCapitalize="none" spellCheck={false} placeholder="yourcompany"
          className="min-w-0 flex-1 bg-transparent px-3 text-sm text-ink placeholder:text-muted/70 focus:outline-none" />
        <span className="flex shrink-0 items-center border-l border-line bg-canvas px-3 text-[13px] text-muted">.{WORKSPACE_DOMAIN}</span>
      </span>
    </Field>
  );
}
