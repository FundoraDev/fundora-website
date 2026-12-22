"use client";
import { useEffect } from "react";
import { installDiagnostics } from "@/lib/motion/diagnostics";

/** Dev builds only (see layout): installs window.__fx.counts() for leak checks. */
export default function FxDiagnostics() {
  useEffect(() => installDiagnostics(), []);
  return null;
}
