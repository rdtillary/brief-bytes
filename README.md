# Brief Bytes

Current affairs in short, marked for your exam. Swipe right to save, left to delete.

- **Site**: React and Vite, a free static site on Render. Pushing to `main` redeploys it.
- **Data**: Supabase. `supabase/migrations` holds the schema, access rules and schedules.
- **News**: `supabase/functions/ingest` reads the RSS feeds in the `feeds` table every 2 hours (7:00, 9:00, 11:00 IST and so on), drops stories that are not exam material, removes duplicates and files the rest by topic.
- **Exam view**: rules and fixed facts in `src/exams.js`.

Run it locally: `npm install`, then `npm run dev`.

After a fresh database install, add `ingest_url` to `private.config` and an admin row to `private.admins`.

Headlines, summaries and photos belong to the publishers named on each card.
