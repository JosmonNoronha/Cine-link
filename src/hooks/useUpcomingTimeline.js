import { useCallback, useEffect, useRef, useState } from "react";
import { getUpcomingTimeline } from "../services/api/upcoming";
import logger from "../services/logger";

// The whole upcoming list for a region (no paging). Changing region starts over; stale replies are ignored.
export default function useUpcomingTimeline(region, enabled = true) {
  const [state, setState] = useState({ status: "loading", items: [] });
  const [refreshing, setRefreshing] = useState(false);
  const reqId = useRef(0);

  const load = useCallback(async () => {
    const id = ++reqId.current;
    try {
      const d = await getUpcomingTimeline(region);
      if (id === reqId.current) setState({ status: "ready", items: d.items || [] });
    } catch (e) {
      if (id !== reqId.current) return;
      logger.warn("Upcoming timeline failed", e?.message);
      setState((s) => (s.items.length ? s : { status: "error", items: [] }));
    }
  }, [region]);

  useEffect(() => {
    if (!enabled) return;
    setState({ status: "loading", items: [] });
    load();
  }, [enabled, load]);

  const reload = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const retry = useCallback(() => {
    setState({ status: "loading", items: [] });
    load();
  }, [load]);

  return { ...state, refreshing, reload, retry };
}
