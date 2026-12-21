"use client";
import dynamic from "next/dynamic";

// Same gate as FxChromeLoader: the flag is inlined in client code, so a flag-off build
// drops the import and the legacy 404 ships none of the interactive one.
export const FxNotFound = process.env.NEXT_PUBLIC_FX === "1" ? dynamic(() => import("./FxNotFound")) : null;
