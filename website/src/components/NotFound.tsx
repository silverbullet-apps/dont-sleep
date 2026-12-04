import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { MoonIcon } from "./Icons";
import { SiteFooter, SiteHeader } from "./SiteChrome";

export function NotFound({ children }: { children?: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 pt-16 sm:px-8 sm:pt-24">
        <MoonIcon className="size-10 text-night" />
        <h1 className="mt-6 font-display text-5xl font-extrabold tracking-[-0.03em] text-ink sm:text-6xl">
          This page is fast asleep.
        </h1>
        <div className="mt-4 max-w-[34rem] text-lg text-slate">
          {children || <p>There’s nothing at this address. It may have moved, or the link has a typo.</p>}
        </div>
        <Link to="/" className="mt-8 inline-block rounded-full bg-ink px-5 py-2.5 font-semibold text-white hover:bg-night">
          Go to the home page
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
