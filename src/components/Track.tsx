"use client";
import { useEffect } from "react";
import Link from "next/link";
import { CONSENT_EVENT, captureUtm, track } from "@/lib/analytics/client";

/** Fires a page-level event once. If the visitor accepts analytics later on this page, it fires then. */
export function PageEvent({ name, props }: { name: string; props?: Record<string, unknown> }) {
  useEffect(() => {
    captureUtm();
    track(name, props, { once: true });
    const h = () => track(name, props, { once: true });
    window.addEventListener(CONSENT_EVENT, h);
    return () => window.removeEventListener(CONSENT_EVENT, h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name]);
  return null;
}

export function TrackedLink({ event, where, ...props }: React.ComponentProps<typeof Link> & { event: string; where?: string }) {
  return <Link {...props} onClick={(e) => { track(event, { where }); props.onClick?.(e); }} />;
}
