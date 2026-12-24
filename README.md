# Nick CUTZZ — GitHub Pages TEST version
Static export (Next.js output: export) for testing live on GitHub Pages before the Vercel production deploy.

## What works here
Home/services/contact, booking with live availability, booking request email to Nick (EmailJS Template 1), WhatsApp tap-to-send, Admin login (Supabase Auth), approve/deny/reschedule/cancel, approved email (Template 1), denied/rescheduled email (Template 2), admin bell with pending + today/tomorrow reminders, WhatsApp reminder buttons, schedule/closures/services editing.

## What CANNOT work on GitHub Pages
Automatic customer reminder emails and Nick's 7 PM day-before digest. GitHub Pages has no server and no cron, and secret keys must never be put in a static site. Those run in the Vercel production package (nick-cutzz-production-final.zip).

## Publish steps
1. Create a NEW GitHub repo (any name, e.g. nick-cutzz-test). Upload the CONTENTS of this zip to the repo root (package.json at root, including the .github folder).
2. Repo Settings > Pages > Build and deployment > Source: GitHub Actions.
3. Repo Settings > Secrets and variables > Actions: add every secret listed in ENV-VARIABLES.txt.
4. Supabase SQL Editor: run supabase/schema.sql, then supabase/schema-github-pages.sql. Create Nick's admin user in Authentication > Users and disable public sign-ups.
5. Push to main (or Actions tab > Deploy to GitHub Pages > Run workflow). Your test URL appears in Settings > Pages: https://YOUR-USERNAME.github.io/REPO-NAME/
   Admin is at .../admin/ and booking at .../book/
6. The workflow sets the base path from the repo name automatically, so media and links work under /REPO-NAME/.

## Notes
- If the repo is named YOUR-USERNAME.github.io (root site), remove NEXT_PUBLIC_BASE_PATH from .github/workflows/deploy.yml.
- EmailJS browser sending may need your github.io domain allowed in EmailJS Account > Security if you restricted domains.
