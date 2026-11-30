// Turns TMDB recommendation results into the item shape the app uses everywhere.
const IMG = "https://image.tmdb.org/t/p/w342";
const MAX = 20;

export function mapSimilar(raw, type) {
  const list = Array.isArray(raw) ? raw : raw?.results || raw?.items || [];
  const kind = type === "tv" ? "tv" : "movie";
  const seen = new Set();
  return list
    .filter((r) => r && r.id && r.poster_path && !seen.has(r.id) && seen.add(r.id))
    .slice(0, MAX)
    .map((r) => {
      const year = String(r.release_date || r.first_air_date || "").slice(0, 4);
      return {
        imdbID: `tmdb:${kind}:${r.id}`,
        Title: r.title || r.name || "Untitled",
        Year: /^\d{4}$/.test(year) ? year : null,
        Poster: `${IMG}${r.poster_path}`,
        imdbRating: Number(r.vote_average) > 0 ? Number(r.vote_average).toFixed(1) : null,
      };
    });
}
