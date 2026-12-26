-- Remove the 300 cap on game scores. Apply before deploying the page change.
alter table public.scores drop constraint scores_score_check;
alter table public.scores add constraint scores_score_check check (score >= 1);

create or replace function public.submit_score(p_code text, p_player text, p_score integer)
 returns json
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare c text := upper(trim(p_code)); n text := left(trim(regexp_replace(coalesce(p_player,''), '\s+', ' ', 'g')), 40);
begin
  perform 1 from public.invites i where i.code = c for update;
  if not found then raise exception 'invalid code'; end if;
  if length(n) < 1 then raise exception 'invalid name'; end if;
  if p_score is null or p_score < 1 then raise exception 'invalid score'; end if;
  if not exists (select 1 from public.scores s where s.code = c and lower(s.player) = lower(n))
     and (select count(*) from public.scores s where s.code = c) >= 12 then
    raise exception 'too many players';
  end if;
  insert into public.scores as s (code, player, score) values (c, n, p_score)
  on conflict (code, lower(player)) do update set score = excluded.score, player = excluded.player, achieved_at = now()
    where excluded.score > s.score;
  return public.get_leaderboard(c);
end $function$;
