# Nick CUTZZ — Plain HTML / CSS / JavaScript version
Same design and features as the preview, no build step. Open index.html or host the folder anywhere (GitHub Pages, Netlify, any web host).

## Files
index.html, services.html, book.html, contact.html, admin.html
css/style.css — all styling
js/config.js — YOUR keys go here (public values only)
js/common.js — header/footer, services, WhatsApp + EmailJS helpers
js/book.js — booking flow   js/admin.js — admin dashboard + bell
media/ — logo, barber photo, 4 hero videos, 4 service videos
supabase/ — database setup SQL

## Setup (one time)
1. Supabase SQL Editor: run supabase/schema.sql, then supabase/schema-github-pages.sql.
   Create Nick's admin user in Authentication > Users; disable public sign-ups.
2. Open js/config.js and paste: Supabase URL + anon key, EmailJS service ID + public key,
   Template 1 ID (booking request + approved), Template 2 ID (denied/rescheduled/reminders).
   NEVER put the Supabase service-role key or EmailJS private key in this site.
3. Upload the whole folder to your host. For GitHub Pages: put contents at repo root,
   Settings > Pages > Deploy from branch > main / (root).

## What works
Booking with live availability (hours, days off, closures, booked slots), Pending requests block the slot,
booking email to Nick, WhatsApp booking message, admin login, approve/deny/reschedule/cancel/complete,
approved email (Template 1), denied/rescheduled email (Template 2), WhatsApp customer + reminder buttons,
admin bell (pending + today/tomorrow reminders), schedule/closure/service editing.

## Limit of plain HTML
Automatic reminder emails + Nick's 7 PM day-before digest need a scheduler; they run in the Vercel
production package, or can be added later with Supabase Edge Functions + cron. The bell and WhatsApp
reminder buttons cover reminders manually here.
