import type { Dictionary } from "@/i18n/dictionaries/en";
import home from "@/i18n/motion/home";

// Props for the shared Home demos, built the same way the Home page builds them so the
// demo wallet, the allocation and the covers read the same on every page.
const FUND_ICONS = ["M12 3v9h9 M21 12a9 9 0 1 1-9-9", "M3 20h18 M6 16l4-5 4 3 5-7", "M6 3h12l3 6-9 12L3 9z M3 9h18"];

export function allocationProps(dict: Dictionary) {
  const names = [home.framework.mutualFunds, ...dict.home.framework[0].items];
  return { funds: names.map((name, i) => ({ id: `fund-${i}`, name, icon: FUND_ICONS[i] })), copy: home.invest };
}

export function coverCardProps(dict: Dictionary) {
  const p = dict.home.framework[1];
  const covers = [
    { id: "life-health" as const, name: p.items[0], desc: home.framework.notes.protect[0] },
    { id: "income" as const, name: p.items[1], desc: home.framework.notes.protect[1] },
    { id: "assets" as const, name: p.items[2], desc: home.framework.notes.protect[2] },
    { id: "business" as const, name: dict.insurance.offerings[0].title, desc: dict.insurance.offerings[0].body },
  ];
  const skins: [{ id: string; name: string }, { id: string; name: string }, { id: string; name: string }] = [
    { id: "midnight", name: home.protect.skins[0] },
    { id: "gold", name: home.protect.skins[1] },
    { id: "ivory", name: home.protect.skins[2] },
  ];
  return { covers, skins, copy: home.protect, shield: { src: "/images/fx-protect-gold.avif", alt: home.protect.shieldAlt } };
}
