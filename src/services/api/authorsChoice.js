import { apiClient } from "./core";

// The author's picks for one type, with a short in-memory cache so opening several Details screens in a
// row doesn't refetch the list. (The server also caches it for 2 minutes.)
const TTL_MS = 2 * 60 * 1000;
const cache = new Map(); // type -> { at, items }
const inflight = new Map(); // type -> Promise

export const getAuthorsChoice = async (type) => {
  const kind = type === "tv" ? "tv" : "movie";
  const hit = cache.get(kind);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.items;
  if (inflight.has(kind)) return inflight.get(kind);

  const p = apiClient
    .get(`/discover/authors-choice?type=${kind}`)
    .then((d) => {
      const items = d?.items || [];
      cache.set(kind, { at: Date.now(), items });
      return items;
    })
    .finally(() => inflight.delete(kind));
  inflight.set(kind, p);
  return p;
};
