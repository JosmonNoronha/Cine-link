import { useEffect, useState } from "react";
import { getAuthorsChoice } from "../services/api/authorsChoice";
import { findPick } from "../utils/authorsChoiceMatch";

// { picked, note } for the title on the Details screen. Quiet on failure: no badge is better than an error.
export default function useAuthorsChoice(tmdbInfo) {
  const id = tmdbInfo?.id;
  const type = tmdbInfo?.type === "tv" ? "tv" : "movie";
  const [pick, setPick] = useState(null);

  useEffect(() => {
    setPick(null);
    if (!id) return undefined;
    let alive = true;
    getAuthorsChoice(type)
      .then((items) => alive && setPick(findPick(items, type, id)))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [id, type]);

  return { picked: !!pick, note: pick?.note || "" };
}
