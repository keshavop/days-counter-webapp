import Link from "next/link";
import { buttonClass } from "./Controls";

export function NotFound() {
  return (
    <div className="mx-auto mt-16 max-w-md px-6 text-center">
      <h1 className="text-2xl font-semibold">Event not found</h1>
      <p className="mt-2 text-[15px] text-sub">It may have been deleted on another device. Try syncing, or go back to your events.</p>
      <Link href="/" className={`${buttonClass.primary} mt-6`}>
        Back to events
      </Link>
    </div>
  );
}
