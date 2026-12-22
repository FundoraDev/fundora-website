import Image from "next/image";

/** The Fundora coin as a round gold medallion: the one coin component for the whole site.
 *  `/images/coin-medallion.avif` is calm-strategy.avif cropped to the coin face (256px,
 *  ~9KB; the source is a tall 320KB image cut off on its left edge), so the cut falls outside
 *  the circle. A square box, 50% radius, overflow hidden, an even gold ring.
 *  Give a pixel `size`, or a `className` with responsive sizes (e.g. "h-10 w-10 lg:h-14 lg:w-14")
 *  to avoid rendering the coin twice. */
export default function CoinMedallion({ size = 64, className = "" }: { size?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={`relative inline-block shrink-0 overflow-hidden rounded-full ${className}`}
      style={{
        ...(className.includes("w-") ? {} : { width: size, height: size }),
        background: "radial-gradient(circle at 35% 30%, #c3a346, #6a5410 80%)",
        boxShadow: "0 0 0 2px #E3C25E, 0 10px 26px -8px rgba(0,0,0,.6), 0 0 22px rgba(254,239,156,.28)",
      }}
    >
      <Image src="/images/coin-medallion.avif" alt="" fill sizes={className.includes("lg:w-14") ? "56px" : `${Math.max(size, 16)}px`} className="object-cover" />
    </span>
  );
}
