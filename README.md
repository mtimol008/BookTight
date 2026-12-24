This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deployment

This app is ready to deploy on Vercel or any platform that supports Next.js App Router.

### Environment variables

Copy `.env.local.example` to `.env.local` and fill in your values:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_APP_URL` (the public URL for the deployed app, e.g. `https://your-team.vercel.app`)
- `SUPABASE_SECRET_KEY` (server-only, not exposed to the browser)
- `MAPBOX_ACCESS_TOKEN`

### Build locally

```bash
npm install
npm run build
```

### Deploy on Vercel

The easiest way to publish is to connect this GitHub repository to Vercel and let Vercel detect the Next.js app.

If you prefer a direct deploy from this codebase, install the Vercel CLI and run:

```bash
npm install -g vercel
vercel
```

Need help with the deploy settings or environment variables? Ask me and I can make them exact for your project.

### Database migrations

Migration files live in `supabase/migrations/`, applied via the [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started) (pinned as a devDependency — `npx supabase <command>` always uses the exact version in `package.json`, not whatever's latest). The production project ref is `itijkrefaugbpagamxqr` (from `NEXT_PUBLIC_SUPABASE_URL` — a project ref isn't secret, it's the same string already in the public client URL).

**The database password is never shared with an AI assistant or pasted into chat.** Applying a migration to production is always run by a human, directly in their own terminal.

One-time setup (per machine), done once before any of this works:

```bash
npx supabase login
npx supabase link --project-ref itijkrefaugbpagamxqr
```

The very first time this repo is linked, every existing migration must be marked as already-applied (the CLI was never used for these — they were pasted into the Supabase SQL Editor by hand) **before running any `db push`**, or the CLI will try to replay all of them, including destructive ones from this project's early history. See the one-time repair commands below if this hasn't been done yet.

**Applying a new migration to production**, once linked:

```bash
# 1. Preview exactly what SQL would run — applies nothing.
npx supabase db push --project-ref itijkrefaugbpagamxqr --dry-run

# 2. Read the output carefully — same scrutiny as reading a migration
#    file before pasting it into the SQL Editor. If it's not exactly the
#    one new migration you expect, stop and find out why before step 3.

# 3. Apply for real. This is the only step that touches production, and
#    it needs the database password, so this part is always run by hand.
npx supabase db push --project-ref itijkrefaugbpagamxqr
```

If anything in step 2 looks wrong — more than the expected migration(s) listed, or output that doesn't match the file you just wrote — stop and investigate before running step 3.

### Backing up the database

The free Supabase tier keeps no automatic backups of its own at all — Pro adds 7 days of daily backups, but until that's worth paying for, this project backs itself up by hand instead:

```bash
npm run backup
```

Saves one JSON file per table, plus `auth_users.json`, to a new timestamped folder under `~/Desktop/booktight-backups/` (same folder earlier manual backups already used). Run it regularly — weekly is reasonable at this scale — and keep the resulting folder somewhere that isn't just this one computer (a second drive, cloud storage). See `scripts/backup-database.mjs`'s own comments for the override env var and exactly what it covers.

### Anonymous visit counts

The signed-out landing page and `/signup` fire one small JavaScript beacon to
`POST /api/visits` (no cookies, no browser storage, no IP or user-agent saved,
no personal data). Counts are stored as daily totals in `public.page_visits`,
bucketed only by UTC day, path, normalised `?ref=` label and coarse
mobile/desktop width. Bots that don't run JavaScript are not counted; the
route also requires same-origin Fetch headers. To see the totals, run this in
the Supabase SQL Editor (or with a service-role client):

```sql
select * from public.page_visit_counts order by visit_date desc;
```

### Vercel Web Analytics

`src/components/WebAnalytics.tsx` (in the root layout) sends cookie-free page
views to the project's Analytics tab in Vercel. It covers every page, signed in
or out, and strips everything from the address except the path and `?ref=`.
Privacy sections 3f, 4, 5, 7 and 8 describe it; keep them in step.

### Before switching anything on: check the legal pages still match reality

`src/app/terms/page.tsx` and `src/app/privacy/page.tsx` both carry a comment at the top of the file for this reason: re-read any claim about backups, uptime, or a hosting region against whatever plan tier is *actually* running that day — not a tier that would be nice to have. (A backup-retention promise in Privacy section 8 was found inaccurate for exactly this reason once, and fixed — see that section for the current, accurate wording.) Do this check again before switching on the paywall, and again before going live, since both are moments the business is making a bigger promise to more people.

### Switching on the paywall

**Ship the paid-plan Terms first** — `src/app/terms/page.draft-paid-plan.tsx` is the drafted, ready-to-go replacement (pricing, trial, cancellation, refunds, what happens when access lapses — see its own top comment for the exact steps: bump `TERMS_VERSION` in `src/lib/terms.ts`, delete the current `page.tsx`, rename the draft to `page.tsx`). Do this before or alongside the steps below, not after — existing accounts should see the real terms before their trial clock starts under them, and bumping `TERMS_VERSION` is what triggers the app's existing re-accept prompt (`src/app/accept-terms`) for every account that hasn't agreed to the new version yet.

Then, two steps, **in this order** — reversing them means some accounts' trials start before others', instead of everyone's starting together on the same day:

1. **Run this once, by hand, in the Supabase SQL Editor** — sets every existing account's trial to start right now:

   ```sql
   update public.subscriptions set trial_ends_at = now() + interval '14 days';
   ```

   This covers every account that existed before this point, including ones that signed up between the `subscriptions` migration landing and today (their trigger-set `trial_ends_at` gets overwritten here too) — "existing accounts' trial starts the day the paywall switches on" means *this* moment, not whenever each of them happened to sign up.

2. **Only after that's run**, in Vercel (Production), set both:
   - `PAYWALL_ENABLED=true`
   - `PAYWALL_LIVE_FROM` to today's date (e.g. `2026-12-01`) — the floor under every account's 90-day deletion clock (see `effectiveLapsedAt` in `src/lib/entitlement.ts`), so an account whose `trial_ends_at` is years in the past from before this switch-on can never look like it lapsed before the paywall even existed. **Required**: the build itself fails without it once `PAYWALL_ENABLED=true` (`scripts/check-env.mjs`).

   Then **redeploy** — both are server-only env vars read at request time, not build time, but Vercel only picks up a changed env var on the next deploy, not on existing running instances. Before this, `hasActiveEntitlement()` always returns `true` regardless of what's in `subscriptions` — the whole system can sit there inert, including new signups quietly accumulating a real `trial_ends_at` from the moment the migration ran, with zero effect until this flag flips.

### Going live (switching Stripe from test mode to live)

Everything up to this point — the Product, both Prices, the webhook endpoint, and the Customer Portal configuration — was created in Stripe **test mode**, using `sk_test_...` keys. None of it carries over automatically: test mode and live mode are two separate, parallel sets of objects in the same Stripe account, so each of these needs recreating once you're ready to actually charge real cards:

1. Switch to live mode in the Stripe Dashboard, then re-run `node scripts/create-stripe-prices.mjs` and `node scripts/create-stripe-webhook.mjs` — both scripts refuse to run against anything but an `sk_test_...` key today, so update that guard (or just run the underlying Stripe calls by hand) once you're intentionally doing this for live mode.
2. Re-apply the same Customer Portal settings (cancellation, payment methods, invoice history, business info, links to `/terms`/`/privacy`) in live mode — the Dashboard's test and live mode portal configurations are separate too.
3. Swap all four vars in Vercel (Production **and** Preview) to their live-mode values: `STRIPE_SECRET_KEY` (`sk_live_...`), `STRIPE_WEBHOOK_SECRET` (the live endpoint's own signing secret), `STRIPE_PRICE_ID_MONTHLY`, `STRIPE_PRICE_ID_YEARLY` (the live Price IDs from step 1).
4. Redeploy.

### When revenue arrives (not required for switch-on or going live)

These cost money and aren't needed to run on the free/Hobby tiers above — do them once there's actual subscription revenue to justify them, in this order:

1. **Supabase Pro** — first, since it's what actually closes the backup gap above (automatic daily backups, point-in-time recovery) rather than just adding headroom.
2. **Vercel Pro** — once traffic or team needs outgrow Hobby's limits.
3. **Register with the ICO** (the UK data protection fee, ico.org.uk) — a business-registration step, not a technical one; needs doing once this stops being a free beta with no revenue. Note this is separate from the Privacy Policy's existing mentions of the ICO as a complaints body (section 9/10) — those are a legal right for users regardless of registration status, and don't need to wait for this.
