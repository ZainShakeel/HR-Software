/** Profile and everything that does not have its own tab. */
import { Image, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { API_URL, day } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Badge, Button, Card, Row, Screen } from "@/components/ui";
import { C } from "@/lib/theme";

const ROLE: Record<string, string> = { OWNER: "Owner", HR_ADMIN: "HR admin", MANAGER: "Manager", EMPLOYEE: "Employee" };

export default function More() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  if (!user) return null;
  const e = user.employee;
  const initials = user.name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
  return (
    <Screen>
      <Card style={st.profile}>
        {/* The photo needs a signed-in web session to load, so the app shows initials instead. */}
        <View style={st.avatar}><Text style={st.initials}>{initials}</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={st.name}>{user.name}</Text>
          <Text style={st.sub}>{e?.designation ?? ROLE[user.role] ?? user.role}{e?.department ? ` · ${e.department}` : ""}</Text>
          <View style={{ marginTop: 6 }}><Badge label={ROLE[user.role] ?? user.role} tone="brand" /></View>
        </View>
      </Card>

      {e && (
        <Card style={{ gap: 10 }}>
          {[["Employee code", e.code], ["Work e-mail", user.email], ["Phone", e.phone ?? "Not added"], ["Branch", e.branch ?? "Not assigned"], ["Reports to", e.manager ?? "No manager"], ["Joined", day(e.joinDate)], ["Company", user.company.name]].map(([k, v]) => (
            <View key={k} style={st.kv}><Text style={st.k}>{k}</Text><Text style={st.v} numberOfLines={1}>{v}</Text></View>
          ))}
        </Card>
      )}

      <Card style={{ paddingVertical: 6 }}>
        <Row icon="notifications-outline" tone="brand" title="Notifications" onPress={() => router.push("/notifications")} />
        <View style={st.sep} />
        <Row icon="megaphone-outline" tone="violet" title="Announcements" onPress={() => router.push("/announcements")} />
        <View style={st.sep} />
        <Row icon="home-outline" tone="green" title="Missed punch / work from home" detail="Ask to fix attendance or work from home" onPress={() => router.push("/attendance-request")} />
        <View style={st.sep} />
        <Row icon="calendar-outline" tone="amber" title="My roster" detail="Your shifts for the next two weeks" onPress={() => router.push("/roster")} />
        <View style={st.sep} />
        <Row icon="file-tray-full-outline" tone="blue" title="Requests" detail="ID card, certificates, equipment and more" onPress={() => router.push("/requests")} />
        {user.canApprove && <><View style={st.sep} /><Row icon="checkmark-done-outline" tone="amber" title="Approvals" detail="Leave requests from your team" onPress={() => router.push("/approvals")} /></>}
        {user.canApprove && <><View style={st.sep} /><Row icon="people-outline" tone="blue" title="My team today" onPress={() => router.push("/team")} /></>}
        <View style={st.sep} />
        <Row icon="key-outline" tone="green" title="Change password" onPress={() => router.push("/change-password")} />
      </Card>

      <Button label="Sign out" variant="outline" icon="log-out-outline" onPress={signOut} />
      <Text style={st.foot}>NexHR · {API_URL.replace(/^https?:\/\//, "")}</Text>
      {/* Keeps the bundled icon referenced so it ships with the app */}
      <Image source={require("../../../assets/icon.png")} style={{ width: 0, height: 0 }} />
    </Screen>
  );
}
const st = StyleSheet.create({
  profile: { flexDirection: "row", alignItems: "center", gap: 14 },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: C.brandSoft, alignItems: "center", justifyContent: "center" },
  initials: { fontSize: 22, fontWeight: "800", color: C.brand },
  name: { fontSize: 19, fontWeight: "800", color: C.ink },
  sub: { marginTop: 2, fontSize: 14, color: C.muted },
  kv: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  k: { fontSize: 14, color: C.muted },
  v: { flex: 1, textAlign: "right", fontSize: 14, fontWeight: "600", color: C.ink },
  sep: { height: 1, backgroundColor: C.line, marginLeft: 54 },
  foot: { textAlign: "center", fontSize: 12, color: "#9AA0B8" },
});
