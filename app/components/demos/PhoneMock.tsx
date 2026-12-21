import "@/app/styles/demos.css";

/** A phone frame whose screen stays dark in both themes (device mock-ups never follow the
 *  theme). Put the screen's content in `children`; it fills the screen as a flex column.
 *  Pass `overlay` for sheets and call screens that sit above the content. */
export default function PhoneMock({
  children,
  overlay,
  label,
  width = 360,
  height = 700,
  className = "",
}: {
  children: React.ReactNode;
  overlay?: React.ReactNode;
  /** Accessible name for the device group (for example "Demo advisor chat"). */
  label: string;
  width?: number;
  height?: number;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`demo-phone relative box-border max-w-full rounded-[46px] p-3 ${className}`}
      style={{ width, height, background: "linear-gradient(160deg,#2b2b30,#0c0c0f)", boxShadow: "0 40px 90px -30px rgba(0,0,0,.9), inset 0 0 0 2px rgba(255,255,255,.08)" }}
    >
      <div className="relative flex h-full flex-col overflow-hidden rounded-[36px]" style={{ background: "linear-gradient(180deg,#121016,#0b0a0d)" }}>
        <span aria-hidden className="absolute top-2.5 left-1/2 z-10 h-[18px] w-[84px] -translate-x-1/2 rounded-full bg-black" />
        {children}
        {overlay}
      </div>
    </div>
  );
}
