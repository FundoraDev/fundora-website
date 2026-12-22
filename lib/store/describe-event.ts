import type { DemoEvent } from "./fundora-store";
import type { MotionCopy } from "@/i18n/motion/en";
import { formatNaira } from "@/app/components/system/CountUp";

/** The one place a demo event becomes words (live region, guide bubble, bell).
 *  Deliberately never says "transaction" or "payment" (compliance). */
export function describeEvent(e: DemoEvent, copy: MotionCopy["events"], lang: string): string {
  switch (e.type) {
    case "invested":
      return copy.invested.replace("{amount}", formatNaira(e.amount, lang));
    case "insufficient":
      return copy.insufficient;
    case "coverToggled":
      return e.on ? copy.coverOn : copy.coverOff;
    case "legacyAdded":
      return copy.legacyAdded.replace("{amount}", formatNaira(e.amount, lang));
    case "refilled":
      return copy.refilled;
  }
}
