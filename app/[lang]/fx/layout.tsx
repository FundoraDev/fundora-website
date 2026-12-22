import { notFound } from "next/navigation";

// The interactive pages exist only in builds with NEXT_PUBLIC_FX=1.
export default function FxLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NEXT_PUBLIC_FX !== "1") notFound();
  return children;
}
