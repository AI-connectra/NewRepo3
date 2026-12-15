**Google login upgrade** · [Configure Google sign-in, Drive and Colab](docs/GOOGLE-SIGN-IN.md).

**Research Lab upgrade** · Read [setup, workflows and limitations](docs/RESEARCH-LAB.md) and [verification](docs/LAB-VERIFICATION.md) before deploying.

# AI Connectra 4.0 — NewRepo3 Premium Learning & Research Upgrade

This is an upgrade of **NewRepo3-master / ai-connectra-next**, not the separate ASP.NET V12 research platform. The existing Next.js App Router, TypeScript, Prisma 6, Neon PostgreSQL and Better Auth, Stripe endpoints, admin allowlist and all original 260 project IDs are retained. The public legacy HTML/DOM renderer is replaced with typed React pages and a responsive navy/blue/teal design system.

## 1. Local visual preview (no database needed)

Requires Node.js 22+, npm registry access, and a terminal inside `ai-connectra-next`.

```bash
npm ci
CATALOG_PREVIEW=1 npm run dev
```

On Windows PowerShell:

```powershell
npm ci
$env:CATALOG_PREVIEW="1"
npm run dev
```

Open `http://localhost:3000`. The preview uses the bundled seed catalog and clearly labels it as local preview data. Academy, research guides and practice notebooks work without account credentials. Student login, live courses, recommendations, administration and billing require real configuration. The preview flag is deliberately ignored in production. Database outages in production never fall back to seed records.

## 2. Production setup / existing NewRepo3 deployment

1. Back up the existing PostgreSQL database and keep a copy of the existing Git branch. Create a separate review branch.
2. Copy `.env.example` to `.env` locally and configure Neon pooled/direct connection strings, `BETTER_AUTH_SECRET` (random, at least 32 characters), `BETTER_AUTH_URL`, and `APP_URL`. Use `http://localhost:3000` for both URLs locally; use the canonical HTTPS origin in production. Keep local overrides in `.env.local`. Keep secrets out of Git. Do not commit `.env`.
3. Run:

```bash
npm ci
npm run db:deploy
npm run db:upgrade-catalog
```

The catalog upgrade command is a **dry run** by default. Inspect `catalog-upgrade-report.json`: it identifies original, already upgraded, missing and customized project records. Only records whose data hash matches the original NewRepo3 seed or its released V3 data are eligible; publication state and position are not overwritten. Customized records are skipped for manual merging. Back up before applying:

```bash
npm run db:upgrade-catalog -- --apply
npm run db:seed
npm test
npm run typecheck
npm run build
```

`db:seed` is insert-only. Run it only if you want missing original records restored as new published seed records. If previously deleted projects were deliberately removed, do not seed missing records without review. For a new database use `npm run db:deploy` then `npm run db:seed`.

4. Authentication uses Better Auth with the Prisma tables in Neon, served at `/api/auth/[...all]`. Register at `/student`, then sign in at `/student` or `/admin`. The first registered user does not become an admin. Copy the intended account's `user.id` from the Neon SQL table `public."user"` into the server-only `ADMIN_USER_IDS` allowlist (comma-separated) and restart the app. Existing Supabase IDs and passwords do not automatically migrate. No Supabase public URL or anon key is needed. Hosted Neon Auth is a separate optional service; this app uses its existing self-hosted Better Auth integration against Neon PostgreSQL.

Password reset uses Resend: set `RESEND_API_KEY` and `EMAIL_FROM` with a verified sending domain. The reset link returns to `/reset-password`; passwords cannot be changed without a valid reset token. Keep these values server-only. Project image uploads use Neon Object Storage's S3-compatible API: create a `public_read` bucket named `project-media`, then set `NEON_STORAGE_ENDPOINT`, `NEON_STORAGE_REGION`, `NEON_STORAGE_ACCESS_KEY_ID`, `NEON_STORAGE_SECRET_ACCESS_KEY`, `NEON_STORAGE_BUCKET`, and `NEON_STORAGE_PUBLIC_URL` in Vercel. Never expose the access key or secret to the browser.

