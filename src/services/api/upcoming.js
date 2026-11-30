import { apiClient } from "./core";

// Movies (for `region`) and new series in one list, sorted by release date.
// Returns { region, items: [{ Title, Type, Poster, imdbID, releaseDate, overview, ... }] }.
export const getUpcomingTimeline = async (region) =>
  apiClient.get(`/discover/upcoming/timeline${region ? `?region=${encodeURIComponent(region)}` : ""}`);
