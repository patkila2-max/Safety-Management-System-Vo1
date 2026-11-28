# Project memory

## Product intent & audience

- Safety-focused web application with user authentication
- Includes a login screen with demo credential auto-fill for quick testing

## Brand personality & voice

- Production-quality, polished presentation
- Supportive and practical tone for safety context

## Visual design & UX direction

- Built with Vite + React, Tailwind CSS, Lucide React icons
- Login screen includes an "Auto-fill demo credentials" affordance for developer/QA convenience
- Auth card has a toggle/link to switch between Sign in and Sign up modes
- Sign up form collects: Full Name, Email, Password
- Aesthetic goal: beautiful, non-cookie-cutter, production-worthy UI

## Decisions, constraints & rationale

- Auth provider: Supabase Auth (GoTrue)
- Demo credentials seeded in UI: email `demo@safety.local`, password `demo123456`, name "Demo Safety Manager"
- Direct inserts into `auth.users` table do NOT work — GoTrue's running auth service doesn't recognize rows that bypass its internal provisioning, resulting in "Invalid login credentials" even when the row looks correct (password hash valid, email confirmed, identity present, not banned)
- Reliable provisioning path: use Supabase's actual signup flow so GoTrue fully registers the account
- Manually-inserted demo user was removed to allow proper signup to recreate it
- No additional UI/icon/theme packages beyond Tailwind and lucide-react unless explicitly requested

## Open questions & assumptions

- Assumption: once demo user is created via real signup flow, auto-fill + login will work; pending user confirmation
- Question: Should demo user provisioning be automated via a seed script that calls Supabase signup API rather than direct DB inserts?
- Question: Is there an admin or role system beyond basic auth, relevant to safety workflows?