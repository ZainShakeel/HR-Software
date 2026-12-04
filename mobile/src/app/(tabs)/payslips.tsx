import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { money, type PayslipRow } from "@/lib/api";
import { useLoad } from "@/lib/useLoad";
import { Badge, Card, Empty, IconTile, LoadState, Screen } from "@/components/ui";
import { C } from "@/lib/theme";

export default function Payslips() {
  const router = useRouter();
  const { data, error, loading, refreshing, reload } = useLoad<{ currency: string; payslips: PayslipRow[] }>("payslips");
  return (
    <Screen refreshing={refreshing} onRefresh={() => reload(true)}>
      {!data ? <LoadState loading={loading} error={error} onRetry={() => reload()} /> : data.payslips.length === 0
        ? <Empty icon="wallet-outline" title="No payslips yet" text="Your payslip appears here once payroll for the month is approved." />
        : data.payslips.map((p) => (
          <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={`Payslip for ${p.label}`} onPress={() => router.push(`/payslip/${p.id}`)}>
            <Card style={st.row}>
              <IconTile name="receipt-outline" tone="green" />
              <View style={{ flex: 1 }}>
                <Text style={st.month}>{p.label}</Text>
                <Text style={st.net}>{money(p.netPay, data.currency)}</Text>
              </View>
              <Badge label={p.isPaid ? "Paid" : "Approved"} tone={p.isPaid ? "green" : "blue"} />
              <Ionicons name="chevron-forward" size={18} color="#A7ADC2" />
            </Card>
          </Pressable>
        ))}
    </Screen>
  );
}
const st = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  month: { fontSize: 15.5, fontWeight: "700", color: C.ink },
  net: { marginTop: 2, fontSize: 14, color: C.muted },
});
