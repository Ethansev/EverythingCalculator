import { useEffect, useState } from "react";
import { encodeCheckLink } from "@/utils/meal/checkLink";
import type { SharedCheck } from "@/utils/meal/checkWire";
import { savedCheckLinks, tokenCheckLinks } from "../checkLinks";
import type { CheckLinks } from "../checkLinks";
import type { SaveCheck } from "../checkSaver";

const SAVE_DELAY_MS = 400;

/**
 * Null until the current check is saved. A check that cannot be saved gets
 * links that carry the whole check instead.
 */
export function useCheckLinks(check: SharedCheck, saveCheck: SaveCheck): CheckLinks | null {
  const [built, setBuilt] = useState<{ check: SharedCheck; links: CheckLinks } | null>(null);

  useEffect(() => {
    let live = true;
    const timer = setTimeout(() => {
      void saveCheck(check)
        .then(savedCheckLinks, () => encodeCheckLink(check).then(tokenCheckLinks))
        .then(
          (links) => {
            if (live) setBuilt({ check, links });
          },
          () => undefined
        );
    }, SAVE_DELAY_MS);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [check, saveCheck]);

  return built !== null && built.check === check ? built.links : null;
}
