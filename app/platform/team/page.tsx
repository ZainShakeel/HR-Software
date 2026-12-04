import { requirePlatform } from "@/lib/session";
import { PageHeader } from "@/components/ui";
import { TeamPanel } from "@/components/platform/Team";

export const metadata = { title: "Team" };

/** Super admins only: add admins and super admins, choose what each admin may open, deactivate accounts. */
export default async function TeamPage() {
  const s = await requirePlatform("team");
  return (
    <>
      <PageHeader title="Team" description="People who can sign in to this console. Add an admin and tick the sections they may open, or add another super admin." />
      <TeamPanel meId={s.userId} owner={s.owner} />
    </>
  );
}
