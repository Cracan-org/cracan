# CRACAN

## Website: cracan.org

An Oakland pilot taking shape to connect civil rights awareness with meaningful civic action.

React + Vite single-page site on classic Firebase Hosting (project `cracan-web-2026`), with Google sign-in, a private `/dashboard`, and Firestore profiles. Admins (custom claim `admin: true`) get an "Admin: member profiles" panel on the dashboard.

```bash
npm install
npm run dev          # local preview
npm run build        # builds dist/ and writes firebase.json
npm run test:rules   # Firestore rules tests (run inside the emulator, see below)
firebase emulators:exec --only firestore "npm run test:rules"
firebase deploy --only hosting,firestore:rules
```

DNS is on Cloudflare; mail is Zoho. `scripts/connect-domains.mjs` only adds the Firebase records and refuses to run if mail records would change.

Split out of the shared `communitySites` project on November 7, 2026.

## Public Hosting checks

Run `npm ci` and `npm run test:hosting` using Node.js 24 and Firebase CLI 15.34.2. The pull request workflow builds the site and verifies public routes, content types, crawler files and supported deep links using the local Hosting emulator and a demo project. Update the build's explicit Hosting routes when adding a client-side route. The Markdown alternate lives at `/home.md` and is advertised by the homepage; the static origin serves HTML at `/`.

After deploying Hosting from a clean main checkout, run `PRODUCTION_CHECK=1 node --test tests/hosting.test.mjs` from that build. It verifies the public URL contracts and compares /version.txt with the checked-out commit. Then ask a maintainer to dispatch the one-domain Cloudflare Agent Readiness preview and record the sanitized result in the tracking issue. Keep raw scan reports and IDs private.

The site maintainer renews `public/.well-known/security.txt` before its expiry and confirms the W3Develops disclosure contacts still accept reports for this site. Keep the public robots exclusions and the approved Content Signals for search, AI input, and training.

GitHub Actions deploys Hosting from main through Workload Identity Federation,
then runs the production checks. Deploy Firestore rules separately when they
change. App Check runs in monitor mode on the production web origins. The client limits
its wait for a reCAPTCHA Enterprise token to five seconds. Review request metrics
before enabling enforcement.
