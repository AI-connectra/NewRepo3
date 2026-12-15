# AI Connectra Research Lab

## Start here

The original Next.js application uses PostgreSQL through Prisma, Better Auth sessions, project access checks and a server-side Gemini streaming endpoint. This release adds the lab alongside the existing catalog, student portal, admin and payment routes. No production data or credentials are included.

1. Enter the ai-connectra-next directory. Use Node.js 22 or later. Copy .env.example to .env for local use. Never commit .env.
2. Supply DATABASE_URL and DIRECT_URL for PostgreSQL. Set BETTER_AUTH_URL and APP_URL to the exact app origin, and BETTER_AUTH_SECRET to a securely generated random value of at least 32 characters.
3. Back up existing databases before deploying migrations. Use the table owner as the trusted server role, consistent with the app's row security model. Do not expose database credentials to the browser.
4. Run the commands below. Use db:seed to populate a fresh installation. Existing deployments with a curated catalog can skip seeding.

```bash
npm ci
npm run db:deploy
npm run db:seed
npm test
npm run build
npm start
```

Visit /research-lab, sign in and open the free churn demonstration. For local development use npm run dev. Database-free catalog preview does not provide private workspaces. On deployment, run migrations before starting the new build. Host as a Node server with the packaged notebook assets. Allow request bodies of at least 3.5 MB. Keep the old application available for rollback and retain the additive lab tables.

## Try a learning session

- Open a project to create or resume its workspace. Select a section, draft your own answer and mark the activity complete. Wait for Saved before leaving. Parallel edits are rejected when the revision has changed. Export a backup before refreshing a conflicting tab.
- Use Notebook to create a copy. Download it and upload to Colab. Review the code, run all cells and save the notebook with outputs. Import the saved IPYNB. Select a cell to insert its text output into the active section. PNG figures are viewable and can be referenced by cell. The full notebook is included in the project export. Imported data is student supplied and may be edited. Verify it before making claims.
- Try the churn threshold slider. At 50 percent the reference logistic model misses 37 departures. Lower the cutoff and explain the trade-off with false alarms. Avoid selecting a production cutoff from the test set.
- In Mentor choose a level and language. Review the material before including it. Only share non-sensitive data. Attached text is sent to Gemini with the question and can remain in provider conversation history. Start a new conversation to stop reusing that thread. The mentor is instructed to use supplied references, distinguish evidence and assumptions, and avoid performance promises. Verify citations and conclusions against primary sources.
- Use Review to send one section snapshot. Editing a section later leaves its prior submission intact. Reviewers see submissions only. Export a private project ZIP for an editable backup, or print the formatted preview for PDF. Review the contents before sharing.

## Configuration and access

Set GEMINI_API_KEY on the server and select GEMINI_MODEL supported by your account and the existing Interactions API integration. Without a key the mentor reports that it is unconfigured. All writing and manual notebook workflows remain available.

Use [Google sign-in setup](GOOGLE-SIGN-IN.md) to configure Google authentication and reusable Drive access. Students can also import notebooks manually. Resetting or replacing a workspace notebook leaves the previous file in the student's Google Drive.

Set LAB_REVIEWERS to comma-separated projectId:userId entries such as churn-lab:YOUR_USER_ID. Use actual Better Auth IDs. ADMIN_USER_IDS retains global access to submissions and lessons. Reviewers can publish ordered teaching blocks and comment on or approve other students' submitted snapshots at /research-lab/review. Use the existing admin panel for catalog management. Refresh the workspace to see published updates.

LabWorkspace uses an owner and project composite key, a revision counter and JSON state. LabSubmission stores review snapshots and feedback. LabLesson stores ordered content by project and section. The API derives identity from the session, checks project access, restricts teaching operations to assigned roles and ignores client-provided ownership. Account deletion cascades to private lab work and submissions. Configure retention and backups for student records before institutional use.

## Reproduce the demo

Run the included public/churn-lab.ipynb in order, or regenerate the saved outputs and browser score fixture with the commands below. The notebook uses 1,000 fictional rows, seed 42, a 75/25 stratified split and fixed settings. The outcome generator is documented in the notebook. Source data is released as CC0 for the exercise.

```bash
python -m pip install numpy==2.3.5 pandas==2.2.3 scikit-learn==1.8.0 matplotlib==3.10.8
MPLBACKEND=Agg python scripts/churn-demo.py
npm test
```

## Scope and remaining work

- The lab uses the six-chapter outline and 125 activities, including planning and defense. Many subsections share a chapter-level writing guide. Instructors can add examples, quizzes and guidance for individual sections. Only the churn project includes the extended 30-question defense set. Catalog entries remain teaching material requiring domain review.
- The editor supports Markdown, equations, text tables, numbered source entries, 20 manual snapshots, and PDF through print. DOCX and LaTeX retain literal draft text and markup. BibTeX contains generic note fields. Full rich-text round trips, automatic figure or table lists, university templates and embedded figure export are unfinished.
- Student notebooks are limited to 500 cells and approximately 2.7 MB including JSON escaping. The overall workspace limit is 3.5 MB. Only the current notebook and 30 import log entries persist. Raw notebook HTML and interactive JavaScript are excluded from the display. There is no hosted Python kernel, scheduled Drive sync or interactive Plotly renderer.
- The section editor is scoped to the predefined outline. Arbitrary nested curriculum authoring, advanced asset management, dedicated infrastructure analytics, automatic literature retrieval and automated grading remain outside this release.
- The free demo is an additional lab project. The existing 260 catalog IDs, pricing checks and starter files remain unchanged. The lab does not import old portal progress as thesis completion.
