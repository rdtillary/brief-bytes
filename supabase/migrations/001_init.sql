-- Brief Bytes schema. Browsers never touch tables directly except public reads of exam_dates;
-- everything else goes through the functions below.
create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.feeds(
  id int generated always as identity primary key,
  name text not null, url text not null unique,
  default_topic text, min_score int not null default 2, active boolean not null default true,
  last_status text, last_run timestamptz);

create table public.articles(
  id uuid primary key default gen_random_uuid(),
  url text not null unique, title text not null, summary text not null,
  image text, source text not null, topic text not null, score int not null default 1,
  pinned boolean not null default false, hidden boolean not null default false,
  published_at timestamptz not null, created_at timestamptz not null default now());
create index articles_recent on public.articles(published_at desc) where not hidden;

create table public.app_users(
  id uuid primary key default gen_random_uuid(),
  email text not null unique, name text not null, exam text,
  created_at timestamptz not null default now(), last_seen timestamptz not null default now());

create table public.swipes(
  user_id uuid not null references public.app_users on delete cascade,
  article_id uuid not null references public.articles on delete cascade,
  action text not null check(action in ('save','delete')),
  created_at timestamptz not null default now(),
  primary key(user_id, article_id));
create index swipes_article on public.swipes(article_id);

create table public.exam_dates(
  id int generated always as identity primary key,
  exam text not null, label text not null, on_date date not null, unique(exam,label));

create table public.ingest_runs(
  id int generated always as identity primary key,
  ran_at timestamptz not null default now(), added int not null, detail jsonb);

create table private.config(key text primary key, value text not null);
create table private.admins(
  email text primary key, pass_hash text, setup_hash text,
  fails int not null default 0, locked_until timestamptz);
create table private.admin_sessions(
  token_hash text primary key, email text not null references private.admins on delete cascade,
  expires_at timestamptz not null);
insert into private.config values('ingest_secret', encode(extensions.gen_random_bytes(32),'hex'));

alter table public.feeds enable row level security;
alter table public.articles enable row level security;
alter table public.app_users enable row level security;
alter table public.swipes enable row level security;
alter table public.exam_dates enable row level security;
alter table public.ingest_runs enable row level security;
create policy "dates are public" on public.exam_dates for select to anon, authenticated using (true);

-- ---------- readers ----------
create function public.sign_in(p_name text, p_email text) returns json
language plpgsql security definer set search_path='' as $$
declare u public.app_users; e text := lower(trim(p_email)); n text := left(trim(p_name),60);
begin
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$' or length(e)>200 then raise exception 'That email does not look right. Check it and try again.'; end if;
  if n = '' then raise exception 'Enter your name.'; end if;
  insert into public.app_users(email,name) values(e,n)
  on conflict(email) do update set last_seen=now(), name=excluded.name returning * into u;
  return json_build_object('id',u.id,'name',u.name,'email',u.email,'exam',u.exam,
    'is_admin', exists(select 1 from private.admins a where a.email=e));
end $$;

create function public.set_exam(p_user uuid, p_exam text) returns void
language sql security definer set search_path='' as
$$ update public.app_users set exam=left(p_exam,20), last_seen=now() where id=p_user $$;

create function public.get_deck(p_user uuid) returns json
language sql stable security definer set search_path='' as $$
  select coalesce(json_agg(t),'[]') from (
    select a.id,a.url,a.title,a.summary,a.image,a.source,a.topic,a.score,a.pinned,a.published_at
    from public.articles a
    where not a.hidden and (a.pinned or a.published_at > now()-interval '4 days')
      and not exists(select 1 from public.swipes s where s.user_id=p_user and s.article_id=a.id)
    order by a.pinned desc, a.published_at desc limit 150) t $$;

create function public.get_saved(p_user uuid) returns json
language sql stable security definer set search_path='' as $$
  select coalesce(json_agg(t),'[]') from (
    select a.id,a.url,a.title,a.summary,a.image,a.source,a.topic,a.score,a.published_at,s.created_at saved_at
    from public.swipes s join public.articles a on a.id=s.article_id
    where s.user_id=p_user and s.action='save' order by s.created_at desc limit 500) t $$;

create function public.swipe(p_user uuid, p_article uuid, p_action text) returns void
language plpgsql security definer set search_path='' as $$
begin
  if p_action is null then delete from public.swipes where user_id=p_user and article_id=p_article;
  else insert into public.swipes(user_id,article_id,action) values(p_user,p_article,p_action)
    on conflict(user_id,article_id) do update set action=excluded.action, created_at=now();
  end if;
end $$;

-- ---------- admin ----------
create function private.hash(t text) returns text language sql immutable set search_path='' as
$$ select encode(extensions.digest(t,'sha256'),'hex') $$;

