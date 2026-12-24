-- Run AFTER schema.sql. GitHub Pages is static, so the browser talks to Supabase directly.
-- Public: read services/settings/closures, see booked times only (view), submit a pending booking.
-- Logged-in admin only: everything else. Disable public sign-ups in Supabase Auth.
create or replace view booked_slots as select date,time from appointments where status in ('pending','approved','rescheduled');
revoke all on booked_slots from anon,authenticated;
grant select on booked_slots to anon,authenticated;
drop policy if exists "public read settings" on schedule_settings;
create policy "public read settings" on schedule_settings for select using(true);
drop policy if exists "public read closures" on closures;
create policy "public read closures" on closures for select using(true);
drop policy if exists "public submit booking" on appointments;
create policy "public submit booking" on appointments for insert with check(status='pending');
drop policy if exists "admin all appointments" on appointments;
create policy "admin all appointments" on appointments for all to authenticated using(true) with check(true);
drop policy if exists "admin all settings" on schedule_settings;
create policy "admin all settings" on schedule_settings for all to authenticated using(true) with check(true);
drop policy if exists "admin all closures" on closures;
create policy "admin all closures" on closures for all to authenticated using(true) with check(true);
drop policy if exists "admin all services" on services;
create policy "admin all services" on services for all to authenticated using(true) with check(true);
drop policy if exists "admin all notifications" on notifications;
create policy "admin all notifications" on notifications for all to authenticated using(true) with check(true);
