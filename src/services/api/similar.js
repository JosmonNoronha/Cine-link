import { apiClient } from "./core";
import { mapSimilar } from "../../utils/similarMap";

// "More like this" for a TMDB title. type: "movie" | "tv", id: the TMDB id (digits).
export const getSimilarTitles = async (type, id) => {
  const path = type === "tv" ? `/tv/${id}/recommendations` : `/movies/${id}/recommendations`;
  const data = await apiClient.get(path);
  return mapSimilar(data, type);
};
