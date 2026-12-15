# Research Lab verification

A production Next.js build, TypeScript check and all 21 Node tests passed locally. Prisma migrations and the original seed ran on a fresh disposable PostgreSQL instance. No live site was changed.

## Browser workflow

A Chromium run against the production server with Better Auth and three local accounts passed the following checks.

- Anonymous workspace requests returned 401. A student without access could not open a paid project.
- A reviewer published a quiz visible to students. Student publishing and a stale instructor revision were rejected.
- Two students opened the same demonstration. Supplying another owner ID did not reveal their notebook or text.
- A student wrote a draft, checked progress, copied the notebook, viewed computed output and inserted it into a section. The threshold exercise displayed the expected 37 false negatives at 50 percent.
- Importing the saved IPYNB persisted its contents. A malformed notebook was rejected. A stale workspace revision returned 409.
- A student submitted a snapshot. Another student could not review it. The assigned reviewer left feedback. After sign-out the session lost access. Signing in again restored progress, notebook and feedback.
- The downloaded ZIP opened successfully and included the student's draft text and notebook.

To repeat the browser workflow use a disposable, freshly migrated and seeded local database with no users. Set APP_URL and BETTER_AUTH_URL to http://localhost:3021 and LAB_REVIEWERS to churn-lab:instructor_test. Start the production build on port 3021. In another terminal in the app root, with DATABASE_URL exported, run the following. The local test creates accounts. Use a fresh database each time.

```bash
npm install --no-save --package-lock=false playwright
npx playwright install chromium
LAB_TEST_DB=disposable node scripts/lab-browser-test.cjs
```

The verification environment used an explicit Chromium executable and isolated local PostgreSQL. The included script uses Playwright's default installed Chromium and adds a disposable database guard.

## Computed reference results

| Model | Accuracy | Churn precision | Churn recall | Macro F1 | ROC AUC |
| --- | ---: | ---: | ---: | ---: | ---: |
| Majority | .748 | .000 | .000 | .428 | .500 |
| Logistic | .784 | .605 | .413 | .677 | .779 |
| Tree | .784 | .605 | .413 | .677 | .739 |
| Forest | .752 | .509 | .460 | .660 | .735 |
| SVM | .800 | .686 | .381 | .683 | .734 |

The majority model never predicts churn, so its precision uses a zero convention. These are local Python results from a single synthetic split with 63 positive and 187 negative observations. Small score differences do not establish superiority.

## External checks still required

No Gemini or Google OAuth credentials were supplied. The mentor prompt and preference validation were tested locally. Live model responses, source accuracy, Drive authorization, Colab cloud saves and Drive synchronization were not verified. Manual notebook import was tested with the locally executed reference file. Validate third-party services, Word and LaTeX formatting, institution-specific permissions and deployment limits in staging.

## Google connection upgrade

The updated production build and 21 tests passed. The browser and PostgreSQL workflow passed with a local Google provider fixture. Checks covered OAuth redirect URI, PKCE, offline Drive scope, explicit linking, encrypted grant isolation, reconnection after a password login and detection of an expired access token without a refresh grant. The test also confirmed the public token endpoint was unavailable. To include those checks set LAB_TEST_GOOGLE=1 for the test script, set a dummy GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET on the local test server and use the same BETTER_AUTH_SECRET in both processes. No actual Google account or token is used by this fixture. Live Google consent, refresh, file transfers and the external Colab browser session still require staging verification.
