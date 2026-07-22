# Crikipedia — Ringmer Cricket Club

A wiki-style, photo-first stats tracker for the club. Anyone can upload a match
photo, tag who's in it and what happened, and the app builds player stats,
galleries, and end-of-season awards automatically.

## What's here

- `supabase/schema.sql` — the database: players, matches, moments (photo +
  tag), moment_players (who's involved), sledges (optional banter log), and a
  `season_stats` view that auto-calculates the leaderboard.
- `src/` — a React (Vite) app with 5 pages: Home feed, Players, Player
  profile (the "scorebook page" look), Upload (photo + tag flow), Awards.
- Design: a scorebook/almanac look (Fraunces serif headings, mono stats,
  cream ledger-lined background, Polaroid-style player photos) rather than a
  generic wiki template.

## Setup (about 15 minutes)

**1. Create a Supabase project**
- Go to supabase.com → New project
- In the SQL editor, paste and run `supabase/schema.sql`
- In Storage, create a new **public** bucket called `moment-photos`
- In Project Settings → API, copy your Project URL and anon public key

**2. Configure the app**
- Copy `.env.example` to `.env` and fill in your Supabase URL and anon key
- `npm install`
- `npm run dev` to test locally

**3. Deploy to Netlify (matches your usual GitHub → Netlify flow)**
- Push this folder to a new GitHub repo, e.g. `ringercc/crikipedia`
- In Netlify: New site from Git → pick the repo
- Build command: `npm run build`
- Publish directory: `dist`
- Add the same two environment variables (`VITE_SUPABASE_URL`,
  `VITE_SUPABASE_ANON_KEY`) in Netlify's Site settings → Environment variables
- Deploy — Netlify will auto-redeploy on every push, same as your other sites

**4. Seed it**
- Add the squad on the Players page
- Add upcoming/past matches directly in Supabase's table editor for now
  (a "create match" form is a natural v2 addition)
- Start tagging moments from match day

## Notes on scope (this is v1)

- **No login/auth** — it's open to anyone with the link, like a wiki. Fine
  for a private club link; if it ever needs to stop strangers editing, add
  Supabase Auth with a simple shared club password gate.
- **Sledges** table exists in the schema but there's no UI for adding one
  yet — deliberately left out of v1 so you can gauge whether the team
  actually wants that feature before building it.
- **Match creation** has no UI yet — quickest to add matches via the
  Supabase table editor until there's a "create match" form.
- **Awards page** recalculates live from whatever's been tagged — there's no
  "season" boundary yet, so right now it's a running all-time award. Adding
  a season/date-range filter is a natural next step once there's more data.

## Natural next features (once the core loop is proven)

- "Create match" form so no one needs the Supabase dashboard
- Sledge logging + voting UI
- A generated end-of-season PDF/slideshow (matches the "auto awards night"
  idea) — could reuse your Python/ReportLab PDF workflow from APTO
- Player self-editing (bio, avatar) once there's light auth