create function private.need_admin(t text) returns void language plpgsql set search_path='' as $$
begin
  if not exists(select 1 from private.admin_sessions where token_hash=private.hash(t) and expires_at>now())
  then raise exception 'Admin session ended. Enter your passcode again.'; end if;
end $$;

create function private.new_session(e text) returns text language plpgsql set search_path='' as $$
declare t text := encode(extensions.gen_random_bytes(32),'hex');
begin
  delete from private.admin_sessions where expires_at<now();
  insert into private.admin_sessions values(private.hash(t),e,now()+interval '12 hours');
  return t;
end $$;

-- One-time setup link lets the owner choose a passcode; the link dies once used.
create function public.admin_setup(p_code text, p_passcode text) returns text
language plpgsql security definer set search_path='' as $$
declare e text;
begin
  if length(p_passcode)<8 then raise exception 'Use at least 8 characters.'; end if;
  update private.admins set pass_hash=extensions.crypt(p_passcode,extensions.gen_salt('bf',10)), setup_hash=null, fails=0, locked_until=null
  where setup_hash=private.hash(p_code) returning email into e;
  if e is null then raise exception 'This setup link has already been used.'; end if;
  return private.new_session(e);
end $$;

-- Returns null on a wrong passcode so the failure count is kept (an exception would roll it back).
create function public.admin_login(p_email text, p_passcode text) returns text
language plpgsql security definer set search_path='' as $$
declare a private.admins;
begin
  select * into a from private.admins where email=lower(trim(p_email)) for update;
  if a.email is null or a.pass_hash is null then return null; end if;
  if a.locked_until > now() then raise exception 'Too many wrong tries. Wait 15 minutes.'; end if;
  if extensions.crypt(p_passcode,a.pass_hash)=a.pass_hash then
    update private.admins set fails=0, locked_until=null where email=a.email;
    return private.new_session(a.email);
  end if;
  update private.admins set fails=case when fails>=4 then 0 else fails+1 end,
    locked_until=case when fails>=4 then now()+interval '15 minutes' end where email=a.email;
  return null;
end $$;

create function public.admin_overview(p_token text) returns json
language plpgsql security definer set search_path='' as $$
begin
  perform private.need_admin(p_token);
  return json_build_object(
    'users',(select count(*) from public.app_users),
    'active',(select count(*) from public.app_users where last_seen>now()-interval '1 day'),
    'cards',(select count(*) from public.articles where not hidden and published_at>now()-interval '4 days'),
    'saves',(select count(*) from public.swipes where action='save'),
    'exams',(select coalesce(json_agg(x),'[]') from (select exam, count(*) n from public.app_users where exam is not null group by 1 order by 2 desc) x),
    'runs',(select coalesce(json_agg(x),'[]') from (select ran_at, added from public.ingest_runs order by id desc limit 6) x),
    'feeds',(select coalesce(json_agg(x order by x.name),'[]') from (select id,name,active,last_status,last_run from public.feeds) x),
    'people',(select coalesce(json_agg(x),'[]') from (select u.name,u.email,u.exam,u.last_seen,(select count(*) from public.swipes s where s.user_id=u.id and s.action='save') saves from public.app_users u order by u.last_seen desc limit 100) x));
end $$;

create function public.admin_articles(p_token text, p_query text) returns json
language plpgsql security definer set search_path='' as $$
begin
  perform private.need_admin(p_token);
  return (select coalesce(json_agg(x),'[]') from (
    select a.id,a.title,a.summary,a.image,a.url,a.source,a.topic,a.pinned,a.hidden,a.published_at from public.articles a
    where coalesce(p_query,'')='' or strpos(lower(a.title),lower(p_query))>0
    order by a.pinned desc, a.published_at desc limit 60) x);
end $$;

create function public.admin_flag(p_token text, p_article uuid, p_pinned boolean, p_hidden boolean) returns void
language plpgsql security definer set search_path='' as $$
begin
  perform private.need_admin(p_token);
  update public.articles set pinned=p_pinned, hidden=p_hidden where id=p_article;
end $$;

create function public.admin_add(p_token text, p_title text, p_summary text, p_topic text, p_url text, p_image text, p_source text) returns void
language plpgsql security definer set search_path='' as $$
begin
  perform private.need_admin(p_token);
  if trim(p_title)='' or trim(p_summary)='' then raise exception 'Add a headline and a summary.'; end if;
  if p_url !~ '^https://' or (coalesce(p_image,'')<>'' and p_image !~ '^https://') then raise exception 'Links must start with https://'; end if;
  insert into public.articles(url,title,summary,image,source,topic,score,pinned,published_at)
  values(p_url,trim(p_title),trim(p_summary),nullif(p_image,''),coalesce(nullif(trim(p_source),''),'Brief Bytes'),p_topic,5,true,now());
