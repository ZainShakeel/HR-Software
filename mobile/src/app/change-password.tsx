import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Button, Card, Field, Notice, Screen } from "@/components/ui";

export default function ChangePassword() {
  const { refresh } = useAuth();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [msg, setMsg] = useState<{ text: string; tone: "green" | "red" } | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (next.length < 8) { setMsg({ text: "The new password must be at least 8 characters.", tone: "red" }); return; }
    if (next !== again) { setMsg({ text: "The two new passwords do not match.", tone: "red" }); return; }
    setBusy(true); setMsg(null);
    try {
      const r = await api<{ message: string }>("auth/change-password", { body: { current, next } });
      setMsg({ text: r.message, tone: "green" }); setCurrent(""); setNext(""); setAgain(""); await refresh();
    } catch (e) { setMsg({ text: e instanceof Error ? e.message : "Could not change the password.", tone: "red" }); }
    finally { setBusy(false); }
  };
  return (
    <Screen>
      {msg && <Notice text={msg.text} tone={msg.tone} />}
      <Card>
        <Field label="Current password" value={current} onChangeText={setCurrent} secureTextEntry autoComplete="current-password" />
        <Field label="New password" value={next} onChangeText={setNext} secureTextEntry autoComplete="new-password" placeholder="At least 8 characters" />
        <Field label="New password again" value={again} onChangeText={setAgain} secureTextEntry autoComplete="new-password" />
        <Button label="Change password" onPress={submit} loading={busy} icon="key-outline" />
      </Card>
    </Screen>
  );
}
