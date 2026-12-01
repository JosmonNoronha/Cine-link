// Is this TMDB title in the author's picks? `items` come from the Discover "authors-choice" feed.
export function findPick(items, type, id) {
  if (!Array.isArray(items) || !id) return null;
  const want = `tmdb:${type === "tv" ? "tv" : "movie"}:${String(id)}`;
  return items.find((i) => i && i.imdbID === want) || null;
}
