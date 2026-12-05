/** My shifts for the next two weeks: rostered shifts and days off, holidays, and the usual shift on other days. */
import { StyleSheet, Text, View } from "react-native";
import { clock, day } from "@/lib/api";
import { useLoad } from "@/lib/useLoad";
import { Badge, Card, Empty, LoadState, Screen } from "@/components/ui";
import { C } from "@/lib/theme";

interface RosterDay { date: string; rostered: boolean; holiday: string | null; off: boolean; shift: { name: string; start: string; end: string; flexible: boolean } | null }

export default function Roster() {
  const { data, error, loading, refreshing, reload } = useLoad<{ days: RosterDay[] }>("roster");
  if (!data) return <Screen><LoadState loading={loading} error={error} onRetry={() => reload()} /></Screen>;
  return (
    <Screen refreshing={refreshing} onRefresh={() => reload(true)}>
      {data.days.length === 0 ? <Empty icon="calendar-outline" title="No roster" text="Your account is not linked to an employee profile." /> : (
        <Card style={{ paddingVertical: 4 }}>
          {data.days.map((d, i) => (
            <View key={d.date} style={[st.row, i > 0 && st.sep]}>
              <View style={{ flex: 1 }}>
                <Text style={st.date}>{i === 0 ? "Today" : i === 1 ? "Tomorrow" : day(d.date, false)}</Text>
                <Text style={st.sub}>{d.holiday ? `Holiday: ${d.holiday}` : d.off ? "Day off" : d.shift ? `${d.shift.name}${d.shift.flexible ? " · flexible hours" : ` · ${clock(d.shift.start)} to ${clock(d.shift.end)}`}` : ""}</Text>
              </View>
              {d.holiday && d.off ? <Badge label="Holiday" tone="violet" /> : d.off ? <Badge label="Off" tone="gray" /> : d.rostered ? <Badge label="Rostered" tone="blue" /> : <Badge label="Usual" tone="green" />}
            </View>
          ))}
        </Card>
      )}
      <Text style={st.foot}>"Rostered" is a shift your HR team set for that date. "Usual" follows your normal shift.</Text>
    </Screen>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 13 },
  sep: { borderTopWidth: 1, borderTopColor: C.line },
  date: { fontSize: 15.5, fontWeight: "700", color: C.ink },
  sub: { marginTop: 2, fontSize: 13.5, color: C.muted },
  foot: { fontSize: 13, color: C.muted, lineHeight: 19, textAlign: "center" },
});
