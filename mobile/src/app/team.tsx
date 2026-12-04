import { StyleSheet, Text, View } from "react-native";
import { clock, day, type TeamPerson } from "@/lib/api";
import { useLoad } from "@/lib/useLoad";
import { Badge, Card, Empty, LoadState, Screen, toneOf } from "@/components/ui";
import { C } from "@/lib/theme";

export default function Team() {
  const { data, error, loading, refreshing, reload } = useLoad<{ date: string; people: TeamPerson[] }>("team/today");
  const count = (codes: string[]) => data?.people.filter((p) => codes.includes(p.code)).length ?? 0;
  return (
    <Screen refreshing={refreshing} onRefresh={() => reload(true)}>
      {!data ? <LoadState loading={loading} error={error} onRetry={() => reload()} /> : data.people.length === 0
        ? <Empty icon="people-outline" title="No one reports to you yet" />
        : (
          <>
            <Text style={st.date}>{day(data.date)}</Text>
            <View style={st.stats}>
              {[["In", count(["P", "L", "HD"]), C.green], ["Late", count(["L"]), C.amber], ["On leave", count(["LV", "UL"]), C.sky], ["Absent", count(["A"]), C.red]].map(([l, v, c]) => (
                <Card key={String(l)} style={st.stat}><Text style={[st.statValue, { color: String(c) }]}>{String(v)}</Text><Text style={st.statLabel}>{String(l)}</Text></Card>
              ))}
            </View>
            <Card style={{ paddingVertical: 4 }}>
              {data.people.map((p, i) => (
                <View key={p.id} style={[st.row, i > 0 && st.line]}>
                  <View style={{ flex: 1 }}>
                    <Text style={st.name}>{p.name}</Text>
                    <Text style={st.sub}>{p.leave ?? (p.checkIn ? `In ${clock(p.checkIn)}${p.checkOut ? `, out ${clock(p.checkOut)}` : ""}` : p.designation ?? "")}</Text>
                  </View>
                  <Badge label={p.label} tone={toneOf(p.code)} />
                </View>
              ))}
            </Card>
          </>
        )}
    </Screen>
  );
}
const st = StyleSheet.create({
  date: { fontSize: 14, color: C.muted, textAlign: "center" },
  stats: { flexDirection: "row", gap: 10 },
  stat: { flex: 1, alignItems: "center", paddingVertical: 14, paddingHorizontal: 4 },
  statValue: { fontSize: 22, fontWeight: "800" },
  statLabel: { marginTop: 2, fontSize: 12.5, color: C.muted, fontWeight: "600" },
  row: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 12 },
  line: { borderTopWidth: 1, borderTopColor: "#EEF0F6" },
  name: { fontSize: 15, fontWeight: "700", color: C.ink },
  sub: { marginTop: 2, fontSize: 13.5, color: C.muted },
});
