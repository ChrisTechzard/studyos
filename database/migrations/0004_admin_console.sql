-- StudyOS admin console: group moderation, managed content, and an audit trail.
-- Additive only: existing groups, tasks, sessions, profiles, and memberships are untouched.

alter table public.groups add column if not exists archived_at timestamptz;

create index if not exists groups_archived_at_idx on public.groups (archived_at);

create table if not exists public.motivation_messages (
  id uuid primary key default gen_random_uuid(),
  message text not null,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint motivation_messages_length check (char_length(message) between 3 and 160)
);

create index if not exists motivation_messages_active_order_idx
  on public.motivation_messages (active, sort_order, created_at);

create table if not exists public.music_tracks (
  id text primary key,
  title text not null,
  artist text not null,
  src text not null,
  mood text not null,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint music_tracks_id_format check (
    char_length(id) between 1 and 64
    and id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
  ),
  constraint music_tracks_title_length check (char_length(title) between 1 and 120),
  constraint music_tracks_artist_length check (char_length(artist) between 1 and 80),
  constraint music_tracks_src_length check (char_length(src) between 1 and 500),
  constraint music_tracks_mood_length check (char_length(mood) between 1 and 40)
);

create index if not exists music_tracks_active_order_idx
  on public.music_tracks (active, sort_order, created_at);

create table if not exists public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references auth.users(id) on delete cascade,
  action text not null,
  target_type text not null,
  target_id text not null,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint admin_audit_log_action_length check (char_length(action) between 1 and 80),
  constraint admin_audit_log_target_type_length check (char_length(target_type) between 1 and 40),
  constraint admin_audit_log_target_id_length check (char_length(target_id) between 1 and 120)
);

create index if not exists admin_audit_log_created_at_idx
  on public.admin_audit_log (created_at desc);

-- Seed the current product content only when the table is still empty.
insert into public.motivation_messages (message, sort_order)
select seed.message, seed.sort_order
from (values
  ('Small steps every day lead to big results', 0),
  ('Your future self will thank you for studying today', 10),
  ('Focus. Learn. Grow. Repeat.', 20),
  ('Consistency beats intensity', 30),
  ('Every expert was once a beginner', 40),
  ('Study smart, not just hard', 50)
) as seed(message, sort_order)
where not exists (select 1 from public.motivation_messages);

insert into public.music_tracks (id, title, artist, src, mood, sort_order)
select seed.id, seed.title, seed.artist, seed.src, seed.mood, seed.sort_order
from (values
  ('calm-horizon', 'Calm Horizon', 'Pixabay Audio', 'https://cdn.pixabay.com/audio/2022/08/02/audio_884fe92c21.mp3', 'Warm & steady', 0),
  ('touching-story', 'Touching Story', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Touching%20Story.mp3', 'Very slow piano', 10),
  ('fresh-air', 'Fresh Air', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Fresh%20Air.mp3', 'Soft piano', 20),
  ('silver-blue-light', 'Silver Blue Light', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Silver%20Blue%20Light.mp3', 'Quiet & airy', 30),
  ('senbazuru', 'Senbazuru', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Senbazuru.mp3', 'Warm & gentle', 40),
  ('prelude-in-c', 'Prelude in C (BWV 846)', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Prelude%20in%20C%20-%20BWV%20846.mp3', 'Calm piano', 50),
  ('eastminster', 'Eastminster', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Eastminster.mp3', 'Rainy calm', 60),
  ('reminiscing', 'Reminiscing', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Reminiscing.mp3', 'Simple piano', 70),
  ('reawakening', 'Reawakening', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Reawakening.mp3', 'Tender theme', 80),
  ('swimmey-texture', 'Swimmey Texture', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Swimmey%20Texture.mp3', 'Deep calm', 90),
  ('aretes', 'Aretes', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Aretes.mp3', 'Rich soft piano', 100),
  ('simple-duet', 'Simple Duet', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Simple%20Duet.mp3', 'Piano & violin', 110),
  ('facile', 'Facile', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Facile.mp3', 'Slow piano', 120),
  ('morning', 'Morning', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Morning.mp3', 'Harp & flute', 130),
  ('water-lily', 'Water Lily', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Water%20Lily.mp3', 'Simple & elegant', 140),
  ('avec-soin', 'Avec Soin', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Avec%20Soin.mp3', 'Easy-going', 150),
  ('clear-air', 'Clear Air', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Clear%20Air.mp3', 'Soft guitar', 160),
  ('numinous-shine', 'Numinous Shine', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Numinous%20Shine.mp3', 'Light synths', 170),
  ('deliberate-thought', 'Deliberate Thought', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Deliberate%20Thought.mp3', 'Calm electronic', 180),
  ('dream-culture', 'Dream Culture', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Dream%20Culture.mp3', 'Dreamy piano', 190),
  ('late-night-radio', 'Late Night Radio', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Late%20Night%20Radio.mp3', 'Mellow keys', 200),
  ('thinking-of-you', 'Thinking of You', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Thinking%20of%20You.mp3', 'Soft keys', 210),
  ('resignation', 'Resignation', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Resignation.mp3', 'Quiet piano', 220),
  ('airship-serenity', 'Airship Serenity', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Airship%20Serenity.mp3', 'Slow & gentle', 230),
  ('gymnopedie-1', 'Gymnopédie No. 1', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Gymnopedie%20No%201.mp3', 'Soft piano', 240),
  ('two-together', 'Two Together', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Two%20Together.mp3', 'Soft piano', 250),
  ('windswept', 'Windswept', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Windswept.mp3', 'Relaxed guitar', 260),
  ('heartwarming', 'Heartwarming', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Heartwarming.mp3', 'Warm piano', 270),
  ('winter-chimes', 'Winter Chimes', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Winter%20Chimes.mp3', 'Gentle piano', 280),
  ('there-is-romance', 'There Is Romance', 'Kevin MacLeod', 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/There%20is%20Romance.mp3', 'Slow & tender', 290)
) as seed(id, title, artist, src, mood, sort_order)
where not exists (select 1 from public.music_tracks);

-- Operator content is server-side only. No browser role needs direct table access.
revoke all on public.motivation_messages, public.music_tracks, public.admin_audit_log
  from public, anon, authenticated;
