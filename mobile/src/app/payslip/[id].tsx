import { StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { money, type Payslip } from "@/lib/api";
import { useLoad } from "@/lib/useLoad";
import { Badge, Card, LoadState, Screen, SectionTitle } from "@/components/ui";
import { C } from "@/lib/theme";

export default function PayslipScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: p, error, loading, refreshing, reload } = useLoad<Payslip>(`payslips/${id}`);
  if (!p) return <Screen><LoadState loading={loading} error={error} onRetry={() => reload()} /></Screen>;
  const Lines = ({ rows, total, label }: { rows: { name: string; amount: number }[]; total: number; label: string }) => (
    <Card>
      {rows.length === 0 && <Text style={st.none}>None</Text>}
      {rows.map((l, i) => <View key={`${l.name}-${i}`} style={st.line}><Text style={st.lineName}>{l.name}</Text><Text style={st.lineAmt}>{money(l.amount, p.currency)}</Text></View>)}
      <View style={[st.line, st.totalRow]}><Text style={st.totalName}>{label}</Text><Text style={st.totalAmt}>{money(total, p.currency)}</Text></View>
    </Card>
  );
  return (
    <Screen refreshing={refreshing} onRefresh={() => reload(true)}>
      <Card style={st.hero}>
        <Text style={st.heroLabel}>Net pay · {p.label}</Text>
        <Text style={st.heroValue}>{money(p.netPay, p.currency)}</Text>
        <View style={{ marginTop: 10, flexDirection: "row", gap: 8, alignItems: "center" }}>
          <Badge label={p.isPaid ? "Paid" : "Approved, payment pending"} tone={p.isPaid ? "green" : "amber"} />
          {!!p.designation && <Text style={st.heroSub} numberOfLines={1}>{p.designation}{p.department ? ` · ${p.department}` : ""}</Text>}
        </View>
      </Card>
      <SectionTitle>Earnings</SectionTitle>
      <Lines rows={p.earnings} total={p.totalEarnings} label="Total earnings" />
      <SectionTitle>Deductions</SectionTitle>
      <Lines rows={p.deductions} total={p.totalDeductions} label="Total deductions" />
      <SectionTitle>Days</SectionTitle>
      <Card style={st.days}>
        {[["Working", p.days.working], ["Paid", p.days.paid], ["Present", p.days.present], ["Absent", p.days.absent], ["Paid leave", p.days.paidLeave], ["Unpaid leave", p.days.unpaidLeave], ["Late", p.days.late]].map(([k, v]) => (
          <View key={String(k)} style={st.day}><Text style={st.dayValue}>{String(v)}</Text><Text style={st.dayLabel}>{String(k)}</Text></View>
        ))}
      </Card>
      <Text style={st.foot}>For the official payslip to print or share, open Payroll on the NexHR website.</Text>
    </Screen>
  );
}
const st = StyleSheet.create({
  hero: { backgroundColor: C.navy, borderColor: C.navy },
  heroLabel: { color: "rgba(255,255,255,0.7)", fontSize: 14 },
  heroValue: { marginTop: 4, color: C.white, fontSize: 30, fontWeight: "800", letterSpacing: -0.5 },
  heroSub: { flex: 1, color: "rgba(255,255,255,0.7)", fontSize: 13 },
  line: { flexDirection: "row", justifyContent: "space-between", gap: 12, paddingVertical: 8 },
  lineName: { flex: 1, fontSize: 14.5, color: C.ink },
  lineAmt: { fontSize: 14.5, color: C.ink, fontVariant: ["tabular-nums"] },
  totalRow: { marginTop: 4, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line },
  totalName: { flex: 1, fontSize: 15, fontWeight: "800", color: C.ink },
  totalAmt: { fontSize: 15, fontWeight: "800", color: C.ink, fontVariant: ["tabular-nums"] },
  none: { fontSize: 14, color: C.muted, paddingVertical: 6 },
  days: { flexDirection: "row", flexWrap: "wrap", rowGap: 14 },
  day: { width: "25%", alignItems: "center" },
  dayValue: { fontSize: 18, fontWeight: "800", color: C.ink },
  dayLabel: { marginTop: 2, fontSize: 12, color: C.muted, textAlign: "center" },
  foot: { fontSize: 12.5, color: C.muted, textAlign: "center", lineHeight: 18 },
});
