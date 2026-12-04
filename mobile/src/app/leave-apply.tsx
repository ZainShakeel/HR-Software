/** Apply for leave. Dates are typed as YYYY-MM-DD, with quick buttons for the common choices. */
import { useState } from "react";
import { Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { addDays, api, day, todayYmd, type LeaveOverview } from "@/lib/api";
import { useLoad } from "@/lib/useLoad";
import { Button, Card, Field, LoadState, Notice, Screen } from "@/components/ui";
import { C } from "@/lib/theme";

const valid = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(new Date(`${s}T00:00:00Z`).getTime());

export default function LeaveApply() {
  const router = useRouter();
  const { data, error, loading, reload } = useLoad<LeaveOverview>("leave");
  const [typeId, setTypeId] = useState("");
  const [start, setStart] = useState(todayYmd());
  const [end, setEnd] = useState(todayYmd());
  const [half, setHalf] = useState(false);
  const [reason, setReason] = useState("");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  if (!data) return <Screen><LoadState loading={loading} error={error} onRetry={() => reload()} /></Screen>;
  const chosen = data.types.find((t) => t.id === typeId) ?? data.types[0];
  const balance = data.balances.find((b) => b.leaveTypeId === chosen?.id);

  const submit = async () => {
    if (!chosen) { setProblem("There is no leave type to apply for."); return; }
    if (!valid(start) || (!half && !valid(end))) { setProblem("Write the dates as YYYY-MM-DD, for example 2027-01-15."); return; }
    if (!half && end < start) { setProblem("The end date cannot be before the start date."); return; }
    if (!reason.trim()) { setProblem("Please write a short reason."); return; }
    setBusy(true); setProblem("");
    try {
      await api("leave", { body: { leaveTypeId: chosen.id, startDate: start, endDate: half ? start : end, isHalfDay: half, reason: reason.trim() } });
      router.back();
    } catch (e) { setProblem(e instanceof Error ? e.message : "Could not send the request."); }
    finally { setBusy(false); }
  };

  const Quick = ({ label, onPress }: { label: string; onPress: () => void }) => <Pressable accessibilityRole="button" onPress={onPress} style={st.quick}><Text style={st.quickText}>{label}</Text></Pressable>;

  return (
    <Screen>
      <Notice text={problem} />
      <Card>
        <Text style={st.label}>Leave type</Text>
        <View style={st.chips}>
          {data.types.map((t) => {
            const on = t.id === chosen?.id;
            return <Pressable key={t.id} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => { setTypeId(t.id); if (!t.allowHalfDay) setHalf(false); }} style={[st.chip, on && st.chipOn]}><Text style={[st.chipText, on && { color: C.white }]}>{t.name}</Text></Pressable>;
          })}
        </View>
        {balance && <Text style={st.bal}>{balance.available} of {balance.total} days left{balance.pending ? `, ${balance.pending} waiting for approval` : ""}</Text>}
      </Card>

      <Card>
        {chosen?.allowHalfDay && (
          <View style={st.switchRow}><View style={{ flex: 1 }}><Text style={st.label}>Half day</Text><Text style={st.hint}>Counts as 0.5 day on the start date</Text></View><Switch value={half} onValueChange={setHalf} trackColor={{ true: C.brand, false: "#D5D9E6" }} accessibilityLabel="Half day" /></View>
        )}
        <Field label={half ? "Date" : "From"} value={start} onChangeText={(v) => { setStart(v); if (valid(v) && end < v) setEnd(v); }} placeholder="YYYY-MM-DD" autoCapitalize="none" keyboardType="numbers-and-punctuation" maxLength={10} />
        <View style={st.quicks}><Quick label="Today" onPress={() => { setStart(todayYmd()); if (end < todayYmd()) setEnd(todayYmd()); }} /><Quick label="Tomorrow" onPress={() => { const t = addDays(todayYmd(), 1); setStart(t); if (end < t) setEnd(t); }} />{valid(start) && <Text style={st.read}>{day(start)}</Text>}</View>
        {!half && (
          <>
            <View style={{ height: 14 }} />
            <Field label="To" value={end} onChangeText={setEnd} placeholder="YYYY-MM-DD" autoCapitalize="none" keyboardType="numbers-and-punctuation" maxLength={10} />
            <View style={st.quicks}><Quick label="Same day" onPress={() => setEnd(start)} /><Quick label="+1 day" onPress={() => valid(end) && setEnd(addDays(end, 1))} />{valid(end) && <Text style={st.read}>{day(end)}</Text>}</View>
          </>
        )}
      </Card>

      <Card><Field label="Reason" value={reason} onChangeText={setReason} placeholder="A short note for your manager" multiline maxLength={500} /></Card>
      <Button label="Send request" icon="paper-plane-outline" onPress={submit} loading={busy} />
      <Text style={st.foot}>Weekends and holidays inside the dates are not counted. Your manager is notified.</Text>
    </Screen>
  );
}
const st = StyleSheet.create({
  label: { fontSize: 14.5, fontWeight: "700", color: C.ink },
  hint: { fontSize: 13, color: C.muted, marginTop: 2 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  chip: { minHeight: 40, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: C.line, backgroundColor: C.white, justifyContent: "center" },
  chipOn: { backgroundColor: C.brand, borderColor: C.brand },
  chipText: { fontSize: 14, fontWeight: "600", color: C.ink },
  bal: { marginTop: 10, fontSize: 13.5, color: C.muted },
  switchRow: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  quicks: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8, marginTop: -4 },
  quick: { minHeight: 36, paddingHorizontal: 12, borderRadius: 10, backgroundColor: C.brandSoft, justifyContent: "center" },
  quickText: { fontSize: 13.5, fontWeight: "700", color: C.brand },
  read: { fontSize: 13.5, color: C.muted, marginLeft: 4 },
  foot: { fontSize: 12.5, color: C.muted, textAlign: "center", lineHeight: 18 },
});
