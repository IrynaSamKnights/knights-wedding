-- Additive only: public "music" bucket, owner-only upload/delete, site_settings table,
-- get_music() (public read) and admin_set_music() (owner only).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('music','music',true,15728640,array['audio/mpeg','audio/mp3'])
on conflict (id) do nothing;

create policy "owner uploads music" on storage.objects for insert to authenticated
with check (bucket_id='music' and exists (select 1 from auth.users u where u.id=auth.uid() and lower(u.email)='irynasamwedding@gmail.com' and u.email_confirmed_at is not null));
create policy "owner deletes music" on storage.objects for delete to authenticated
using (bucket_id='music' and exists (select 1 from auth.users u where u.id=auth.uid() and lower(u.email)='irynasamwedding@gmail.com' and u.email_confirmed_at is not null));

create table public.site_settings (key text primary key, value jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now());
alter table public.site_settings enable row level security;

create or replace function public.get_music() returns jsonb
language sql stable security definer set search_path to '' as $$
 select coalesce((select value from public.site_settings where key='music'), '{}'::jsonb) $$;
revoke all on function public.get_music() from public;
grant execute on function public.get_music() to anon, authenticated;

create or replace function public.admin_set_music(p_url text, p_volume numeric) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare v jsonb;
begin
  if not exists (select 1 from auth.users u where u.id = auth.uid()
      and lower(u.email) = 'irynasamwedding@gmail.com' and u.email_confirmed_at is not null) then
    raise exception 'not authorised' using errcode = '42501';
  end if;
  if p_url is not null and p_url !~ '^https://wshveaqgwswfyhgejssj\.supabase\.co/storage/v1/object/public/music/[A-Za-z0-9._-]+\.mp3(\?v=[0-9]+)?$' then raise exception 'invalid url'; end if;
  v := jsonb_build_object('url', p_url, 'volume', least(1, greatest(0.05, coalesce(p_volume, 0.6))));
  insert into public.site_settings(key,value,updated_at) values ('music', v, now())
   on conflict (key) do update set value=excluded.value, updated_at=now();
  return v;
end $$;
revoke all on function public.admin_set_music(text,numeric) from public;
grant execute on function public.admin_set_music(text,numeric) to authenticated;
