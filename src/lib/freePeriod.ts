// The free period every user gets, shown on the landing page, signup and
// billing pages. The Terms (src/app/terms/page.tsx) spell the same date out
// in their own text on purpose — if this date ever changes, update the Terms
// too and bump TERMS_VERSION in src/lib/terms.ts.
export const FREE_UNTIL_LABEL = "31 January 2027";

// The first moment after the free period: midnight UK time at the start of
// 1 February 2027 (GMT, so the same as UTC).
export const FREE_PERIOD_ENDS_AT = new Date("2027-02-01T00:00:00Z");

export const FREE_PERIOD_MESSAGE = `Booktight is free for every user until ${FREE_UNTIL_LABEL}.`;
