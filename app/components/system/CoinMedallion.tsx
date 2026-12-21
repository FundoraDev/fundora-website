import Image from "next/image";

// The source (calm-strategy.avif) is a tall, tilted coin cut off on its left
// edge. We zoom into the coin face so the cut falls outside the circle: the image
// is drawn ZOOM times the medallion wide, with the "f." glyph (FACE_X/FACE_Y, as
// fractions of the image) placed at the centre of the circle.
const ZOOM = 2;
const ASPECT = 2 / 3; // image width / height
const FACE_X = 0.25;
const FACE_Y = 0.45;

/** The Fundora coin as a round gold medallion. The single coin component for the
 *  whole site: a square box, 50% radius, overflow hidden, an even gold ring. */
export default function CoinMedallion({ size = 64, className = "" }: { size?: number; className?: string }) {
  const w = size * ZOOM;
  const h = w / ASPECT;
  return (
    <span
      aria-hidden
      className={`relative inline-block shrink-0 overflow-hidden rounded-full ${className}`}
      style={{
        width: size,
        height: size,
        background: "radial-gradient(circle at 35% 30%, #c3a346, #6a5410 80%)",
        boxShadow: "0 0 0 2px #E3C25E, 0 10px 26px -8px rgba(0,0,0,.6), 0 0 22px rgba(254,239,156,.28)",
      }}
    >
      <span className="absolute block" style={{ width: w, height: h, left: size / 2 - FACE_X * w, top: size / 2 - FACE_Y * h }}>
        <Image src="/images/calm-strategy.avif" alt="" fill sizes={`${Math.ceil(w * 2)}px`} className="object-cover" />
      </span>
    </span>
  );
}
