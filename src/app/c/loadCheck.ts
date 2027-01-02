import { cache } from "react";
import { isCheckId } from "@/db/checkId";
import { findCheck } from "@/db/checks";

export const loadCheck = cache((id: string) => (isCheckId(id) ? findCheck(id) : Promise.resolve(null)));
