import Link from "next/link";
import CoinMedallion from "../system/CoinMedallion";

// TODO(content): point at the booking tool once its URL is supplied; the Contact page hosts the booking strip meanwhile.
export default function FloatingCTA({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} aria-label={label} className="fx btn-gold fixed right-4 bottom-4 z-[60] gap-2 !pl-2 max-sm:!p-2 md:right-6 md:bottom-6">
      <CoinMedallion size={32} />
      <span className="max-sm:hidden">{label}</span>
    </Link>
  );
}
