import { CalendarDays } from "lucide-react";
import { db } from "@/lib/db";
import { appUrl } from "@/lib/notify";
import { Section } from "@/components/ui";
import { ActionButton } from "@/components/ui/client";
import { newCalendarLink, removeCalendarLink } from "@/app/calendar-actions";

export async function CalendarFeed({ userId }: { userId: string }) {
  const u = await db.user.findUnique({ where: { id: userId }, select: { calendarToken: true } });
  const url = u?.calendarToken ? appUrl(`/api/calendar/${u.calendarToken}.ics`) : null;
  return (
    <Section title="Calendar link" description="Add your holidays and approved leave to Google Calendar, Outlook or your phone." className="mb-6">
      {url ? (
        <>
          <p className="mb-2 text-sm text-muted">In your calendar app choose &quot;Add by URL&quot; (Google: Other calendars, From URL) and paste this link. Anyone with the link can see it, so keep it private.</p>
          <code className="block break-all rounded-lg bg-canvas px-3 py-2 text-[12.5px] text-ink">{url}</code>
          <div className="mt-3 flex gap-2">
            <ActionButton action={newCalendarLink} variant="outline" confirm="Make a new link? The old one stops working.">New link</ActionButton>
            <ActionButton action={removeCalendarLink} variant="ghost" className="text-red-600 hover:bg-red-50">Switch off</ActionButton>
          </div>
        </>
      ) : <ActionButton action={newCalendarLink} variant="outline"><CalendarDays className="h-4 w-4" />Create my calendar link</ActionButton>}
    </Section>
  );
}
