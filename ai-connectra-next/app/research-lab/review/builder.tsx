'use client';
import { useState, useEffect } from 'react';
import { sections, kinds, type Block } from '@/lib/lab';
export default function Builder({
  projects,
}: {
  projects: { id: string; title: string }[];
}) {
  const [project, pick] = useState(projects[0].id),
    [section, select] = useState(sections[0]);
  const [blocks, set] = useState<Block[]>([]),
    [revision, version] = useState(-1),
    [status, msg] = useState(''),
    [busy, wait] = useState(false);
  const [dirty, mark] = useState(false);
  async function send(action: string) {
    const r = await fetch('/api/lab', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action, project, section, revision, blocks }),
    });
    const result = await r.json();
    if (!r.ok) throw Error(result.error);
    return result;
  }
  useEffect(() => {
    let current = true;
    version(-1);
    msg('Loading…');
    set([]);
    mark(false);
    send('lesson')
      .then((row) => {
        if (current) {
          set(row.blocks);
          version(row.revision);
          msg('');
        }
      })
      .catch((e) => {
        if (current) msg(e.message);
      });
    return () => {
      current = false;
    };
  }, [project, section]);
  function update(value: Block[]) {
    set(value);
    mark(true);
    msg('Unpublished changes');
  }
  function move(i: number, j: number) {
    if (i === j || i < 0 || j < 0 || i >= blocks.length || j >= blocks.length)
      return;
    const copy = [...blocks];
    copy.splice(j, 0, ...copy.splice(i, 1));
    update(copy);
  }
  function discard() {
    return !dirty || confirm('Discard unpublished changes?');
  }
  return (
    <details>
      <summary>Section lesson editor</summary>
      <p>
        Publish teaching material for everyone with project access. Use Markdown
        for explanations. Put an optional hint after a quiz question.
      </p>
      <div className="tools">
        <select
          disabled={busy}
          aria-label="Project"
          value={project}
          onChange={(e) => discard() && pick(e.target.value)}
        >
          {projects.map((p) => (
            <option value={p.id} key={p.id}>
              {p.title}
            </option>
          ))}
        </select>
        <select
          disabled={busy}
          aria-label="Section"
          value={section}
          onChange={(e) => discard() && select(e.target.value)}
        >
          {sections.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <fieldset
        disabled={busy || revision < 0}
        style={{ border: 0, minWidth: 0 }}
      >
        {blocks.map((b, i) => (
          <div
            className="lesson"
            key={i}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              move(
                Number(e.dataTransfer.getData('application/x-lab-index')),
                i,
              );
            }}
          >
            <div className="actions">
              <span
                draggable
                onDragStart={(e) =>
                  e.dataTransfer.setData('application/x-lab-index', String(i))
                }
              >
                ⠿ Block {i + 1}
              </span>
              <select
                aria-label="Block type"
                value={b.kind}
                onChange={(e) =>
                  update(
                    blocks.map((v, j) =>
                      i === j ? { ...b, kind: e.target.value } : v,
                    ),
                  )
                }
              >
                {kinds.map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
              <button onClick={() => move(i, i - 1)} disabled={!i}>
                Up
              </button>
              <button
                onClick={() => move(i, i + 1)}
                disabled={i === blocks.length - 1}
              >
                Down
              </button>
              <button onClick={() => update(blocks.filter((_, j) => i !== j))}>
                Remove
              </button>
            </div>
            <textarea
              aria-label={'Block ' + (i + 1)}
              maxLength={6000}
              value={b.body}
              onChange={(e) =>
                update(
                  blocks.map((v, j) =>
                    i === j ? { ...b, body: e.target.value } : v,
                  ),
                )
              }
            />
          </div>
        ))}
        <div className="actions">
          <button
            disabled={blocks.length >= 40}
            onClick={() => update([...blocks, { kind: kinds[0], body: '' }])}
          >
            Add block
          </button>
          <button
            disabled={!dirty}
            onClick={async () => {
              wait(true);
              try {
                const r = await send('publish');
                version(r.revision);
                mark(false);
                msg('Published');
              } catch (e) {
                msg(e instanceof Error ? e.message : 'Retry');
              } finally {
                wait(false);
              }
            }}
          >
            Publish lesson
          </button>
        </div>
      </fieldset>
      <p role="status">{status}</p>
    </details>
  );
}
