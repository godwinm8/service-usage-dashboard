import { useCallback, useEffect, useState } from "react";
import { getApiErrorMessage, getHealth, getServices, getSummary, getUsage } from "../api/dashboardApi";
import type { DashboardData } from "../types/api";

interface DashboardState { data: DashboardData | null; loading: boolean; error: string | null }

export function useDashboardData(service: string) {
  const [state, setState] = useState<DashboardState>({ data: null, loading: true, error: null });
  const load = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: null }));
    try {
      const [health, usage, services, summary] = await Promise.all([
        getHealth(), getUsage(service || undefined), getServices(), getSummary(service || undefined),
      ]);
      setState({ data: { health, usage, services, summary }, loading: false, error: null });
    } catch (error: unknown) {
      setState((current) => ({ ...current, loading: false, error: getApiErrorMessage(error) }));
    }
  }, [service]);

  useEffect(() => { void load(); }, [load]);
  return { ...state, reload: load };
}
