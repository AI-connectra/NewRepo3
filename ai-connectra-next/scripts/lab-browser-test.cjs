// Disposable local database only. This creates test accounts and updates the grader fixture ID.
if (
  process.env.LAB_TEST_DB !== 'disposable' ||
  !['localhost', '127.0.0.1'].includes(
    new URL(process.env.DATABASE_URL).hostname,
  )
)
  throw Error('Use a disposable local database.');
const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  fs = require('node:fs');
const db = new (require('@prisma/client').PrismaClient)();
const origin = 'http://localhost:3021';
async function main() {
  assert.equal(await db.user.count(), 0, 'Use an empty local test database');
  const browser = await chromium.launch();
  try {
    const make = async () => browser.newContext({ baseURL: origin });
    const a = await make(),
      b = await make(),
      t = await make();
    const post = async (c, path, data) => {
      const r = await c.request.post(path, {
        headers: { Origin: origin },
        data,
      });
      const raw = await r.text();
      if (r.status() >= 500) console.log(raw.slice(0, 150));
      return [r.status(), JSON.parse(raw)];
    };
    const google = async (c) =>
      await (await c.request.get('/api/lab/drive')).json();
    const lab = (c, action, data = {}) =>
      post(c, '/api/lab', { project: 'churn-lab', action, ...data });
    const auth = async (c, name, signup = true) => {
      const r = await post(
        c,
        '/api/auth/' + (signup ? 'sign-up' : 'sign-in') + '/email',
        { name, email: name + '@example.com', password: 'LocalOnly4581Test!' },
      );
      assert.equal(r[0], 200, JSON.stringify(r[1]).slice(0, 100));
      return r[1].user.id;
    };
    assert.equal((await lab(a, 'open'))[0], 401);
    if (process.env.LAB_TEST_GOOGLE === '1') {
      const scope = 'https://www.googleapis.com/auth/drive.file';

      const oauth = await post(a, '/api/auth/sign-in/social', {
        provider: 'google',
        callbackURL: '/student',
        disableRedirect: true,
      });
      assert.equal(oauth[0], 200);
      const url = new URL(oauth[1].url);
      assert.equal(url.hostname, 'accounts.google.com');
      assert.equal(
        url.searchParams.get('redirect_uri'),
        origin + '/api/auth/callback/google',
      );
      assert.equal(url.searchParams.get('access_type'), 'offline');
      assert.ok(url.searchParams.get('scope').split(' ').includes(scope));
      assert.ok(!url.searchParams.has('prompt'));
      assert.ok(url.searchParams.get('code_challenge'));
      assert.equal((await post(a, '/api/lab/drive', {}))[0], 401);
    }
    const aid = await auth(a, 'student1');
    await auth(b, 'student2');
    await auth(t, 'grader');
    if (process.env.LAB_TEST_GOOGLE === '1') {
      const scope = 'https://www.googleapis.com/auth/drive.file';
      assert.equal((await google(a)).connected, false);
      const link = await post(a, '/api/auth/link-social', {
        provider: 'google',
        callbackURL: '/student',
        additionalParams: { prompt: 'consent' },
        disableRedirect: true,
      });
      assert.equal(link[0], 200);
      assert.equal(new URL(link[1].url).searchParams.get('prompt'), 'consent');
      const { symmetricEncrypt } = await import(
        process.cwd() + '/node_modules/better-auth/dist/crypto/index.mjs'
      );
      const encrypted = await symmetricEncrypt({
        key: process.env.BETTER_AUTH_SECRET,
        data: 'simulated-drive-grant',
      });
      await db.account.create({
        data: {
          id: 'mockG',
          accountId: 'fixture',
          providerId: 'google',
          userId: aid,
          accessToken: encrypted,
          accessTokenExpiresAt: new Date(Date.now() + 3600000),
          scope: 'openid,email,' + scope,
        },
      });
      assert.deepEqual(await google(a), { enabled: true, connected: true });
      assert.equal((await google(b)).connected, false);
      assert.equal(
        (
          await a.request.post('/api/auth/get-access-token', {
            data: { accountId: 'mockG' },
          })
        ).status(),
        404,
      );
      console.log(
        'PASS Google redirect, PKCE, offline access, linking, grant isolation',
      );
    }
    await db.user.update({
      where: { email: 'grader@example.com' },
      data: { id: 'instructor_test' },
    });
    await db.account.updateMany({
      where: { userId: 'instructor_test' },
      data: { accountId: 'instructor_test' },
    });
    const payload = {
      section: 'Working title',
      revision: 0,
      blocks: [{ kind: 'Quiz', body: 'Which customers are held out?' }],
    };
    assert.equal((await lab(b, 'publish', payload))[0], 403);
    assert.equal((await lab(t, 'publish', payload))[0], 200);
    assert.equal((await lab(t, 'publish', payload))[0], 409);
    const page = await a.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror', (e) => console.log('page error', e.message));
    await page.goto('/research-lab');
    await page.getByText('Explore Research Projects').waitFor();
    await page.goto('/research-lab/churn-lab');
    await page
      .getByText('Which customers are held out?', { exact: true })
      .waitFor();
    await page.getByLabel('Section draft').fill('A private study of churn');
    const click = async (name) =>
      page.getByRole('button', { name, exact: true }).first().click();
    await page.getByLabel('Activity complete').check();
    await click('Notebook');
    await page.getByText(/Live exercise/).click();
    await page.getByText(/37 missed/).waitFor();
    await click('Create my notebook copy');
    await page
      .getByText('Instructor reference', { exact: true })
      .first()
      .waitFor();
    await page.getByLabel('Notebook cell').selectOption('3');
    await page.getByRole('button', { name: /Insert output/ }).click();
    await page
      .getByText(/Saved · revision/)
      .first()
      .waitFor();
    await page.waitForTimeout(1100);
    assert.match(
      await page.getByLabel('Section draft').inputValue(),
      /Logistic/,
    );
    await click('Notebook');
    page.once('dialog', (d) => d.accept());
    await page
      .locator('input[type=file]')
      .setInputFiles('public/churn-lab.ipynb');
    await page
      .locator('strong')
      .filter({ hasText: 'Student import' })
      .waitFor();
    await page.waitForTimeout(1100);
    await click('Review');
    await click('Submit for review');
    await page.getByText(/Awaiting review/).waitFor();
    const [status, w] = await lab(a, 'open');
    assert.equal(status, 200);
    const [, other] = await lab(b, 'open', { owner: aid });
    assert.equal(other.state.notebook, '');
    assert.deepEqual(other.state.drafts, {});
    assert.equal(
      (
        await lab(b, 'save', {
          state: { ...other.state, notebook: 'bad' },
          revision: 0,
        })
      )[0],
      400,
    );
    assert.equal(
      (await lab(a, 'save', { state: w.state, revision: 0 }))[0],
      409,
    );
    assert.equal((await lab(b, 'open', { project: 'biz-05' }))[0], 403);
    const review = {
      id: w.submissions[0].id,
      feedback: 'Please explain the split',
      approved: false,
    };
    assert.equal((await lab(b, 'review', review))[0], 403);
    assert.equal((await lab(t, 'review', review))[0], 200);
    await post(a, '/api/auth/sign-out', {});
    assert.equal((await lab(a, 'open'))[0], 401);
    await auth(a, 'student1', false);
    if (process.env.LAB_TEST_GOOGLE === '1') {
      assert.equal((await google(a)).connected, true);
      await db.account.update({
        where: { id: 'mockG' },
        data: { accessTokenExpiresAt: new Date(0) },
      });
      assert.equal((await google(a)).connected, false);
      console.log(
        'PASS simulated Google grant restored on login and expired grant requires reconnect',
      );
    }
    const [, restored] = await lab(a, 'open');
    assert.equal(restored.state.done.length, 1);
    assert.equal(restored.submissions[0].feedback, review.feedback);
    assert.equal(restored.state.notebook, w.state.notebook);
    await page.reload();
    await click('Export');
    const dl = page.waitForEvent('download');
    await click('project.zip');
    const zip = await require(process.cwd() + '/node_modules/jszip').loadAsync(
      fs.readFileSync(await (await dl).path()),
    );
    assert.match(
      await zip.file('thesis.md').async('string'),
      /A private study/,
    );
    assert.ok(zip.file('research.ipynb'));
    console.log(
      'PASS isolation, notebook copy, import, insert, submission, reviewer, re-login, revision, access, ZIP',
    );
  } finally {
    await browser.close();
    await db.$disconnect();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
