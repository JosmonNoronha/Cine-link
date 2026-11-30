import { useCallback, useEffect, useRef, useState } from "react";
import { getSimilarTitles } from "../services/api/similar";
import logger from "../services/logger";

// tmdbInfo = { id, type } from the Details screen (null for old imdb-style ids: then there is nothing to show).
export default function useSimilarTitles(tmdbInfo) {
  const id = tmdbInfo?.id;
  const type = tmdbInfo?.type === "tv" ? "tv" : "movie";
  const [state, setState] = useState({ status: id ? "loading" : "idle", items: [] });
  const reqId = useRef(0);

  const load = useCallback(async () => {
    if (!id) return;
    const mine = ++reqId.current;
    setState({ status: "loading", items: [] });
    try {
      const items = await getSimilarTitles(type, id);
      if (mine === reqId.current) setState({ status: "ready", items });
    } catch (e) {
      if (mine !== reqId.current) return;
      logger.warn("Similar titles failed", e?.message);
      setState({ status: "error", items: [] });
    }
  }, [id, type]);

  useEffect(() => {
    if (!id) {
      setState({ status: "idle", items: [] });
      return undefined;
    }
    load();
    return () => {
      reqId.current += 1; // ignore a reply that arrives after we left this title
    };
  }, [id, load]);

  return { ...state, type, retry: load };
}
