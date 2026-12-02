import type { TFunction } from "@bridgelyn/maya-kit";

import type { ReadingStatus } from "../api/research";

/** Reading-status labels. Each literal sits inside `t()` for the translation check. */
export function statusLabel(t: TFunction, status: ReadingStatus | "all"): string {
  switch (status) {
    case "reading":
      return t("Reading");
    case "done":
      return t("Done");
    case "all":
      return t("All");
    default:
      return t("To read");
  }
}
