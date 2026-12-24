# Nick CUTZZ Production Website (Revised)
Next.js + TypeScript + Supabase + EmailJS + FREE WhatsApp tap-to-send (wa.me). No Twilio, no paid WhatsApp, no Google Calendar.

## WhatsApp flow (free)
- Customer submits booking -> confirmation screen shows "Send booking to Nick on WhatsApp" (wa.me/18762056390) pre-filled:
  Hey Nick, I just requested an appointment:
  Name / Service / Date and time / Phone / Email / Additional details (only lines provided are shown)
- Admin approves/denies/reschedules -> "Message customer on WhatsApp" button appears on that appointment, pre-filled for that status. Nick taps send.
- EmailJS still sends automatic emails (barber alert + customer approval/denial/reschedule when email provided).

## 1. Copy into the Vercel-created GitHub repo
Clone that repo, copy everything INSIDE this nick-cutzz folder into it (package.json at repo root, keep the repo's .git folder), commit, push. Vercel auto-deploys.

## 2. Vercel environment variables
Project Settings > Environment Variables. Copy names from .env.example. No Twilio variables. Redeploy after adding.

## 3. Supabase
Run supabase/schema.sql in SQL Editor. Create Nick's admin user in Authentication > Users; disable public sign-ups.

## 4. EmailJS
TWO templates only. Template 1 (NEXT_PUBLIC_EMAILJS_TEMPLATE_ID): new request to Nick + approved appointment to customer. Template 2 (NEXT_PUBLIC_EMAILJS_REMINDER_TEMPLATE_ID): customer reminders, denied, rescheduled, and Nick's day-before digest. Template 2 fields: To={{to_email}}, Subject={{subject}}, Content uses {{to_name}}, {{message}}, {{details}}.

## Notes
- Media included in public/media (logo, barber photo, 4 hero videos cycling, 4 service videos).
- Exact map coordinates still to be added; pin searches Three Mile Tavares Gardens, Kingston, Jamaica.
- Opening hours default 9:00-18:00, closed Sunday, 45-min slots until Nick confirms; change in Admin.

## Email reminders (free, replaces Twilio reminders)
Vercel Cron runs /api/cron/reminders twice daily (Hobby free limit): 7 PM Jamaica sends day-before reminders, 9 AM Jamaica sends morning-of reminders, to approved/rescheduled customers who gave an email. Sent flags in the database prevent duplicates.
Setup: create the EmailJS reminder template, add NEXT_PUBLIC_EMAILJS_REMINDER_TEMPLATE_ID, EMAILJS_PRIVATE_KEY and CRON_SECRET (any long random string you invent) in Vercel env vars. In EmailJS dashboard: Account > Security > enable "Allow EmailJS API for non-browser applications" and "Use Private Key" (server calls are blocked without this). Never put the private key in frontend code or GitHub.
Customers without email get no automatic reminder; Nick can tap their WhatsApp button in Admin instead.

## Final additions in this package
- Admin bell (top right): badge = pending requests + due reminders (approved/rescheduled today or tomorrow, Jamaica time). Bell panel lists them with a free WhatsApp reminder button per customer. Approved/rescheduled rows also have a WhatsApp reminder button.
- Nick's digest: the 7 PM Jamaica cron also emails BARBER_EMAIL one list of tomorrow's approved appointments (time, customer, service, phone, notes) using Template 2. No morning digest for Nick. Duplicate digest for the same date is prevented via the notifications log.
- No SMS, no Twilio, no Google Calendar.
- Copy the CONTENTS of this zip into the repo root (package.json at root), keep the repo .git folder, commit and push.
