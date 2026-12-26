Supabase project `knights-wedding` (wshveaqgwswfyhgejssj, eu-west-2).

- Tables: `invites`, `rsvps` (RLS on, no direct access)
- Guests use only the `get_invite` and `submit_rsvp` functions (migration `invites_and_rsvps`)
- Guest names and codes live in Supabase only. Never commit them.
- RSVP emails: trigger `rsvp_email` (migration `rsvp_email_notification`) sends via Resend to the wedding inbox. The API key is the Vault secret `resend_api_key`. Never commit it.
- `/admin` signs in with Supabase Auth; `admin_invites()` only returns data to the confirmed wedding email
- `/admin` "Add invite" calls `admin_add_invite` (owner only, migration `admin_add_invite`); blank code = random 8 digits; codes are numbers only (migration `numeric_invite_codes`)
- `/admin` language switch on each invite calls `admin_set_invite_lang` (owner only, migration `admin_set_invite_lang`)
- Game leaderboard: table `scores`, functions `get_leaderboard` / `submit_score` (migration `game_leaderboard`); one best score per player name, max 12 names per invite, no upper limit on scores (client-reported; migration `uncap_scores`)
- Intro film follows the invite's language: `uk` plays the Ukrainian-card version, everything else the English one (see `films` in invite/index.html)
- Invite music: admin 'Invitation music' section uploads an MP3 to the public `music` bucket; `get_music()` / `admin_set_music()` (migration `invite_music`, supabase/migrations/invite_music.sql). No music set = silent.
