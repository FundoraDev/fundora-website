"use client";
import dynamic from "next/dynamic";
import type { ComponentProps } from "react";

// Same gate as FxLoader, but SSR stays on: the nav and footer are real page
// content and must be in the server HTML. The flag is inlined in client code, so a
// flag-off build drops these imports and ships none of this chrome.
const ON = process.env.NEXT_PUBLIC_FX === "1";
const Nav = ON ? dynamic(() => import("./FxNavbar")) : null;
const Foot = ON ? dynamic(() => import("./FxFooter")) : null;

export function FxNavLoader(props: ComponentProps<NonNullable<typeof Nav>>) {
  return Nav ? <Nav {...props} /> : null;
}
export function FxFooterLoader(props: ComponentProps<NonNullable<typeof Foot>>) {
  return Foot ? <Foot {...props} /> : null;
}
