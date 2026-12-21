"use client";
import Image from "next/image";
import { useState } from "react";
import CopyButton from "../system/CopyButton";

/** The QR code on a white tile (it must stay white to scan) with a gold scan line. The button enlarges it. */
export default function QrCard({ title, body, alt, enlarge, shrink, copyLabel, copiedLabel, link }: { title: string; body: string; alt: string; enlarge: string; shrink: string; copyLabel: string; copiedLabel: string; link: string }) {
  const [big, setBig] = useState(false);
  return (
    <div className="cdf-card grid items-center gap-8 p-6 sm:p-10 md:grid-cols-[auto_1fr]">
      <div className="cdf-qr mx-auto" style={{ width: big ? 300 : 180, height: big ? 300 : 180, maxWidth: "100%" }}>
        <Image src="/images/app-download-qr.svg" alt={alt} width={300} height={300} unoptimized />
        <span aria-hidden className="cdf-scan" />
      </div>
      <div className="space-y-4">
        <h3 className="font-satoshi text-2xl font-extrabold">{title}</h3>
        <p className="cdf-muted text-base lg:text-lg">{body}</p>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="cdf-pill" aria-pressed={big} onClick={() => setBig((b) => !b)}>{big ? shrink : enlarge}</button>
          <CopyButton text={link} label={copyLabel} copiedLabel={copiedLabel} className="min-h-11" />
        </div>
      </div>
    </div>
  );
}
