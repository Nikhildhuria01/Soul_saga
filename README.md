# SOUL SAGA — Table QR Ordering (React + Supabase)
## Setup (10 min)
1. supabase.com → new project → SQL Editor → run `supabase/schema.sql` (tables, security, realtime, Soul Saga menu).
2. Authentication → Users → Add user: admin@soulsaga.com and kitchen@soulsaga.com (your own emails/passwords; tick auto-confirm). Then in SQL Editor run the two `insert into staff ...` lines at the bottom of schema.sql.
3. `cp .env.example .env`, fill Supabase URL + anon key (Project Settings → API) and your Google review link.
4. `npm install && npm run dev`
## Test with Table 1 in real time
- On your laptop open `http://<laptop-IP>:5173/qr/1` (IP shown by Vite as "Network"). Scan that QR with your phone (same Wi-Fi) → customer menu for Table 1.
- Laptop tab 2: `/admin` (admin login). Tab 3: `/kitchen` (kitchen login). Place an order on the phone: it appears in both instantly.
- Admin → "Menu On/Off": switch an item off → phone shows "Unavailable" immediately and it cannot be ordered (also blocked in the database).
## Pages
`/t/:n` customer (no login) · `/admin` biller + bills + menu toggles + QRs · `/kitchen` · `/qr/1` or `/qr/1?n=12` printable QRs
## Deploy
Vercel: import repo, add the 3 env vars (vercel.json included). Then open `https://your-site/qr/1?n=12` and print the table QRs.
