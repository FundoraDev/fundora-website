import Image from "next/image";

/** The Fundora coin: calm-strategy.avif in a round gold medallion (the source
 *  image is cropped on its left edge, so it is positioned to hide that). */
export default function CoinMedallion({ size = 64, className = "" }: { size?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={`relative inline-block shrink-0 overflow-hidden rounded-full ${className}`}
      style={{
        width: size,
        height: size,
        background: "radial-gradient(circle at 30% 25%, #feef9c, #c3a346 70%)",
        boxShadow: "0 0 0 2px #e3c25e, 0 10px 30px -8px rgba(195,163,70,.7)",
      }}
    >
      <Image src="/images/calm-strategy.avif" alt="" fill sizes={`${size}px`} className="object-cover" style={{ objectPosition: "72% 50%" }} />
    </span>
  );
}
