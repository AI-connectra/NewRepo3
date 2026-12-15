'use client';
import { useState, useEffect, useMemo, useRef } from 'react';
import Threshold from './threshold';
import type { Block } from '@/lib/lab';
import { GoogleAccess } from '@/components/google-access';
import Link from 'next/link';
import Script from 'next/script';
import Markdown from 'react-markdown';
import gfm from 'remark-gfm';
import math from 'remark-math';
import katex from 'rehype-katex';
import { ProjectMentor } from '@/components/project-mentor';
import { sections, initial, cells, type State } from '@/lib/lab';
import outline from '@/content/lab-outline.json';
import { lesson, viva } from '@/lib/lab-learn';
import { manuscript, exportWork, download } from '@/lib/lab-export';
import { drive, clientId } from '@/lib/lab-drive';
import type { Guide } from '@/lib/guide';
import type { Practice } from '@/lib/practice';
type Submission = {
  section: string;
  createdAt: string;
  feedback: string | null;
  approved: boolean;
  id: string;
};
function Preview({ text }: { text: string }) {
  return (
    <Markdown
      skipHtml
      disallowedElements={['img']}
      remarkPlugins={[gfm, math]}
      rehypePlugins={[katex]}
    >
      {text}
    </Markdown>
  );
}
async function request(project: string, action: string, data: object = {}) {
  const r = await fetch('/api/lab', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ project, action, ...data }),
  });
  const result = await r.json();
  if (!r.ok) throw Error(result.error || 'Request failed');
  return result;
}
export default function Workspace({
  project,
  title,
  guide: g,
  practice: p,
}: {
  project: string;
  title: string;
  guide?: Guide;
  practice?: Practice;
}) {
  const [lessons, teach] = useState<{ section: string; blocks: Block[] }[]>([]);
  const [w, set] = useState<State>(initial),
    [saved, commit] = useState<State>(),
    rev = useRef(0);
  const [problem, error] = useState(''),
    [busy, wait] = useState(false),
    [saving, mark] = useState(false),
    [failure, fail] = useState('');
  const [tab, view] = useState('Write'),
    [cell, choose] = useState(0),
    [ref, cite] = useState(''),
    [reviews, update] = useState<Submission[]>([]);
  const demo = project === 'churn-lab',
    s = w.section,
    draft = w.drafts[s] || '';
  const entries = useMemo(() => cells(w.notebook), [w.notebook]);
  const active = entries[cell];
  const dirty = saved !== w;
  function patch(changes: Partial<State>) {
    set((prev) => ({ ...prev, ...changes }));
  }
  function write(value: string) {
    patch({ drafts: { ...w.drafts, [s]: value } });
  }
  useEffect(() => {
    if (new URLSearchParams(location.search).has('notebook')) view('Notebook');
    let alive = true;
    request(project, 'open')
      .then((row) => {
        if (alive) {
          teach(row.lessons);
          rev.current = row.revision;
          commit(row.state);
          set(row.state);
          update(row.submissions);
        }
      })
      .catch((e) => {
        if (alive) fail(e.message);
      });
    return () => {
      alive = false;
    };
  }, [project]);
  useEffect(() => {
    if (!saved || !dirty || saving || failure) return;
    const timer = setTimeout(() => {
      mark(true);
      request(project, 'save', { state: w, revision: rev.current })
        .then((result) => {
          rev.current = result.revision;
          commit(w);
        })
        .catch((e) => fail(e.message))
        .finally(() => mark(false));
    }, 550);
    return () => clearTimeout(timer);
  }, [dirty, saved, saving, w, project, failure]);
  useEffect(() => {
    if (!dirty || !saved) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, saved]);
  async function run(fn: () => Promise<void>) {
    error('');
    wait(true);
    try {
      await fn();
    } catch (e) {
      error(e instanceof Error ? e.message : 'Unable to finish');
    } finally {
      wait(false);
    }
  }
  async function cloud(action: 'create' | 'sync') {
    const r = await fetch('/api/lab/drive', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ project, action, revision: rev.current }),
    });
    const result = await r.json();
    if (!r.ok) throw Error(result.error || 'Google Drive unavailable.');
    if (action === 'create') patch({ driveId: result.driveId });
    else load(result.notebook, 'Student Drive sync', w.driveId);
  }
  function load(raw: string, source: string, driveId = '') {
    const data = cells(raw);
    if (!data.length || new Blob([JSON.stringify(raw)]).size > 2700000)
      throw Error(
        'Use a nonempty notebook under 2.7 MB including JSON escaping.',
      );
    if (
      w.notebook &&
      !confirm(
        'Replace your saved notebook? Download the current copy first if needed.',
      )
    )
      return;
    choose(
      Math.max(
        0,
        data.findIndex((c) => c.code),
      ),
    );
    patch({
      notebook: raw,
      source,
      driveId,
      history: [
        new Date().toISOString() +
          ' · ' +
          source +
          ' · ' +
          data.filter((c) => c.output || c.images.length).length +
          ' cells with output',
        ...w.history,
      ].slice(0, 30),
    });
  }
  function go(section: string) {
    patch({ section });
    view('Write');
  }
  function insert(text: string) {
    write(draft + '\n\n' + text + '\n');
    view('Write');
  }
  function addRef(value: string) {
    if (value.trim() && !w.refs.includes(value.trim()))
      patch({ refs: [...w.refs, value.trim()] });
    cite('');
  }
  if (!saved)
    return (
      <main className="wrap lab">
        {failure ? (
          <p role="alert">
            {failure} <button onClick={() => location.reload()}>Retry</button>
          </p>
        ) : (
          'Opening your private workspace…'
        )}
      </main>
    );
  const context = [
    title,
    s,
    lessons
      .find((l) => l.section === s)
      ?.blocks.map((b) => b.body)
      .join(' ')
      .slice(0, 500),
    draft.slice(0, 3000),
    active?.text.slice(0, 1800),
    w.source,
    active?.output.slice(0, 2000),
  ]
    .join('\n')
    .slice(0, 8000);
  const next = sections[sections.indexOf(s) + 1];
  const group = Object.keys(outline).find((k) =>
    (outline[k as keyof typeof outline] as string[]).includes(s),
  );
  const current = reviews.filter((r) => r.section === s);
  return (
    <main className="wrap lab">
      <div className="labhide">
        <div className="actions">
          <a href="/research-lab">← Research Lab</a> /{' '}
          <span role="status">
            {failure
              ? 'Unsaved changes'
              : dirty
                ? 'Saving…'
                : 'Saved · revision ' + rev.current}
          </span>
          {busy && 'Working…'}
        </div>
        <h1>{title}</h1>
        {failure && (
          <p role="alert">
            {failure} <button onClick={() => fail('')}>Retry save</button>{' '}
            <button onClick={() => download('backup.json', JSON.stringify(w))}>
              Back up work
            </button>
          </p>
        )}
        {problem && <p role="alert">{problem}</p>}
        <div className="labgrid">
          <aside className="plain-card">
            <strong>
              {w.done.length} of {sections.length} activities
            </strong>
            <progress value={w.done.length} max={sections.length} />
            {Object.entries(outline).map(([chapter, list], i) => (
              <details key={chapter} open={group === chapter}>
                <summary>
                  {i > 0 && i < 7 ? i + '. ' : ''}
                  {chapter}
                </summary>
                {list.map((k) => (
                  <button key={k} aria-pressed={s === k} onClick={() => go(k)}>
                    {w.done.includes(k) ? '✓ ' : ''}
                    {k}
                  </button>
                ))}
              </details>
            ))}
          </aside>
          <article className="plain-card">
            <span className="eyebrow">{group}</span>
            <h2>{s}</h2>
            <div className="actions">
              {[
                'Write',
                'Notebook',
                'Sources',
                'Mentor',
                'Review',
                'Export',
              ].map((k) => (
                <button
                  key={k}
                  aria-pressed={tab === k}
                  onClick={() => view(k)}
                >
                  {k}
                </button>
              ))}
            </div>
            <details>
              <summary>Project brief & dataset</summary>
              <p>{g?.research_question}</p>
              {p && (
                <>
                  <p>
                    {p.records} records · {p.format} · {p.license}
                  </p>
                  <p>
                    Inputs — {p.inputs.join(', ')}
                    <br />
                    Outcome — {p.output}
                    <br />
                    Independent unit — {p.group}
                  </p>
                  <p>{p.scope}</p>
                </>
              )}
              <p>
                <b>Baseline</b> · {g?.baseline}
              </p>
              <p>{g?.methodology}</p>
              <p>
                {g?.validation} {g?.evaluation}
              </p>
              {g?.rubric.map((r) => (
                <div key={r.criterion}>
                  {r.criterion} · {r.points} points
                </div>
              ))}
              {!demo && (
                <Link href={'/projects/' + project} target="_blank">
                  Full project guide ↗
                </Link>
              )}
            </details>
            {tab === 'Write' && (
              <>
                {lessons
                  .find((l) => l.section === s)
                  ?.blocks.map((b, i) => (
                    <div key={i} className="lesson">
                      <strong>{b.kind}</strong>
                      {b.kind === 'Python' || b.kind === 'Reference output' ? (
                        <pre>{b.body}</pre>
                      ) : b.kind === 'Hint' ? (
                        <details>
                          <summary>Show hint</summary>
                          <Preview text={b.body} />
                        </details>
                      ) : (
                        <Preview
                          text={
                            b.kind === 'Equation'
                              ? '$$\n' + b.body + '\n$$'
                              : b.body
                          }
                        />
                      )}
                    </div>
                  ))}
                <div className="lesson">
                  {lesson(s)}
                  {demo && s === 'Working title' && (
                    <p>
                      Try narrowing “Churn prediction” to the comparison, the
                      time window and the synthetic population. What would a
                      reader expect you to measure?
                    </p>
                  )}
                  {demo && s.startsWith('5.') && (
                    <p>
                      In the reference run the SVM missed 39 of 63 departures.
                      The forest missed 34 but raised more false alarms. Which
                      error matters more for your question?
                    </p>
                  )}
                  {s.startsWith('5.4.') && (
                    <p>
                      Skip this metric if it does not apply to your task.
                      Explain your alternative.
                    </p>
                  )}
                </div>
                {s === 'Viva notes' &&
                  demo &&
                  viva.map(([q, a], i) => (
                    <details key={q}>
                      <summary>
                        {i + 1}. {q}
                      </summary>
                      {a}
                    </details>
                  ))}
                <div className="actions">
                  <button onClick={() => insert('### Subheading')}>
                    Heading
                  </button>
                  <button
                    onClick={() =>
                      insert('| Method | Metric |\n| --- | --- |\n|  |  |')
                    }
                  >
                    Table
                  </button>
                  <button onClick={() => insert('$$\ny = f(x)\n$$')}>
                    Equation
                  </button>
                  <button onClick={() => view('Notebook')}>Add result</button>
                  <button onClick={() => view('Sources')}>Cite source</button>
                </div>
                <textarea
                  rows={11}
                  aria-label="Section draft"
                  value={draft}
                  onChange={(e) => write(e.target.value)}
                  placeholder="Write in your own words. Use Markdown for formatting and $…$ for math."
                />
                <small>
                  {draft.trim().split(/\s+/).filter(Boolean).length} words ·
                  Private until submitted for review
                </small>
                <details>
                  <summary>Formatted preview</summary>
                  <Preview text={draft} />
                </details>
                <details>
                  <summary>Draft versions</summary>
                  <button
                    disabled={!draft}
                    onClick={() =>
                      patch({
                        versions: [
                          {
                            section: s,
                            text: draft,
                            date: new Date().toISOString(),
                          },
                          ...w.versions,
                        ].slice(0, 20),
                      })
                    }
                  >
                    Save snapshot
                  </button>{' '}
                  <small>Last 20 snapshots across sections</small>
                  {w.versions.map(
                    (v, i) =>
                      v.section === s && (
                        <div key={i}>
                          <pre>{v.text}</pre>
                          <button onClick={() => write(v.text)}>
                            Restore {v.date}
                          </button>
                        </div>
                      ),
                  )}
                  <button
                    onClick={() =>
                      confirm('Clear all manual snapshots?') &&
                      patch({ versions: [] })
                    }
                  >
                    Clear snapshots
                  </button>
                </details>
                <div className="actions">
                  <label>
                    <input
                      type="checkbox"
                      checked={w.done.includes(s)}
                      onChange={(e) =>
                        patch({
                          done: e.target.checked
                            ? [...w.done, s]
                            : w.done.filter((k) => k !== s),
                        })
                      }
                    />{' '}
                    Activity complete
                  </label>
                  {next && (
                    <button onClick={() => go(next)}>Next section →</button>
                  )}
                </div>
              </>
            )}
            {tab === 'Notebook' && (
              <>
                {demo && <Threshold insert={insert} />}
                <p>
                  Download a private copy, upload it in{' '}
                  <a
                    target="_blank"
                    rel="noreferrer"
                    href="https://colab.research.google.com/"
                  >
                    Google Colab ↗
                  </a>
                  , run all cells, then save with outputs and import the IPYNB.
                  Review code before running. This page displays saved outputs
                  only.
                </p>
                <div className="actions">
                  <button
                    disabled={busy}
                    onClick={() =>
                      run(async () => {
                        const r = await fetch(
                          demo
                            ? '/churn-lab.ipynb'
                            : '/projects/' + project + '/notebook',
                        );
                        if (!r.ok)
                          throw Error(
                            'Starter unavailable. Check project access.',
                          );
                        load(await r.text(), 'Instructor reference');
                      })
                    }
                  >
                    {w.notebook
                      ? 'Reset to original'
                      : 'Create my notebook copy'}
                  </button>
                  {w.notebook && (
                    <>
                      <button
                        onClick={() => download(project + '.ipynb', w.notebook)}
                      >
                        Download IPYNB
                      </button>
                      <button
                        onClick={() =>
                          run(() => exportWork(title, w, 'research.py'))
                        }
                      >
                        Python script
                      </button>
                    </>
                  )}
                </div>
                <label>
                  Import notebook and sync outputs
                  <input
                    type="file"
                    accept=".ipynb"
                    disabled={busy}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      if (f)
                        run(async () => {
                          if (f.size > 2700000)
                            throw Error('Select a smaller notebook.');
                          load(await f.text(), 'Student import · ' + f.name);
                        });
                    }}
                  />
                </label>
                <GoogleAccess
                  disabled={dirty || busy}
                  fallback={
                    clientId &&
                    w.notebook && (
                      <div className="actions">
                        <Script src="https://accounts.google.com/gsi/client" />
                        <button
                          disabled={busy}
                          onClick={() =>
                            run(async () =>
                              patch({ driveId: await drive(w.notebook) }),
                            )
                          }
                        >
                          Create Google Drive copy
                        </button>
                        {w.driveId && (
                          <>
                            <a
                              target="_blank"
                              rel="noreferrer"
                              href={
                                'https://colab.research.google.com/drive/' +
                                encodeURIComponent(w.driveId)
                              }
                            >
                              Open copy in Colab
                            </a>
                            <button
                              disabled={busy}
                              onClick={() =>
                                run(async () =>
                                  load(
                                    await drive('', w.driveId),
                                    'Student Drive sync',
                                    w.driveId,
                                  ),
                                )
                              }
                            >
                              Sync saved outputs
                            </button>
                          </>
                        )}
                      </div>
                    )
                  }
                >
                  {w.notebook && (
                    <>
                      {!w.driveId ? (
                        <button
                          disabled={busy || dirty}
                          onClick={() => run(() => cloud('create'))}
                        >
                          Create Google Drive copy
                        </button>
                      ) : (
                        <>
                          <a
                            className="button primary"
                            target="_blank"
                            rel="noreferrer"
                            href={
                              'https://colab.research.google.com/drive/' +
                              encodeURIComponent(w.driveId)
                            }
                          >
                            Open copy in Colab ↗
                          </a>
                          <button
                            disabled={busy || dirty}
                            onClick={() => run(() => cloud('sync'))}
                          >
                            Sync saved outputs
                          </button>
                        </>
                      )}
                    </>
                  )}
                </GoogleAccess>
                <details>
                  <summary>Import history</summary>
                  {w.history.map((h, i) => (
                    <p key={i}>{h}</p>
                  ))}
                </details>
                {active && (
                  <>
                    <strong>{w.source}</strong>
                    <div className="actions">
                      <select
                        aria-label="Notebook cell"
                        value={cell}
                        onChange={(e) => choose(Number(e.target.value))}
                      >
                        {entries.map((c, i) => (
                          <option key={i} value={i}>
                            {i + 1} · {c.code ? 'Code' : 'Notes'} ·{' '}
                            {c.text.slice(0, 45)}
                          </option>
                        ))}
                      </select>
                    </div>
                    {active.code ? (
                      <>
                        {entries[cell - 1] && !entries[cell - 1].code && (
                          <Preview text={entries[cell - 1].text} />
                        )}
                        <pre>{active.text}</pre>
                        <button
                          onClick={() =>
                            run(async () => {
                              await navigator.clipboard.writeText(active.text);
                            })
                          }
                        >
                          Copy code
                        </button>
                        <details>
                          <summary>
                            How to write this in chapters 3 and 4
                          </summary>
                          <p>
                            In chapter 3 justify the method and identify the
                            independent unit ({p?.group}). In chapter 4 record
                            the exact packages, seed, settings and checks from
                            your own run. Separate what you planned from what
                            actually ran.
                          </p>
                          {demo && w.source === 'Instructor reference' && (
                            <p>
                              The reference example uses a stratified 75/25
                              split with seed 42. Stratification keeps the
                              proportions of retained and departing customers
                              similar. The seed is arbitrary and lets you repeat
                              the split. Check that no customer appears on both
                              sides.
                            </p>
                          )}
                        </details>
                      </>
                    ) : (
                      <Preview text={active.text} />
                    )}
                    {active.output && (
                      <>
                        <h2>Saved output</h2>
                        <pre>{active.output}</pre>
                        <button
                          onClick={() =>
                            insert(
                              w.source +
                                ' · cell ' +
                                (cell + 1) +
                                '\n\n~~~text\n' +
                                active.output +
                                '\n~~~',
                            )
                          }
                        >
                          Insert output in {s}
                        </button>
                      </>
                    )}
                    {active.images.map((img, i) => (
                      <div key={i}>
                        <img
                          alt={'Notebook figure ' + (i + 1)}
                          src={'data:image/png;base64,' + img}
                        />
                        <button
                          onClick={() =>
                            insert(
                              'Figure ' +
                                (i + 1) +
                                ' — ' +
                                w.source +
                                ', cell ' +
                                (cell + 1) +
                                ' (see attached notebook).',
                            )
                          }
                        >
                          Insert figure reference
                        </button>
                      </div>
                    ))}
                    <button onClick={() => view('Mentor')}>
                      Discuss this cell
                    </button>
                  </>
                )}
              </>
            )}
            {tab === 'Sources' && (
              <>
                <p>
                  Check the original source before citing. Add the author, date,
                  title, venue and verified identifier. Use the literature
                  matrix to compare evidence.
                </p>
                {g?.references
                  .filter((r) => /^https:\/\//.test(r.url))
                  .map((r) => (
                    <div className="actions" key={r.url}>
                      <a target="_blank" rel="noreferrer" href={r.url}>
                        {r.label}
                      </a>
                      <button onClick={() => addRef(r.label + ' ' + r.url)}>
                        Save source
                      </button>
                    </div>
                  ))}
                <textarea
                  aria-label="Citation"
                  value={ref}
                  onChange={(e) => cite(e.target.value)}
                />
                <button onClick={() => addRef(ref)}>Add citation</button>
                {w.refs.map((r, i) => (
                  <p key={i}>
                    [{i + 1}] {r}{' '}
                    <button onClick={() => insert('[' + (i + 1) + ']')}>
                      Cite in draft
                    </button>{' '}
                    <button
                      onClick={() => {
                        const t = prompt('Edit citation', r);
                        if (t?.trim())
                          patch({
                            refs: w.refs.map((x, j) => (i === j ? t : x)),
                          });
                      }}
                    >
                      Edit
                    </button>
                  </p>
                ))}
              </>
            )}
            <div hidden={tab !== 'Mentor'}>
              <ProjectMentor
                projectId={project}
                projectTitle={title}
                independentUnit={p?.group}
                method={g?.method}
                context={context}
              />
            </div>
            {tab === 'Review' && (
              <>
                <p>
                  Share a snapshot of this section with authorized reviewers.
                  Later edits stay private until submitted again.
                </p>
                <button
                  disabled={dirty || busy || !draft.trim()}
                  onClick={() =>
                    run(async () => {
                      const result = await request(project, 'submit', {
                        revision: rev.current,
                        section: s,
                      });
                      update([result, ...reviews]);
                    })
                  }
                >
                  Submit for review
                </button>
                {current.map((r) => (
                  <div className="lesson" key={r.id}>
                    {r.createdAt.slice(0, 16)} ·{' '}
                    {r.approved
                      ? 'Approved'
                      : r.feedback
                        ? 'Revision requested'
                        : 'Awaiting review'}
                    <p>{r.feedback}</p>
                  </div>
                ))}
                <p>Reload after saving to check for new feedback.</p>
              </>
            )}
            {tab === 'Export' && (
              <>
                <p>
                  Print the formatted preview below to PDF. Word and LaTeX
                  preserve draft text including Markdown markup. The project ZIP
                  also includes your notebook, sources and private snapshots.
                </p>
                <div className="actions">
                  {[
                    'thesis.md',
                    'thesis.docx',
                    'thesis.tex',
                    'sources.bib',
                    'project.zip',
                  ].map((f) => (
                    <button
                      key={f}
                      disabled={busy}
                      onClick={() => run(() => exportWork(title, w, f))}
                    >
                      {f}
                    </button>
                  ))}
                  <button onClick={() => window.print()}>Print / PDF</button>
                </div>
              </>
            )}
          </article>
        </div>
      </div>
      {tab === 'Export' && (
        <div className="labprint">
          {manuscript(title, w).map(([k, t]) => (
            <section key={k}>
              <h2>{k}</h2>
              <Preview text={t} />
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
