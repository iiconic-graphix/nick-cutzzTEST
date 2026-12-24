create table if not exists services(id bigint generated always as identity primary key,name text not null,description text,price int not null,active boolean default true,created_at timestamptz default now());
create table if not exists appointments(id bigint generated always as identity primary key,customer_name text not null,customer_phone text not null,customer_email text,notes text,service_id bigint references services(id),date date not null,time time not null,status text not null default 'pending' check(status in('pending','approved','denied','rescheduled','completed','cancelled')),created_at timestamptz default now());
create unique index if not exists one_active_booking on appointments(date,time) where status in('pending','approved','rescheduled');
create table if not exists schedule_settings(id int primary key,open_time time default '09:00',close_time time default '18:00',slot_mins int default 45,closed_weekdays int[] default '{0}');
create table if not exists closures(id bigint generated always as identity primary key,date date not null,time time,reason text);
create table if not exists notifications(id bigint generated always as identity primary key,appointment_id bigint references appointments(id),channel text,recipient text,type text,status text,detail text,created_at timestamptz default now());
insert into schedule_settings(id) values(1) on conflict(id) do nothing;
insert into services(name,description,price) values('Men / Ladies Trim and Shave','Precision trim and clean shave finish.',1500),('Line Up','Sharp hairline and beard line-up.',1000),('Boy Trim','Clean, fresh trim for young kings.',800),('Fade + Dye / Design','Fade with colour or custom design work.',1000) on conflict do nothing;
alter table services enable row level security;alter table appointments enable row level security;alter table schedule_settings enable row level security;alter table closures enable row level security;alter table notifications enable row level security;
create policy "public read services" on services for select using(active=true);

alter table appointments add column if not exists notes text;
alter table appointments add column if not exists reminder_day_before_sent_at timestamptz;
alter table appointments add column if not exists reminder_day_of_sent_at timestamptz;
