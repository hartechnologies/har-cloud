# H.A.R. CLOUD

**Powering Your Digital World.**

Independent cloud-services platform foundation for domain registration, web hosting and VPS/cloud services. This project is separate from H.A.R. Technologies and uses its own Supabase project.

## Stack
- React + Vite
- Supabase Auth and PostgreSQL
- Supabase Row Level Security (RLS)
- Lucide icons

## Run locally
1. Install Node.js 20 or later.
2. Clone this repository.
3. Run `npm install`.
4. Copy `.env.example` to `.env.local`.
5. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
6. Run `npm run dev`.

## Production build
`npm run build` creates the static site in `dist/`.

## Supabase
Project ref: `jcdrkydmixkwqlrgudlr`  
Region: `ap-south-1` (Mumbai)

The database foundation includes customer profiles, hosting plans, orders, hosting services, domains, invoices, support tickets/messages, provisioning jobs, provider integration records and audit logs. RLS is enabled. Customer authentication, profile creation, account overview and ticket creation are implemented in the frontend.

## Important production requirements
- Add the Supabase URL and publishable key to the frontend hosting environment.
- Configure the production site URL and allowed redirect URLs in Supabase Auth.
- Keep service-role keys, payment secrets, registrar credentials and hosting-provider API keys in server-side secrets only. Never put them in a `VITE_*` variable or browser code.
- Provider integrations are not active yet. Domain availability, registrations, VPS provisioning, hosting activation, payments and invoices must not be represented as live until the relevant provider accounts, credentials, commercial terms and webhook flows are configured and tested.
- No card data is stored by this application.
- Staff access requires a trusted operator to assign `admin` or `support` role in the database; self-service role escalation is blocked.

## Current status
This is an application foundation, not yet a live hosting provider. Deploy it to a frontend host and connect verified registrar, hosting, VPS and payment providers before accepting customer orders or money.
