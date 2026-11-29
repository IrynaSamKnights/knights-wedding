Supabase project `knights-wedding` (wshveaqgwswfyhgejssj, eu-west-2).

- Tables: `invites`, `rsvps` (RLS on, no direct access)
- Guests use only the `get_invite` and `submit_rsvp` functions (migration `invites_and_rsvps`)
- Guest names and codes live in Supabase only. Never commit them.
