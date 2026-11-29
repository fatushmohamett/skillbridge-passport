import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { initialState, type State } from "@/lib/skillbridge";

const KEY = "skillbridge-state-v1";
type Ctx = { state: State; setState: (fn: (s: State) => State) => void; reset: () => void };
const C = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, set] = useState<State>(initialState);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) set({ ...initialState, ...(JSON.parse(raw) as State) });
    } catch { /* ignore corrupt storage */ }
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) localStorage.setItem(KEY, JSON.stringify(state)); }, [state, loaded]);
  return <C.Provider value={{ state, setState: (fn) => set(fn), reset: () => set(initialState) }}>{children}</C.Provider>;
}
export function useStore() {
  const c = useContext(C);
  if (!c) throw new Error("useStore outside provider");
  return c;
}