exception when unique_violation then raise exception 'A card with this link already exists.';
end $$;

create function public.admin_feed(p_token text, p_feed int, p_active boolean) returns void
language plpgsql security definer set search_path='' as $$
begin
  perform private.need_admin(p_token);
  update public.feeds set active=p_active where id=p_feed;
end $$;

create function public.admin_date(p_token text, p_exam text, p_label text, p_date date) returns void
language plpgsql security definer set search_path='' as $$
begin
  perform private.need_admin(p_token);
  if p_date is null then delete from public.exam_dates where exam=p_exam and label=p_label;
  else insert into public.exam_dates(exam,label,on_date) values(p_exam,trim(p_label),p_date)
    on conflict(exam,label) do update set on_date=excluded.on_date;
  end if;
end $$;

-- ---------- news updater ----------
create function private.run_ingest() returns void language sql security definer set search_path='' as $$
  select net.http_post(url:=(select value from private.config where key='ingest_url'),
    headers:=jsonb_build_object('Content-Type','application/json','x-ingest-secret',(select value from private.config where key='ingest_secret')),
    body:='{}'::jsonb, timeout_milliseconds:=60000) $$;

create function public.admin_refresh(p_token text) returns void
language plpgsql security definer set search_path='' as $$
begin
  perform private.need_admin(p_token);
  if exists(select 1 from public.ingest_runs where ran_at>now()-interval '1 minute') then raise exception 'Cards were refreshed less than a minute ago.'; end if;
  perform private.run_ingest();
end $$;

create function public.ingest_allowed(p_secret text) returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from private.config where key='ingest_secret' and value=p_secret) $$;
revoke execute on function public.ingest_allowed(text) from public, anon, authenticated;
grant execute on function public.ingest_allowed(text) to service_role;
revoke execute on all functions in schema private from public, anon, authenticated;

-- Every 2 hours, on the odd hour in India (7:00, 9:00, 11:00 ... IST)
select cron.schedule('brief-bytes-news','30 1-23/2 * * *','select private.run_ingest()');
-- Nightly tidy: old cards nobody saved, and old logs
select cron.schedule('brief-bytes-tidy','45 20 * * *',$$
  delete from public.articles a where published_at<now()-interval '30 days' and not pinned
    and not exists(select 1 from public.swipes s where s.article_id=a.id and s.action='save');
  delete from public.ingest_runs where ran_at<now()-interval '30 days';
  delete from cron.job_run_details where end_time<now()-interval '7 days'; $$);

insert into public.feeds(name,url,default_topic,min_score) values
('The Hindu: National','https://www.thehindu.com/news/national/feeder/default.rss',null,3),
('The Hindu: World','https://www.thehindu.com/news/international/feeder/default.rss','world',2),
('The Hindu: Economy','https://www.thehindu.com/business/Economy/feeder/default.rss','economy',1),
('The Hindu: Science','https://www.thehindu.com/sci-tech/science/feeder/default.rss','science',1),
('The Hindu: Environment','https://www.thehindu.com/sci-tech/energy-and-environment/feeder/default.rss','environment',1),
('The Hindu: Sport','https://www.thehindu.com/sport/feeder/default.rss','sports',2),
('Mint: Economy','https://www.livemint.com/rss/economy','economy',1),
('Mint: Politics','https://www.livemint.com/rss/politics',null,2),
('Hindustan Times: India','https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml',null,3),
('NDTV: India','https://feeds.feedburner.com/ndtvnews-india-news',null,3),
('ThePrint: Defence','https://theprint.in/category/defence/feed/','defence',1),
('Economic Times: Defence','https://economictimes.indiatimes.com/news/defence/rssfeeds/46687796.cms','defence',1),
('Economic Times: Economy','https://economictimes.indiatimes.com/news/economy/rssfeeds/1373380680.cms','economy',1);

insert into public.exam_dates(exam,label,on_date) values
('upsc','Notification','2027-01-13'),('upsc','Last date to apply','2027-02-02'),('upsc','Prelims','2027-05-23'),('upsc','Mains begin','2027-08-20'),
('nda','NDA I: last date to apply','2026-12-22'),('nda','NDA I: written exam','2027-04-11'),('nda','NDA II: notification','2027-05-12'),('nda','NDA II: last date to apply','2027-06-01'),('nda','NDA II: written exam','2027-09-19'),
('cds','CDS I: last date to apply','2026-12-22'),('cds','CDS I: written exam','2027-04-11'),('cds','CDS II: notification','2027-05-12'),('cds','CDS II: last date to apply','2027-06-01'),('cds','CDS II: written exam','2027-09-19'),
('capf','Notification','2027-02-17'),('capf','Last date to apply','2027-03-09'),('capf','Written exam','2027-07-04');
