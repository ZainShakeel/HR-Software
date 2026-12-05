import { useState } from "react";
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/lib/auth";
import { Button, Field, Notice } from "@/components/ui";
import { C } from "@/lib/theme";

export default function Login() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  /** The account has two-step verification: the server asked for a code from the authenticator app. */
  const [needCode, setNeedCode] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) { setError("Enter your work e-mail and password."); return; }
    setBusy(true); setError("");
    if (needCode && !code.trim()) { setError("Enter the 6-digit code from your authenticator app."); return; }
    try { await signIn(email.trim(), password, needCode ? code.trim() : undefined); }
    catch (e) {
      const message = e instanceof Error ? e.message : "Could not sign in.";
      if (/authenticator/i.test(message)) setNeedCode(true);
      setError(message);
    }
    finally { setBusy(false); }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.navy }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={st.wrap} keyboardShouldPersistTaps="handled">
          <View style={st.hero}>
            <Image source={require("../../assets/icon.png")} style={st.logo} accessibilityLabel="NexHR" />
            <Text style={st.brand}>NexHR</Text>
            <Text style={st.tag}>Attendance, leave and payslips in your pocket</Text>
          </View>
          <View style={st.card}>
            <Text style={st.h1}>Sign in</Text>
            <Text style={st.sub}>Use the work e-mail and password your HR team gave you.</Text>
            <View style={{ height: 16 }} />
            <Notice text={error} />
            {!!error && <View style={{ height: 12 }} />}
            <Field label="Work e-mail" value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" textContentType="username" autoComplete="email" placeholder="you@company.com" returnKeyType="next" />
            <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry textContentType="password" autoComplete="current-password" placeholder="Your password" returnKeyType="go" onSubmitEditing={submit} />
            {needCode && <Field label="Code from your authenticator app" value={code} onChangeText={setCode} autoCapitalize="none" autoCorrect={false} keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code" placeholder="6-digit code" returnKeyType="go" onSubmitEditing={submit} />}
            <Button label={needCode ? "Verify and sign in" : "Sign in"} onPress={submit} loading={busy} icon="log-in-outline" />
            <Text style={st.help}>Forgot your password? Ask your HR team to reset it, or use "Forgot password" on the NexHR website.</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  wrap: { flexGrow: 1, justifyContent: "center", padding: 20, alignItems: "center" },
  hero: { alignItems: "center", marginBottom: 24 },
  logo: { width: 76, height: 76, borderRadius: 20 },
  brand: { marginTop: 12, fontSize: 30, fontWeight: "800", color: C.white, letterSpacing: -0.5 },
  tag: { marginTop: 4, fontSize: 14.5, color: "rgba(255,255,255,0.7)", textAlign: "center" },
  card: { width: "100%", maxWidth: 440, backgroundColor: C.white, borderRadius: 24, padding: 22 },
  h1: { fontSize: 22, fontWeight: "800", color: C.ink },
  sub: { marginTop: 4, fontSize: 14, color: C.muted, lineHeight: 20 },
  help: { marginTop: 14, fontSize: 13, color: C.muted, lineHeight: 19, textAlign: "center" },
});
