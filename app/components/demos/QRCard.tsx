"use client";
import Image from "next/image";
import { useInView } from "@/lib/motion/use-in-view";
import "@/app/styles/demos.css";

/** The app-download QR code on a white card with a gold scan line (paused off-screen,
 *  off with reduced motion). The code itself is public/images/app-download-qr.svg and
 *  links straight to the Google Play listing. */
export default function QRCard({
  alt,
  caption,
  title,
  src = "/images/app-download-qr.svg",
  size = 200,
  className = "",
}: {
  alt: string;
  caption?: string;
  title?: string;
  src?: string;
  size?: number;
  className?: string;
}) {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <div className={`flex flex-col items-center gap-3 text-center ${className}`}>
      {title && <p className="font-satoshi text-lg font-extrabold text-[var(--ink)]">{title}</p>}
      <div ref={ref} className={`relative rounded-[26px] bg-white p-4 shadow-[0_20px_50px_-20px_rgba(0,0,0,.6)] ${inView ? "" : "fx-paused"}`}>
        <Image src={src} alt={alt} width={size} height={size} unoptimized className="block h-auto max-w-full" style={{ width: size }} />
        <i aria-hidden className="demo-scan absolute right-2.5 left-2.5 h-[3px] rounded-[3px] bg-[#E8C45A]" style={{ top: "4%", boxShadow: "0 0 12px 3px rgba(232,196,90,.7)" }} />
      </div>
      {caption && <p className="max-w-[260px] text-sm text-[rgba(var(--fg-rgb),.8)]">{caption}</p>}
    </div>
  );
}
