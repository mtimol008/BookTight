"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

/**
 * Cuts a page address down to its path plus the ?ref= link label before it
 * goes to Vercel. Password-reset links carry a sign-in token in the query
 * or #fragment, so everything else is dropped rather than picked through.
 */
function stripPrivateParts(event: BeforeSendEvent): BeforeSendEvent | null {
  try {
    const url = new URL(event.url);
    const ref = url.searchParams.get("ref");
    url.search = ref && /^[a-z0-9_-]{1,40}$/i.test(ref) ? `?ref=${ref}` : "";
    url.hash = "";
    return { ...event, url: url.href };
  } catch {
    return null;
  }
}

/**
 * Vercel Web Analytics (cookie-free page views, seen in the Vercel dashboard).
 *
 * The paths are fixed on purpose. By default the package uses a random path
 * that changes every build, which the login gate in src/proxy.ts would
 * redirect to /login for signed-out visitors. proxy.ts exempts /_vercel/.
 */
export function WebAnalytics() {
  const isDev = process.env.NODE_ENV === "development";
  return (
    <Analytics
      beforeSend={stripPrivateParts}
      scriptSrc={isDev ? undefined : "/_vercel/insights/script.js"}
      viewEndpoint="/_vercel/insights/view"
      eventEndpoint="/_vercel/insights/event"
      sessionEndpoint="/_vercel/insights/session"
    />
  );
}
