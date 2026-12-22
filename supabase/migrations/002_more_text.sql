-- Extra detail taken from other publishers' reports of the same story: [{source, url, text}]
alter table public.articles add column more jsonb not null default '[]';

create or replace function public.get_deck(p_user uuid) returns json
language sql stable security definer set search_path='' as $$
  select coalesce(json_agg(t),'[]') from (
    select a.id,a.url,a.title,a.summary,a.more,a.image,a.source,a.topic,a.score,a.pinned,a.published_at
    from public.articles a
    where not a.hidden and (a.pinned or a.published_at > now()-interval '4 days')
      and not exists(select 1 from public.swipes s where s.user_id=p_user and s.article_id=a.id)
    order by a.pinned desc, a.published_at desc limit 150) t $$;

create or replace function public.get_saved(p_user uuid) returns json
language sql stable security definer set search_path='' as $$
  select coalesce(json_agg(t),'[]') from (
    select a.id,a.url,a.title,a.summary,a.more,a.image,a.source,a.topic,a.score,a.published_at,s.created_at saved_at
    from public.swipes s join public.articles a on a.id=s.article_id
    where s.user_id=p_user and s.action='save' order by s.created_at desc limit 500) t $$;
