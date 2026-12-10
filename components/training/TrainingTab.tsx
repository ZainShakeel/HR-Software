import { db } from "@/lib/db";
import { Section } from "@/components/ui";
import { AddTraining, TrainingTable } from "./TrainingParts";

/** Profile tab: one employee's courses and certifications. */
export async function TrainingTab({ employeeId, companyId, today, canAdd, admin, selfId }: { employeeId: string; companyId: string; today: Date; canAdd: boolean; admin: boolean; selfId: string | null }) {
  const rows = await db.trainingRecord.findMany({ where: { companyId, employeeId }, orderBy: [{ completedOn: "desc" }] });
  return (
    <Section padded={false} title="Training and certifications" description="Courses completed and certificates earned" actions={canAdd ? <AddTraining today={today} /> : undefined}>
      <TrainingTable rows={rows} now={today} canDelete={() => admin || employeeId === selfId} />
    </Section>
  );
}
