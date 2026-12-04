/** Building blocks shared by every screen. */
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { C, R } from "@/lib/theme";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

/** Scrolling page with pull-to-refresh. `edges` leaves room for the status bar on screens without a header. */
export function Screen({ children, refreshing, onRefresh, padTop = false }: { children: React.ReactNode; refreshing?: boolean; onRefresh?: () => void; padTop?: boolean }) {
  return (
    <SafeAreaView style={s.safe} edges={padTop ? ["top", "left", "right"] : ["left", "right"]}>
      <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled"
        refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={C.brand} colors={[C.brand]} /> : undefined}>
        <View style={s.column}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}
export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) { return <View style={[s.card, style]}>{children}</View>; }
export function Title({ children }: { children: React.ReactNode }) { return <Text style={s.title}>{children}</Text>; }
export function Muted({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) { return <Text style={[s.muted, style as never]}>{children}</Text>; }
export function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return <View style={s.sectionRow}><Text style={s.section}>{children}</Text>{action}</View>;
}

export function Button({ label, onPress, variant = "primary", icon, loading, disabled, small }: { label: string; onPress: () => void; variant?: "primary" | "outline" | "danger" | "ghost"; icon?: IconName; loading?: boolean; disabled?: boolean; small?: boolean }) {
  const dark = variant === "primary" || variant === "danger";
  const color = dark ? C.white : variant === "ghost" ? C.brand : C.ink;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled || loading} onPress={onPress}
      style={({ pressed }) => [s.button, small && s.buttonSmall, variant === "primary" && { backgroundColor: C.brand }, variant === "danger" && { backgroundColor: C.red }, variant === "outline" && s.buttonOutline, (disabled || loading) && { opacity: 0.55 }, pressed && { opacity: 0.85 }]}>
      {loading ? <ActivityIndicator color={color} /> : <>{icon && <Ionicons name={icon} size={small ? 16 : 19} color={color} />}<Text style={[s.buttonText, small && { fontSize: 14 }, { color }]}>{label}</Text></>}
    </Pressable>
  );
}

export function Field({ label, error, ...p }: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput accessibilityLabel={label} placeholderTextColor="#9AA0B8" {...p} style={[s.input, p.multiline && { height: 96, textAlignVertical: "top", paddingTop: 12 }, !!error && { borderColor: C.red }]} />
      {!!error && <Text style={s.fieldError}>{error}</Text>}
    </View>
  );
}

const TONES = { green: [C.greenSoft, C.green], red: [C.redSoft, C.red], amber: [C.amberSoft, C.amber], blue: [C.skySoft, C.sky], brand: [C.brandSoft, C.brand], violet: [C.violetSoft, C.violet], gray: ["#EEF0F4", C.muted] } as const;
export type Tone = keyof typeof TONES;
export function Badge({ label, tone = "gray" }: { label: string; tone?: Tone }) {
  return <View style={[s.badge, { backgroundColor: TONES[tone][0] }]}><Text style={[s.badgeText, { color: TONES[tone][1] }]}>{label}</Text></View>;
}
/** Colour for a request status or an attendance code. */
export const toneOf = (v: string): Tone => ({ APPROVED: "green", PAID: "green", P: "green", PRESENT: "green", PENDING: "amber", L: "amber", HD: "amber", LATE: "amber", REJECTED: "red", A: "red", ABSENT: "red", CANCELLED: "gray", LV: "blue", UL: "blue", H: "violet", W: "gray" } as Record<string, Tone>)[v] ?? "gray";

