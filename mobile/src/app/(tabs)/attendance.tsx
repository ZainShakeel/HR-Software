/** My attendance, one month at a time. */
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { clock, day, hours, type AttendanceMonth } from "@/lib/api";
import { useLoad } from "@/lib/useLoad";
import { Badge, Card, Empty, LoadState, Screen, toneOf } from "@/components/ui";
import { C } from "@/lib/theme";

const shift = (ym: string, n: number) => { const [y, m] = ym.split("-").map(Number); const d = new Date(Date.UTC(y, m - 1 + n, 1)); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`; };
const thisMonth = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };

export default function Attendance() {
  const [month, setMonth] = useState(thisMonth());
  const { data, error, loading, refreshing, reload } = useLoad<AttendanceMonth>(`attendance?month=${month}`);
  const s = data?.summary;
  return (
    <Screen refreshing={refreshing} onRefresh={() => reload(true)}>
      <Card style={st.switch}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous month" onPress={() => setMonth(shift(month, -1))} style={st.arrow}><Ionicons name="chevron-back" size={20} color={C.ink} /></Pressable>
        <Text style={st.month}>{data?.label ?? " "}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Next month" disabled={month >= thisMonth()} onPress={() => setMonth(shift(month, 1))} style={[st.arrow, month >= thisMonth() && { opacity: 0.35 }]}><Ionicons name="chevron-forward" size={20} color={C.ink} /></Pressable>
      </Card>
      {!data ? <LoadState loading={loading} error={error} onRetry={() => reload()} /> : (
        <>
          {s && (
            <View style={st.stats}>
              {[["Present", s.present, C.green], ["Late", s.late, C.amber], ["Absent", s.absent, C.red], ["Leave", s.leave, C.sky]].map(([label, value, color]) => (
                <Card key={String(label)} style={st.stat}><Text style={[st.statValue, { color: String(color) }]}>{String(value)}</Text><Text style={st.statLabel}>{String(label)}</Text></Card>
              ))}
            </View>
          )}
          {s && <Text style={st.total}>Worked {hours(s.workedMinutes)} over {s.workingDays} working day{s.workingDays === 1 ? "" : "s"}</Text>}
          {data.days.length === 0 ? <Empty icon="calendar-outline" title="Nothing recorded for this month" /> : (
            <Card style={{ paddingVertical: 4 }}>
              {data.days.map((d, i) => (
                <View key={d.date} style={[st.row, i > 0 && st.rowLine]}>
                  <View style={{ flex: 1 }}>
                    <Text style={st.date}>{day(d.date, false)}</Text>
                    <Text style={st.sub}>{d.holiday ?? d.leave ?? (d.checkIn ? `${clock(d.checkIn)} to ${d.checkOut ? clock(d.checkOut) : "..."}${d.workedMinutes ? ` · ${hours(d.workedMinutes)}` : ""}` : "No check-in")}</Text>
                  </View>
                  <Badge label={d.label} tone={toneOf(d.code)} />
                </View>
              ))}
            </Card>
          )}
        </>
      )}
    </Screen>
  );
}

const st = StyleSheet.create({
  switch: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 8, paddingHorizontal: 8 },
  arrow: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 12 },
  month: { fontSize: 17, fontWeight: "800", color: C.ink },
  stats: { flexDirection: "row", gap: 10 },
  stat: { flex: 1, alignItems: "center", paddingVertical: 14, paddingHorizontal: 4 },
  statValue: { fontSize: 22, fontWeight: "800" },
  statLabel: { marginTop: 2, fontSize: 12.5, color: C.muted, fontWeight: "600" },
  total: { fontSize: 13.5, color: C.muted, textAlign: "center" },
  row: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 12 },
  rowLine: { borderTopWidth: 1, borderTopColor: "#EEF0F6" },
  date: { fontSize: 15, fontWeight: "700", color: C.ink },
  sub: { marginTop: 2, fontSize: 13.5, color: C.muted },
});
