# R.A.G.E. — Launch Site

> **Rarely Appreciated Genius Entity** — The autonomous Windows desktop agent.

Live waitlist + teaser site for R.A.G.E. Built with React 19, TypeScript, Tailwind CSS v4, and Three.js.

🌐 **Live**: [rage-agent.vercel.app](https://rage-agent.vercel.app)

---

## Stack

| Layer | Tech |
|---|---|
| Framework | React 19 + Vite 8 |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| 3D Globe | Three.js |
| Fonts | Bebas Neue, JetBrains Mono |
| Waitlist | Supabase (Postgres) |
| Deploy | Vercel |

---

## Local Development

```bash
cd launch-site
npm install
npm run dev
# → http://localhost:5173
```

### Environment Variables

Copy `.env.example` to `.env` and fill in your Supabase credentials:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `VITE_WAITLIST_PROVIDER` | Set to `supabase` |
| `VITE_WAITLIST_API_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon/public key |

---

## Supabase Setup

Run this in the Supabase SQL editor to create the waitlist table and counter function:

```sql
-- Waitlist table
create table if not exists waitlist (
  id uuid default gen_random_uuid() primary key,
  email text not null unique,
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table waitlist enable row level security;

-- Allow public inserts
create policy "allow_insert" on waitlist
  for insert with check (true);

-- Count function (security definer bypasses RLS for reads)
create or replace function get_waitlist_count()
  returns integer
  security definer
  language sql
as $$
  select count(*)::integer from waitlist;
$$;
```

---

## Deploy to Vercel

### One-click (recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-repo/rage_launch/launch-site)

### Manual

1. Push this folder to GitHub
2. Import project in [vercel.com/new](https://vercel.com/new)
3. Set **Root Directory** → `launch-site`
4. Add environment variables from `.env`
5. Deploy

Vercel config is already set in `vercel.json` — no extra config needed.

---

## Project Structure

```
launch-site/
├── src/
│   ├── components/
│   │   ├── MockDashboard.tsx   # Teaser animation (RAGE UI sim)
│   │   ├── LaunchSite.tsx      # Landing page + waitlist form
│   │   └── GlobeCanvas.tsx     # Interactive Three.js globe
│   ├── App.tsx                 # Stage controller (teaser → glitch → reveal)
│   ├── index.css               # Tailwind + custom animations
│   └── main.tsx
├── vercel.json                 # Vercel deploy config
├── vite.config.ts
└── .env.example
```

---

## Animation Flow

```
Page load
  → MockDashboard (teaser: RAGE UI simulation, zoom, cursor, typing)
  → Glitch transition (CRT shutdown effect)
  → LaunchSite (waitlist, countdown, features)
```

Press **Ctrl+K** or click **INITIATE_OVERRIDE** to skip the teaser animation.

---

## License

MIT
