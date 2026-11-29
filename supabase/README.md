Supabase project `knights-wedding` (wshveaqgwswfyhgejssj, eu-west-2).

- Tables: `invites`, `rsvps` (RLS on, no direct access)
- Guests use only the `get_invite` and `submit_rsvp` functions (migration `invites_and_rsvps`)
- Guest names and codes live in Supabase only. Never commit them.
- RSVP emails: trigger `rsvp_email` (migration `rsvp_email_notification`) sends via Resend to the wedding inbox. The API key is the Vault secret `resend_api_key`. Never commit it.
- `/admin` signs in with Supabase Auth; `admin_invites()` only returns data to the confirmed wedding email
- `/admin` "Add invite" calls `admin_add_invite` (owner only, migration `admin_add_invite`); blank code = random 8 characters
