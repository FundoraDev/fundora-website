"use client";
import { useEffect, useRef } from "react";
import { useFundoraStore } from "@/lib/store/fundora-store";

/** A page section that publishes itself as the active chapter (with the guide's
 *  line for it) when it crosses the middle of the viewport. */
export default function Chapter({ id, guideLine, className = "", children, ...rest }: { id: string; guideLine?: string; className?: string; children: React.ReactNode } & Omit<React.HTMLAttributes<HTMLElement>, "id">) {
  const ref = useRef<HTMLElement>(null);
  const setChapter = useFundoraStore((s) => s.setChapter);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setChapter(id, guideLine ?? null);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [id, guideLine, setChapter]);
  return (
    <section ref={ref} id={id} className={className} {...rest}>
      {children}
    </section>
  );
}
