"use client";
import { getImageProps } from "next/image";
import { preload } from "react-dom";

/** Art-directed hero photo: ONE image is downloaded, chosen by a media query. Two
 *  `<Image priority>` siblings hidden with CSS both get preloaded at high priority,
 *  doubling hero bytes and competing with the real LCP image. Here a `<picture>`
 *  picks the source and a media-matched preload hints only that one. */
export default function HeroPicture({ desktop, mobile, className = "", style }: { desktop: string; mobile: string; className?: string; style?: React.CSSProperties }) {
  const common = { alt: "", fill: true, sizes: "100vw", quality: 75 } as const;
  const dk = getImageProps({ ...common, src: desktop }).props;
  const mb = getImageProps({ ...common, src: mobile }).props;
  const MQ = "(min-width: 768px)";
  preload(mb.src, { as: "image", imageSrcSet: mb.srcSet, imageSizes: "100vw", fetchPriority: "high", media: `not all and ${MQ}` });
  preload(dk.src, { as: "image", imageSrcSet: dk.srcSet, imageSizes: "100vw", fetchPriority: "high", media: MQ });
  return (
    <picture>
      <source media={MQ} srcSet={dk.srcSet} sizes="100vw" />
      <img {...mb} alt="" fetchPriority="high" loading="eager" decoding="async" className={className} style={{ ...mb.style, ...style }} />
    </picture>
  );
}
