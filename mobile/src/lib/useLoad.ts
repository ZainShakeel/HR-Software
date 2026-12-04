/** Loads data for a screen: runs when the screen comes into focus, supports pull-to-refresh, keeps the error. */
import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { api } from "./api";

export function useLoad<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const alive = useRef(true);

  const load = useCallback(async (pull = false) => {
    if (pull) setRefreshing(true);
    try { const d = await api<T>(path); if (alive.current) { setData(d); setError(""); } }
    catch (e) { if (alive.current) setError(e instanceof Error ? e.message : "Could not load."); }
    finally { if (alive.current) { setLoading(false); setRefreshing(false); } }
  }, [path]);

  useFocusEffect(useCallback(() => { alive.current = true; void load(); return () => { alive.current = false; }; }, [load]));
  return { data, error, loading, refreshing, reload: load, setData };
}
