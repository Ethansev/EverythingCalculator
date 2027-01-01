import { useEffect, useState } from "react";
import { encodeCheckLink } from "@/utils/meal/checkLink";
import type { SharedCheck } from "@/utils/meal/checkLink";

/** Null while the link for the current check is still being built. */
export function useCheckLinkToken(check: SharedCheck): string | null {
  const [encoded, setEncoded] = useState<{ check: SharedCheck; token: string } | null>(null);

  useEffect(() => {
    let live = true;
    void encodeCheckLink(check).then(
      (token) => {
        if (live) setEncoded({ check, token });
      },
      () => undefined
    );
    return () => {
      live = false;
    };
  }, [check]);

  return encoded !== null && encoded.check === check ? encoded.token : null;
}
