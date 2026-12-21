import Image, { type ImageProps } from "next/image";

/** Artwork drawn for the dark theme (black ground) has a twin drawn for the light theme (ivory ground). Both are
 *  rendered; CSS (.fx-theme-dk / .fx-theme-lt in tokens.css) hides the one that is not for the current theme, and a
 *  hidden lazy image is never downloaded, so a visitor only fetches the image for their theme. */
const LIGHT: Record<string, string> = {
  "/images/fx-invest-gold.avif": "/images/fx-invest-gold-light.avif",
  "/images/fx-protect-gold.avif": "/images/fx-protect-gold-light.avif",
  "/images/fx-advisory-gold.avif": "/images/fx-advisory-gold-light.avif",
};

export const lightVariant = (src: string) => LIGHT[src];

export default function ThemedImage({ src, className = "", alt, ...rest }: ImageProps & { src: string }) {
  const light = LIGHT[src];
  if (!light) return <Image src={src} alt={alt} className={className} {...rest} />;
  const lazy = { ...rest, priority: false }; // the hidden twin must stay lazy
  return (
    <>
      <Image src={src} alt={alt} className={`${className} fx-theme-dk`} {...rest} />
      <Image src={light} alt={alt} aria-hidden={alt ? undefined : true} className={`${className} fx-theme-lt`} {...lazy} loading="lazy" />
    </>
  );
}
