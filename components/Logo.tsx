/** The app mark (the same artwork as the home-screen icon) and the product name. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/icon.svg" alt="" width={28} height={28} className="size-7" />
      <span className="text-[17px] font-semibold">Days Counter</span>
    </span>
  );
}
