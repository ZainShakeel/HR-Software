/** Home: greeting, the check-in card, leave balances, approvals (for managers) and the latest announcements. */
import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";
import { api, clock, day, hours, type Home, type Punch } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useLoad } from "@/lib/useLoad";
import { Badge, Button, Card, IconTile, LoadState, Muted, Notice, Row, Screen, SectionTitle, toneOf } from "@/components/ui";
import { C } from "@/lib/theme";

/** The device's position, or null when it is refused or unavailable. The server decides whether one is required. */
async function position(): Promise<{ lat: number; lng: number } | null> {
  try {
    if (Platform.OS === "web") {
      return await new Promise((resolve) => {
        if (!globalThis.navigator?.geolocation) return resolve(null);
        navigator.geolocation.getCurrentPosition((p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }), () => resolve(null), { enableHighAccuracy: true, timeout: 10000 });
      });
    }
    const perm = await Location.requestForegroundPermissionsAsync();
    if (!perm.granted) return null;
    const p = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    return { lat: p.coords.latitude, lng: p.coords.longitude };
  } catch { return null; }
}

function PunchCard({ punch, onChange }: { punch: Punch; onChange: (p: Punch) => void }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; tone: "green" | "red" } | null>(null);
  const done = punch.phase === "DONE";

  const go = async () => {
    setBusy(true); setMsg(null);
    try {
      const where = await position();
      const r = await api<{ message: string; punch: Punch }>(punch.phase === "IN" ? "attendance/check-in" : "attendance/check-out", { body: where ?? {} });
      onChange(r.punch); setMsg({ text: r.message, tone: "green" });
    } catch (e) { setMsg({ text: e instanceof Error ? e.message : "Could not record it. Please try again.", tone: "red" }); }
    finally { setBusy(false); }
  };

  return (
    <Card>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <IconTile name="time-outline" />
        <View style={{ flex: 1 }}>
          <Text style={st.cardTitle}>{day(punch.date)}</Text>
          <Muted>{punch.shift.name} · {clock(punch.shift.start)} to {clock(punch.shift.end)}</Muted>
        </View>
        {punch.isOffDay ? <Badge label="Day off" tone="violet" /> : punch.status ? <Badge label={punch.status.replace(/_/g, " ").toLowerCase().replace(/^./, (c) => c.toUpperCase())} tone={toneOf(punch.status)} /> : null}
      </View>
      <View style={st.times}>
        <View style={st.time}><Text style={st.timeLabel}>Check in</Text><Text style={st.timeValue}>{clock(punch.checkIn)}</Text></View>
        <View style={st.divider} />
        <View style={st.time}><Text style={st.timeLabel}>Check out</Text><Text style={st.timeValue}>{clock(punch.checkOut)}</Text></View>
        <View style={st.divider} />
        <View style={st.time}><Text style={st.timeLabel}>Worked</Text><Text style={st.timeValue}>{punch.workedMinutes ? hours(punch.workedMinutes) : "--"}</Text></View>
      </View>
      {msg && <View style={{ marginBottom: 12 }}><Notice text={msg.text} tone={msg.tone} /></View>}
      {done ? <View style={st.done}><Ionicons name="checkmark-circle" size={20} color={C.green} /><Text style={{ color: C.green, fontWeight: "700", fontSize: 15 }}>Done for today</Text></View>
        : <Button label={punch.phase === "IN" ? "Check in" : "Check out"} icon={punch.phase === "IN" ? "log-in-outline" : "log-out-outline"} variant={punch.phase === "IN" ? "primary" : "danger"} onPress={go} loading={busy} />}
      {!done && punch.needsLocation && <Text style={st.hint}>Your location is checked against {punch.branch ?? "your workplace"} when you tap the button.</Text>}
    </Card>
  );
}

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const { data, error, loading, refreshing, reload, setData } = useLoad<Home>("home");
  const h = new Date().getHours();
  const greeting = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";

  return (
    <Screen padTop refreshing={refreshing} onRefresh={() => reload(true)}>
      <View style={st.top}>
        <View style={{ flex: 1 }}>
          <Text style={st.hello}>{greeting}, {user?.name.split(" ")[0]}</Text>
          <Muted>{user?.company.name}</Muted>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={`Notifications, ${data?.unreadNotifications ?? 0} unread`} onPress={() => router.push("/notifications")} style={st.bell}>
          <Ionicons name="notifications-outline" size={22} color={C.ink} />
          {!!data?.unreadNotifications && <View style={st.dot}><Text style={st.dotText}>{data.unreadNotifications > 9 ? "9+" : data.unreadNotifications}</Text></View>}
        </Pressable>
      </View>

      {!data ? <LoadState loading={loading} error={error} onRetry={() => reload()} /> : (
        <>
          {data.punch ? <PunchCard punch={data.punch} onChange={(punch) => setData({ ...data, punch })} /> : <Card><Muted>This sign-in is not linked to an employee profile, so there is no attendance to record.</Muted></Card>}

          {data.canApprove && (
            <Card style={{ paddingVertical: 6 }}>
              <Row icon="checkmark-done-outline" tone="amber" title="Approvals" detail={data.pendingApprovals ? `${data.pendingApprovals} leave request${data.pendingApprovals === 1 ? "" : "s"} waiting for you` : "Nothing waiting"} onPress={() => router.push("/approvals")}
                right={data.pendingApprovals ? <Badge label={String(data.pendingApprovals)} tone="amber" /> : undefined} />
              <View style={st.sep} />
              <Row icon="people-outline" tone="blue" title="My team today" detail="Who is in, late or on leave" onPress={() => router.push("/team")} />
            </Card>
          )}

          {data.balances.length > 0 && (
            <>
              <SectionTitle action={<Pressable accessibilityRole="button" onPress={() => router.push("/leave-apply")}><Text style={st.link}>Apply</Text></Pressable>}>Leave balance</SectionTitle>
              <View style={st.grid}>
                {data.balances.slice(0, 4).map((b) => (
                  <Card key={b.leaveTypeId} style={st.balance}>
                    <View style={[st.swatch, { backgroundColor: b.color }]} />
                    <Text style={st.balanceValue}>{b.available}</Text>
                    <Text style={st.balanceName} numberOfLines={1}>{b.name}</Text>
                    <Text style={st.balanceSub}>of {b.total} days</Text>
                  </Card>
                ))}
              </View>
            </>
          )}

          {data.announcements.length > 0 && (
            <>
              <SectionTitle action={<Pressable accessibilityRole="button" onPress={() => router.push("/announcements")}><Text style={st.link}>See all</Text></Pressable>}>Announcements</SectionTitle>
              {data.announcements.map((a) => (
                <Card key={a.id}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>{a.pinned && <Badge label="Pinned" tone="brand" />}<Text style={[st.cardTitle, { flex: 1 }]} numberOfLines={2}>{a.title}</Text></View>
                  <Text style={st.body} numberOfLines={3}>{a.body}</Text>
                </Card>
              ))}
            </>
          )}
        </>
      )}
    </Screen>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 4 },
  hello: { fontSize: 24, fontWeight: "800", color: C.ink, letterSpacing: -0.4 },
  bell: { width: 46, height: 46, borderRadius: 14, backgroundColor: C.white, borderWidth: 1, borderColor: C.line, alignItems: "center", justifyContent: "center" },
  dot: { position: "absolute", top: -4, right: -4, minWidth: 20, height: 20, borderRadius: 10, backgroundColor: C.red, alignItems: "center", justifyContent: "center", paddingHorizontal: 5 },
  dotText: { color: C.white, fontSize: 11, fontWeight: "800" },
  cardTitle: { fontSize: 16, fontWeight: "700", color: C.ink },
  times: { flexDirection: "row", marginVertical: 16, backgroundColor: "#F6F7FC", borderRadius: 14, paddingVertical: 12 },
  time: { flex: 1, alignItems: "center" },
  timeLabel: { fontSize: 12.5, color: C.muted },
  timeValue: { marginTop: 3, fontSize: 17, fontWeight: "800", color: C.ink },
  divider: { width: 1, backgroundColor: C.line },
  done: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, height: 52, borderRadius: 14, backgroundColor: C.greenSoft },
  hint: { marginTop: 10, fontSize: 12.5, color: C.muted, textAlign: "center", lineHeight: 18 },
  sep: { height: 1, backgroundColor: C.line, marginLeft: 54 },
  link: { color: C.brand, fontWeight: "700", fontSize: 14.5 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  balance: { flexBasis: "47%", flexGrow: 1, padding: 14 },
  swatch: { width: 26, height: 5, borderRadius: 3, marginBottom: 10 },
  balanceValue: { fontSize: 26, fontWeight: "800", color: C.ink },
  balanceName: { marginTop: 2, fontSize: 14, fontWeight: "600", color: C.ink },
  balanceSub: { fontSize: 12.5, color: C.muted },
  body: { marginTop: 6, fontSize: 14, color: C.muted, lineHeight: 20 },
});
