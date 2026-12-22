-- CYBER friend-only online presence
-- Run this once in the Supabase SQL Editor for the CYBER project.
-- Requires social-setup.sql to have been run first.
-- Each player publishes only to their own private presence topic.
-- A signed-in player can read presence only for themselves or accepted friends.

alter table realtime.messages enable row level security;

drop policy if exists "CYBER friends can read online presence" on realtime.messages;
create policy "CYBER friends can read online presence"
on realtime.messages
for select
to authenticated
using (
  extension = 'presence'
  and realtime.topic() like 'cyber-presence:%'
  and (
    realtime.topic() = 'cyber-presence:' || auth.uid()::text
    or exists (
      select 1
      from public.cyber_friend_requests f
      where f.status = 'accepted'
        and (
          (f.sender_id = auth.uid()
            and f.receiver_id::text = split_part(realtime.topic(), ':', 2))
          or
          (f.receiver_id = auth.uid()
            and f.sender_id::text = split_part(realtime.topic(), ':', 2))
        )
    )
  )
);

drop policy if exists "CYBER players publish their own online presence" on realtime.messages;
create policy "CYBER players publish their own online presence"
on realtime.messages
for insert
to authenticated
with check (
  extension = 'presence'
  and realtime.topic() = 'cyber-presence:' || auth.uid()::text
);

grant select, insert on table realtime.messages to authenticated;
