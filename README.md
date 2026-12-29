# Save365

A modern and flexible 365-day savings challenge. Choose one unused amount from ₹1 to ₹365 for each day of 2027, in any order. The complete challenge totals **₹66,795**.

Save365 is a personal tracking tool. It never handles, transfers or holds users' money.

## Stack

- React + Vite
- Tailwind CSS utilities and a custom responsive dashboard
- GSAP animated counters, ring, tile check-ins, entrance transitions and confetti (reduced-motion aware)
- Supabase Auth + PostgreSQL with row-level security
- CSV / JSON backup and conflict-safe import
- Responsive home-screen web app manifest

## Getting started

Requires Node.js 22.12+ (Node 24 also works).

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Set these two environment variables in `.env.local` before starting:

```dotenv
VITE_SUPABASE_URL=https://xnlufyxxpyhyqdryrsfj.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-project-publishable-key
```

Get the publishable key from the project's **Connect** dialog or API Keys page. Never put a secret/service-role key in any client-side environment variable. The deployable bundle contains the public client key by design; database access is enforced by RLS.

## Database

The schema in `supabase/schema.sql` was applied to the Save365 Supabase project. Apply this file once only when setting up a different blank project.

- One savings date and one unique amount per user.
- Integer rupee amounts from 1 to 365.
- Dates limited to 1 January–31 December 2027 (a non-leap year).
- Authenticated users may select, insert, or delete their own records only.
- Signed-out users cannot read the savings table.
- Undo is a delete; no unrestricted update permission.
- Records refresh on returning to the app and every 30 seconds while visible.

## Deploy on GitHub Pages

1. Make the repository public (GitHub Free), or use an eligible plan that supports Pages from private repositories.
2. Go to **Settings → Pages → Build and deployment** and select **GitHub Actions** as the source.
3. Run the **Deploy Save365 to GitHub Pages** workflow from Actions. Future pushes to main will build and publish automatically.
4. Your project URL is expected to be `https://sanket-darunkar.github.io/save365/`.
5. In Supabase Authentication → URL Configuration, set the site URL to this exact URL and add it as an allowed redirect URL. For local testing, add only the specific development URL you use.
6. Configure custom SMTP with a verified sender before opening public signup, then test the full two-account authentication and savings flows. Default Supabase SMTP is intended for testing and is restricted to project-team addresses.

The Pages workflow supplies only the browser-safe Supabase publishable key and project URL. Do not commit service-role keys, SMTP credentials, database passwords, or authenticated user data.

## Deploy on Vercel

1. Import this GitHub repository into Vercel.
2. Use Vite as the project framework, `npm run build` for the build, and `dist` as the output folder.
3. Add both VITE_SUPABASE environment variables in the Vercel project settings.
4. Deploy.
5. In Supabase Authentication > URL Configuration, set the Site URL to the production Vercel URL and allow the exact production URL and necessary local-development redirect URL.
6. Before opening public signup, configure custom SMTP (e.g. a verified Brevo sender) for email confirmation and password resets. The default Supabase email service is restricted to project-team addresses and is unsuitable for public signups. Keep email confirmation enabled. See [Custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp).
7. Test signup, confirmation, login, reset, saving, undo, backup and cross-device refresh with two accounts. Confirm one account cannot see the other's records.

The app does not contain any live server secret, database password or service-role key.

## Testing and build

```bash
npm test
npm run build
npm run preview
```

The model tests cover the annual sum, flexible saving order, monthly totals, duplicate dates/amounts, invalid values and completion.

## Privacy

No bank accounts or payments are linked. Only account authentication and the user's logged savings amount/date are stored. Users can export CSV/JSON records or merge a valid Save365 backup into their account; conflicting dates or amounts are rejected. Protect access to backups because they contain personal savings records.

Made by Sanket Darunkar.

### Email confirmation troubleshooting

If confirmation opens `localhost:3000`, update the project's [Authentication URL configuration](https://supabase.com/dashboard/project/xnlufyxxpyhyqdryrsfj/auth/url-configuration) to set the Site URL and an exact allowed Redirect URL to `https://sanket-darunkar.github.io/save365/`. Old confirmation links may be consumed or expired; an already-confirmed account can sign in directly, otherwise use **Resend confirmation** on the sign-in page.

Optional branded confirmation/reset email HTML is in `supabase/email-templates/`. Copy each corresponding template into the Supabase Authentication Email Templates page; they use the official confirmation URL variable. Keep the confirmation and reset messages transactional. Configure verified custom SMTP for public registration; default SMTP only delivers to authorized team addresses.

The app includes a creator portfolio link on the sign-in screen and dashboard without embedding marketing content in verification emails, or processing commercial transactions.


## Smart daily suggestions

The smart pick prioritizes an unused whole-rupee amount based on the user's remaining challenge entries, average remaining amount, and calendar timing. An optional payday preference (day of month, clamped to shorter months) makes the picker prefer higher amounts shortly after payday and lighter amounts shortly before it. Payday preferences are stored in the user's own Supabase Auth profile metadata, not used for authorization. The current day's optional comfortable saving limit is a strict ceiling maintained in the UI session; no salary amount is requested. If no unused amount fits, the app shows no recommendation rather than exceeding the limit. Users can choose any available amount independently, or skip a day. Missed dates are informational and should only be filled with actual prior savings.
