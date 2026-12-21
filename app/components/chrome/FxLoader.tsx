"use client";
import dynamic from "next/dynamic";
import type { ComponentProps } from "react";

// In a client module NEXT_PUBLIC_* is inlined at build time, so with the flag off
// these conditions are constants and the bundler drops the dynamic imports: legacy
// pages carry none of the shell's JavaScript (GSAP, the store, the components).
// (In server code the variable is read at runtime and nothing is eliminated, which
// is why the gate lives here.) The shell is client-only, so it is not server-rendered.
const ON = process.env.NEXT_PUBLIC_FX === "1";
const Before = ON ? dynamic(() => import("./FxShell").then((m) => m.FxBefore), { ssr: false }) : null;
const After = ON ? dynamic(() => import("./FxShell").then((m) => m.FxAfter), { ssr: false }) : null;

export function FxBeforeLoader(props: ComponentProps<NonNullable<typeof Before>>) {
  return Before ? <Before {...props} /> : null;
}
export function FxAfterLoader(props: ComponentProps<NonNullable<typeof After>>) {
  return After ? <After {...props} /> : null;
}