export function IconTile({ name, tone = "brand", size = 44 }: { name: IconName; tone?: Tone; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size * 0.3, backgroundColor: TONES[tone][0], alignItems: "center", justifyContent: "center" }}><Ionicons name={name} size={size * 0.5} color={TONES[tone][1]} /></View>;
}
/** A tappable row: icon, title, optional detail and a chevron. */
export function Row({ icon, tone, title, detail, onPress, right }: { icon: IconName; tone?: Tone; title: string; detail?: string; onPress?: () => void; right?: React.ReactNode }) {
  return (
    <Pressable accessibilityRole={onPress ? "button" : undefined} accessibilityLabel={title} onPress={onPress} disabled={!onPress} style={({ pressed }) => [s.row, pressed && { backgroundColor: "#F7F8FC" }]}>
      <IconTile name={icon} tone={tone} size={38} />
      <View style={{ flex: 1, minWidth: 0 }}><Text style={s.rowTitle} numberOfLines={1}>{title}</Text>{!!detail && <Text style={s.rowDetail} numberOfLines={2}>{detail}</Text>}</View>
      {right ?? (onPress ? <Ionicons name="chevron-forward" size={18} color="#A7ADC2" /> : null)}
    </Pressable>
  );
}
export function Empty({ icon, title, text }: { icon: IconName; title: string; text?: string }) {
  return <View style={s.empty}><IconTile name={icon} tone="gray" size={56} /><Text style={s.emptyTitle}>{title}</Text>{!!text && <Text style={s.emptyText}>{text}</Text>}</View>;
}
/** First-load spinner, or the error with a retry button. Returns null once there is data. */
export function LoadState({ loading, error, onRetry }: { loading: boolean; error: string; onRetry: () => void }) {
  if (loading) return <View style={s.empty}><ActivityIndicator size="large" color={C.brand} /></View>;
  if (error) return <View style={s.empty}><IconTile name="cloud-offline-outline" tone="red" size={56} /><Text style={s.emptyTitle}>{error}</Text><View style={{ marginTop: 14 }}><Button label="Try again" variant="outline" onPress={onRetry} small /></View></View>;
  return null;
}
export function Notice({ text, tone = "red" }: { text: string; tone?: "red" | "green" | "amber" }) {
  if (!text) return null;
  return <View accessibilityRole="alert" style={[s.notice, { backgroundColor: TONES[tone][0] }]}><Text style={{ color: TONES[tone][1], fontSize: 14, lineHeight: 20 }}>{text}</Text></View>;
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.canvas },
  page: { padding: 16, paddingBottom: 32, alignItems: "center" },
  column: { width: "100%", maxWidth: 560, gap: 14 },
  card: { backgroundColor: C.white, borderRadius: R.card, padding: 16, borderWidth: 1, borderColor: "#E9EBF3", shadowColor: C.brand, shadowOpacity: 0.07, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 2 },
  title: { fontSize: 24, fontWeight: "800", color: C.ink, letterSpacing: -0.4 },
  muted: { fontSize: 14, color: C.muted, lineHeight: 20 },
  sectionRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 6 },
  section: { fontSize: 16, fontWeight: "700", color: C.ink },
  button: { height: 52, borderRadius: R.button, paddingHorizontal: 18, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  buttonSmall: { height: 40, paddingHorizontal: 14, borderRadius: 12 },
  buttonOutline: { backgroundColor: C.white, borderWidth: 1, borderColor: C.line },
  buttonText: { fontSize: 16, fontWeight: "700" },
  label: { fontSize: 13.5, fontWeight: "600", color: C.ink, marginBottom: 6 },
  input: { height: 50, borderRadius: 12, borderWidth: 1, borderColor: C.line, backgroundColor: C.white, paddingHorizontal: 14, fontSize: 16, color: C.ink },
  fieldError: { color: C.red, fontSize: 13, marginTop: 4 },
  badge: { alignSelf: "flex-start", borderRadius: R.chip, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 12, fontWeight: "700" },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, paddingHorizontal: 4 },
  rowTitle: { fontSize: 15.5, fontWeight: "600", color: C.ink },
  rowDetail: { fontSize: 13.5, color: C.muted, marginTop: 2 },
  empty: { alignItems: "center", paddingVertical: 36, paddingHorizontal: 20 },
  emptyTitle: { marginTop: 12, fontSize: 16, fontWeight: "700", color: C.ink, textAlign: "center" },
  emptyText: { marginTop: 4, fontSize: 14, color: C.muted, textAlign: "center", lineHeight: 20 },
  notice: { borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11 },
});