5. Deploy on Vercel using the `ai-connectra-next` root, Node 22, `npm run build`. Configure all relevant environment variables and canonical `APP_URL`. Never set `CATALOG_PREVIEW` in production. Apply database migrations and catalog upgrades from an authorized environment. Test all routes and permissions in staging before switching live traffic.

## 3. Application routes

| Route | Purpose |
|---|---|
| `/` | Premium responsive homepage, computed catalog totals and featured projects |
| `/projects` | Global catalog with search, six filters, pagination and discipline, difficulty and research-focus URL presets |
| `/projects/[id]` | Structured capstone guide, workflow, metrics, deliverables and assessment rubric |
| `/projects/[id]/notebook` | Project-specific downloadable exercise, checked against published catalog |
| `/academy` | Six open stages, 18 modules, lessons, exercises, quizzes and browser-local completion |
| `/resources` | Candidate datasets, method notebooks, research guides and CSV/Markdown templates |
| `/courses` | Actual published free/premium courses, with no fictional price or enrollment |
| `/student` | Authenticated workspace, saved projects, ordered milestones, lessons, profile, recommendations and account billing |
| `/admin` | Allowlisted administration, structured core project fields, full JSON guide editor, course CMS and reports |
| `/contact`, `/policies` | Operator support channel and approved policy links |
| `/about` | Mission, editorial status, access and privacy overview |

## 4. Capstones and Academy

Each of the 260 project pages includes a data card, a research source or method reference, an assessment rubric and a downloadable notebook. Every notebook runs offline and accepts a local CSV using its documented schema. The research scope and starter task are identified separately. Forty projects have a research-focus tag.

Nine starters use published observations from five data releases. Concrete strength uses 1,030 laboratory observations, solar forecasting uses 269 contiguous hours of PVDAQ measurements, appliance-energy forecasting uses 336 hours, rice classification uses 3,810 grains, and product sentiment uses 1,000 labelled sentences. Data creators, source URLs, transformations, limitations and licenses are recorded in `public/datasets/credits.json` and in the notebooks. The other 251 starters use explicitly labelled original synthetic examples. A linked source can provide context, a simulator, or one component of the full study. Each source note explains its applicability. Confirm the exact release and rights for the proposed study.

The Academy includes 18 dedicated notebooks and attributed videos in six stages. Module completion combines a practical exercise and a correct self-check. The resource library also has 13 method demonstrations.

To replay the notebooks:

```bash
python -m pip install -r public/notebooks/requirements.txt
python scripts/curriculum/verify.py
```

The verifier executes each distributed notebook. It exports every project input table and reruns its notebook through the CSV import path. Update project specifications in `content/practice-designs.tsv`, research links in `content/domain-sources.tsv`, and run `python scripts/curriculum/build.py` after editing them. Run `python scripts/curriculum/modules.py` to regenerate module labs. Changing project content creates a new review revision. An authorized reviewer can record a technical or academic sign-off with evidence in the project editor. Drafts remain visible when the publication switch is enabled.

## 5. Enrollment and public policies

Set `SUPPORT_EMAIL`, `PRIVACY_POLICY_URL`, `ENROLLMENT_TERMS_URL` and `REFUND_POLICY_URL` to the operator’s approved public details. Project checkout requires them, a recurring Stripe price (`STRIPE_PRICE_ID`), Stripe secret and webhook configuration, and `BILLING_ENABLED=1`. Each new subscription carries one selected project ID in Stripe metadata; the webhook records that project ID in Neon, and only that project is unlocked while its subscription is active. The pricing page reads the actual amount, currency and renewal interval from Stripe before checkout. Existing subscriptions without a project ID do not unlock projects; assign any historical entitlement explicitly before enabling this migration if there are existing subscribers. Premium courses require separate course access and are not included with a project subscription.

## 6. Verification

See `docs/IMPLEMENTATION_CHECKLIST.md` and `verification-summary.txt`. The local integration checks use a disposable PostgreSQL instance and test identities. They do not exercise a hosted Supabase project, real subscriptions or live payments. Domain reviewers sign off individual project revisions after checking the scientific assumptions, data rights, bibliography and study design.
