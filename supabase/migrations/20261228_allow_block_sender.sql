alter table public.messages
  drop constraint if exists messages_sender_check;

alter table public.messages
  add constraint messages_sender_check
  check (sender in ('customer', 'owner', 'block'));
