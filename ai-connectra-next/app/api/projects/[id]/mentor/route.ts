import { validPreferences, type levels, languages } from '@/lib/teaching';
import { demo } from '@/lib/lab-demo';
import { identity } from '@/lib/auth';
import { hasProjectAccess } from '@/lib/access';
import { getProject } from '@/lib/catalog';
import {
  consumeDailyQuota,
  isGeminiConfigured,
  streamGeminiInteraction,
} from '@/lib/gemini';
import { body, fail, text } from '@/lib/http';
import {
  buildMentorSystemInstruction,
  formatSseEvent,
  isValidInteractionId,
} from '@/lib/mentor-prompt';

export const dynamic = 'force-dynamic';

const DAILY_MENTOR_LIMIT = 30;

function getClientBucketKey(req: Request, userId?: string): string {
  if (userId) return `mentor:${userId}`;
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const realIp = req.headers.get('x-real-ip')?.trim();
  const ip = (forwarded || realIp || 'local')
    .replace(/[^a-zA-Z0-9.:_-]/g, '')
    .slice(0, 64);
  return `mentor:anon:${ip || 'local'}`;
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[-a-z0-9_]{1,100}$/.test(id)) {
    return fail('Not found', 404);
  }

  let project;
  try {
    project = id === demo.id ? demo : await getProject(id);
  } catch {
    return fail('Catalog unavailable', 503);
  }
  if (!project) {
    return fail('Project not found', 404);
  }

  if (!isGeminiConfigured()) {
    return fail(
      'Gemini API is not configured. Add GEMINI_API_KEY on the server to enable the Research Mentor.',
      503,
    );
  }

  let payload: Record<string, unknown>;
  try {
    const parsed = await body(req);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return fail('Invalid request body', 400);
    }
    payload = parsed as Record<string, unknown>;
  } catch {
    return fail('Invalid request body', 400);
  }

  if (!text(payload.prompt, 2000)) {
    return fail('Enter a question up to 2,000 characters.', 400);
  }

  const { level = 'Auto', language = languages[0], context = '' } = payload;
  if (
    !validPreferences(level, language) ||
    typeof context !== 'string' ||
    context.length > 8000
  )
    return fail('Invalid mentor preferences or context.', 400);
  const previousInteractionId = payload.previousInteractionId;
  if (
    previousInteractionId !== undefined &&
    previousInteractionId !== null &&
    previousInteractionId !== '' &&
    !isValidInteractionId(previousInteractionId)
  ) {
    return fail('Invalid conversation reference.', 400);
  }

  const auth = await identity(req).catch(() => null);
  if (!(await hasProjectAccess(project, auth?.user.id))) {
    return fail(
      'Sign in with an active subscription to use Gemini Mentor on this project.',
      403,
    );
  }
  const allowed = await consumeDailyQuota(
    getClientBucketKey(req, auth?.user.id),
    DAILY_MENTOR_LIMIT,
  );
  if (!allowed) {
    return fail('Daily mentor limit reached. Please try again tomorrow.', 429);
  }

  const systemInstruction = buildMentorSystemInstruction(
    project,
    level as keyof typeof levels,
    language as string,
  );

  let streamResult;
  try {
    streamResult = await streamGeminiInteraction({
      input: context
        ? JSON.stringify({
            question: payload.prompt.trim(),
            studentMaterial: context,
          })
        : payload.prompt.trim(),
      systemInstruction,
      previousInteractionId:
        typeof previousInteractionId === 'string' && previousInteractionId
          ? previousInteractionId
          : undefined,
      signal: req.signal,
    });
  } catch {
    return fail('Gemini mentor request failed.', 502);
  }

  const encoder = new TextEncoder();
  const { model, stream } = streamResult;

  const responseStream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(encoder.encode(formatSseEvent(event, data)));
      };

      let interactionId: string | undefined;
      send('meta', { model, projectId: project.id });

      try {
        for await (const event of stream) {
          if (req.signal.aborted) break;

          if (event.event_type === 'interaction.created') {
            interactionId = event.interaction.id;
          } else if (event.event_type === 'step.delta') {
            if (event.delta.type === 'text' && event.delta.text) {
              send('delta', { text: event.delta.text });
            } else if (
              event.delta.type === 'thought_summary' &&
              event.delta.content?.type === 'text' &&
              event.delta.content.text
            ) {
              send('thought', { text: event.delta.content.text });
            }
          } else if (event.event_type === 'interaction.completed') {
            interactionId = event.interaction.id || interactionId;
            send('done', {
              interactionId,
              totalTokens: event.interaction.usage?.total_tokens ?? null,
            });
          } else if (event.event_type === 'error') {
            send('error', {
              error: event.error?.message || 'Gemini stream error',
            });
          }
        }
      } catch (err) {
        if (!req.signal.aborted) {
          send('error', {
            error:
              err instanceof Error && err.message
                ? 'Gemini stream interrupted.'
                : 'Gemini stream failed.',
          });
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(responseStream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
