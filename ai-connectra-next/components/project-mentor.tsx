'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { levels, languages } from '@/lib/teaching';
import Markdown from 'react-markdown';
import gfm from 'remark-gfm';
import { Icon } from '@/components/icon';
import { getMentorStarterPrompts } from '@/lib/mentor-prompt';

type Turn = {
  id: string;
  question: string;
  answer: string;
  thought: string;
  totalTokens: number | null;
};

type Props = {
  projectId: string;
  projectTitle: string;
  independentUnit?: string;
  method?: string;
  context?: string;
  sectionKey?: string;
  sectionTitle?: string;
};

/**
 * Interactive multi-turn Capstone Research Mentor backed by the Gemini Interactions API.
 * Streams answers token-by-token over SSE and preserves context via `previousInteractionId`.
 */
export function ProjectMentor({
  projectId,
  projectTitle,
  independentUnit,
  method,
  context,
  sectionKey,
  sectionTitle,
}: Props) {
  const [level, setLevel] = useState('Auto');
  const [language, setLanguage] = useState(languages[0]);
  const [attached, setAttached] = useState<string>();
  const attach = !!attached && attached === context;
  const [turns, setTurns] = useState<Turn[]>([]);
  const [prompt, setPrompt] = useState('');
  const [interactionId, setInteractionId] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState('');
  const [modelName, setModelName] = useState('gemini-4-hydrogen');
  const abortRef = useRef<AbortController | null>(null);

  const starters = useMemo(
    () => getMentorStarterPrompts(projectTitle, independentUnit),
    [projectTitle, independentUnit],
  );

  const labQuickActions = useMemo(() => {
    if (!sectionTitle) return [];
    return [
      {
        label: 'Explain this section',
        prompt: `Explain the purpose of "${sectionTitle}" for "${projectTitle}" in plain language, what evidence belongs here, and one common mistake to avoid.`,
      },
      {
        label: 'Give me a hint',
        prompt: `Give me a practical next-step hint for completing "${sectionTitle}" independently without writing the submission for me.`,
      },
      {
        label: 'Explain the selected code',
        prompt: `Explain the selected notebook code cell's purpose, dependencies, implementation steps, and a small check to verify it works.`,
      },
      {
        label: 'Check my reasoning',
        prompt: `Check my reasoning for "${sectionTitle}". Ask focused questions if essential evidence or split details are missing, and distinguish hypotheses from measured results.`,
      },
      {
        label: 'Review my paragraph',
        prompt: `Review my draft for "${sectionTitle}" against reproducible research standards (fair baseline comparison, appropriate metrics, and explicit limitations) without fabricating results.`,
      },
    ];
  }, [sectionTitle, projectTitle]);

  useEffect(() => {
    setAttached(undefined);
    setError('');
  }, [sectionKey]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  function resetConversation() {
    abortRef.current?.abort();
    setAttached(undefined);
    setTurns([]);
    setInteractionId(null);
    setError('');
    setStreaming(false);
  }

  async function submitQuestion(rawQuestion: string) {
    const question = rawQuestion.trim();
    if (!question || streaming) return;

    setError('');
    setStreaming(true);
    setPrompt('');

    const turnId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setTurns((prev) => [
      ...prev,
      { id: turnId, question, answer: '', thought: '', totalTokens: null },
    ]);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/mentor`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: question,
            level,
            language,
            context: attach ? context : undefined,
            previousInteractionId: interactionId ?? undefined,
          }),
          signal: controller.signal,
        },
      );

      if (!res.ok || !res.body) {
        const errJson = await res.json().catch(() => null);
        throw new Error(errJson?.error || `Request failed (${res.status})`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      const updateTurn = (patch: (t: Turn) => Turn) => {
        setTurns((prev) => prev.map((t) => (t.id === turnId ? patch(t) : t)));
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let boundary = buffer.indexOf('\n\n');
        while (boundary !== -1) {
          const frame = buffer.slice(0, boundary);
          buffer = buffer.slice(boundary + 2);
          boundary = buffer.indexOf('\n\n');

          let eventName = 'message';
          const dataLines: string[] = [];
          for (const line of frame.split('\n')) {
            if (line.startsWith('event:')) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith('data:')) {
              dataLines.push(line.slice(5).trim());
            }
          }
          if (!dataLines.length) continue;

          const payload = JSON.parse(dataLines.join('\n')) as Record<
            string,
            unknown
          >;

          if (eventName === 'meta' && typeof payload.model === 'string') {
            setModelName(payload.model);
          } else if (
            eventName === 'delta' &&
            typeof payload.text === 'string'
          ) {
            const chunk = payload.text;
            updateTurn((t) => ({ ...t, answer: t.answer + chunk }));
          } else if (
            eventName === 'thought' &&
            typeof payload.text === 'string'
          ) {
            const chunk = payload.text;
            updateTurn((t) => ({ ...t, thought: t.thought + chunk }));
          } else if (eventName === 'done') {
            if (typeof payload.interactionId === 'string') {
              setInteractionId(payload.interactionId);
            }
            if (typeof payload.totalTokens === 'number') {
              const tokens = payload.totalTokens;
              updateTurn((t) => ({ ...t, totalTokens: tokens }));
            }
          } else if (
            eventName === 'error' &&
            typeof payload.error === 'string'
          ) {
            setError(payload.error);
          }
        }
      }
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to reach Gemini Research Mentor.';
        setError(message);
        setTurns((prev) =>
          prev.filter((t) => t.id !== turnId || t.answer.length > 0),
        );
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  }

  return (
    <section className="plain-card detail-section" id="mentor">
      <div className="mentor-head">
        <div>
          <span className="eyebrow">Gemini Interactions API</span>
          <h2 style={{ marginTop: 6, marginBottom: 4 }}>
            AI Connectra Research Mentor
          </h2>
        </div>
        <div className="project-tags">
          <span className="tag">{modelName}</span>
          {method && <span className="tag">{method}</span>}
          {interactionId && <span className="tag">Multi-turn active</span>}
        </div>
      </div>

      <p className="muted">
        Ask project-specific questions about the starter dataset, validation
        split, baseline methodology, or 100-point rubric. Follow-ups
        automatically keep conversation context.
      </p>

      <div className="actions">
        <label>
          Knowledge level
          <select
            disabled={streaming}
            className="field"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
          >
            {Object.keys(levels).map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <label>
          Language
          <select
            disabled={streaming}
            className="field"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            {languages.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <label>
          Learning task
          <select
            className="field"
            disabled={streaming}
            value=""
            onChange={(e) => setPrompt(e.target.value + ' — ')}
          >
            <option value="">Choose a question…</option>
            {[
              'Explain this topic',
              'Explain in simple English',
              'Explain in Bangla',
              'Explain this code line by line',
              'Explain this equation',
              'Why use this method?',
              'Explain my output',
              'Find possible mistakes',
              'Suggest improvements',
              'Review my paragraph',
              'Check my objectives',
              'Help me identify a research gap',
              'Explain this graph',
              'Suggest relevant references',
              'Prepare viva questions',
              'Give me a hint',
              'Compare my results',
            ].map((q) => (
              <option key={q}>{q}</option>
            ))}
          </select>
        </label>
      </div>
      {context && (
        <details>
          <summary>Preview material to share with Gemini</summary>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{context}</pre>
          <label>
            <input
              type="checkbox"
              checked={attach}
              onChange={(e) =>
                setAttached(e.target.checked ? context : undefined)
              }
            />{' '}
            Include this section, selected code and output until unchecked or
            changed. Gemini retains conversation context. Remove private
            information first.
          </label>
        </details>
      )}
      <div className="mentor-chips" aria-label="Suggested starter prompts">
        {labQuickActions.map((qa) => (
          <button
            key={qa.label}
            type="button"
            className="button secondary small"
            disabled={streaming}
            onClick={() => void submitQuestion(qa.prompt)}
          >
            {qa.label}
          </button>
        ))}
        {starters.map((s) => (
          <button
            key={s.label}
            type="button"
            className="button secondary small"
            disabled={streaming}
            onClick={() => void submitQuestion(s.prompt)}
          >
            {s.label}
          </button>
        ))}
      </div>

      {turns.length > 0 && (
        <div className="mentor-thread" aria-live="polite">
          {turns.map((turn) => (
            <article key={turn.id} className="mentor-turn">
              <div className="mentor-user">
                <strong>You</strong>
                <p>{turn.question}</p>
              </div>
              {turn.thought && (
                <details className="guide-section mentor-thought">
                  <summary>Reasoning summary</summary>
                  <p
                    className="muted"
                    style={{ overflowWrap: 'anywhere', overflowX: 'auto' }}
                  >
                    {turn.thought}
                  </p>
                </details>
              )}
              <div className="mentor-assistant">
                <div className="mentor-role">
                  <strong>
                    <Icon name="network" size={15} /> Gemini Mentor
                  </strong>
                  {turn.totalTokens !== null && (
                    <span className="muted">
                      {turn.totalTokens.toLocaleString('en-US')} tokens
                    </span>
                  )}
                </div>
                <div style={{ overflowWrap: 'anywhere', overflowX: 'auto' }}>
                  {turn.answer ? (
                    <Markdown
                      remarkPlugins={[gfm]}
                      skipHtml
                      disallowedElements={['img']}
                    >
                      {turn.answer}
                    </Markdown>
                  ) : streaming ? (
                    'Thinking…'
                  ) : (
                    'No response received.'
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}

      <form
        className="mentor-form"
        onSubmit={(e) => {
          e.preventDefault();
          void submitQuestion(prompt);
        }}
      >
        <label htmlFor={`mentor-input-${projectId}`}>
          Ask about {projectTitle}
        </label>
        <textarea
          id={`mentor-input-${projectId}`}
          className="field"
          rows={3}
          maxLength={2000}
          placeholder="e.g. Which leakage risks should I check before training the baseline?"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={streaming}
        />
        <div className="mentor-actions">
          <button
            type="submit"
            className="button primary"
            disabled={streaming || !prompt.trim()}
          >
            {streaming ? 'Streaming response…' : 'Ask Gemini Mentor'}
            <Icon name="arrow" size={16} />
          </button>
          {streaming && (
            <button
              type="button"
              className="button secondary"
              onClick={() => abortRef.current?.abort()}
            >
              Stop
            </button>
          )}
          {turns.length > 0 && !streaming && (
            <button
              type="button"
              className="button secondary"
              onClick={resetConversation}
            >
              New conversation
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
