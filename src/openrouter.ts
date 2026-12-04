import { MOTIVATOR_IDS } from './catalog';
import { DEFAULT_MODEL, type SophiaEnv } from './env';
import { normalizeProfile, type ProfileResult } from './profile';

type OpenRouterChatResponse = {
  choices?: Array<{
    message?: {
      content?: string | Array<{ type?: string; text?: string }>;
    };
  }>;
  error?: { message?: string };
};

export async function requestProfile(
  env: SophiaEnv,
  prompt: string
): Promise<
  { ok: true; profile: ProfileResult; model: string } | { ok: false; detail: string; status: number }
> {
  const key = env.OPENROUTER_API_KEY?.trim();
  if (!key) {
    return { ok: false, detail: 'missing_openrouter_key', status: 500 };
  }

  const model = env.OPENROUTER_MODEL?.trim() || DEFAULT_MODEL;
  const useStructured = !model.includes(':free') && model !== 'openrouter/free';

  const body: Record<string, unknown> = {
    model,
    temperature: 0.3,
    messages: [
      {
        role: 'system',
        content:
          'You are Sophia profile engine. Output a single JSON object only. No markdown fences. Shape: {"motivators":[{"id":"achievement","probability":0.1}],"mechanics":[{"label":"...","probability":0.2}],"genres":[{"label":"...","probability":0.2}],"cohortPortrait":"...","uxRecommendation":"...","archetype":"...","hooks":["..."],"rationale":"..."}',
      },
      { role: 'user', content: prompt },
    ],
  };

  if (useStructured) {
    const weightedLabel = {
      type: 'object',
      additionalProperties: false,
      required: ['label', 'probability'],
      properties: {
        label: { type: 'string' },
        probability: { type: 'number' },
      },
    };

    body.response_format = {
      type: 'json_schema',
      json_schema: {
        name: 'sophia_profile',
        strict: true,
        schema: {
          type: 'object',
          additionalProperties: false,
          required: [
            'motivators',
            'mechanics',
            'genres',
            'cohortPortrait',
            'uxRecommendation',
            'archetype',
            'hooks',
            'rationale',
          ],
          properties: {
            motivators: {
              type: 'array',
              items: {
                type: 'object',
                additionalProperties: false,
                required: ['id', 'probability'],
                properties: {
                  id: { type: 'string', enum: [...MOTIVATOR_IDS] },
                  probability: { type: 'number' },
                },
              },
            },
            mechanics: {
              type: 'array',
              items: weightedLabel,
            },
            genres: {
              type: 'array',
              items: weightedLabel,
            },
            cohortPortrait: { type: 'string' },
            uxRecommendation: { type: 'string' },
            archetype: { type: 'string' },
            hooks: {
              type: 'array',
              items: { type: 'string' },
            },
            rationale: { type: 'string' },
          },
        },
      },
    };
  }

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'http://127.0.0.1:8791',
      'X-Title': 'Sophia Prototype',
    },
    body: JSON.stringify(body),
  });

  const text = await response.text();
  if (!response.ok) {
    return {
      ok: false,
      detail: summarizeUpstreamError(response.status, text),
      status: response.status >= 400 && response.status < 600 ? response.status : 502,
    };
  }

  let payload: OpenRouterChatResponse;
  try {
    payload = JSON.parse(text) as OpenRouterChatResponse;
  } catch {
    return { ok: false, detail: 'invalid_upstream_json', status: 502 };
  }

  const content = extractContent(payload.choices?.[0]?.message?.content);
  if (!content) {
    return { ok: false, detail: 'empty_model_content', status: 502 };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(stripFences(content));
  } catch {
    return { ok: false, detail: 'model_content_not_json', status: 502 };
  }

  const profile = normalizeProfile(parsed);
  if (!profile) {
    return { ok: false, detail: 'profile_shape_invalid', status: 502 };
  }

  return { ok: true, profile, model };
}

function extractContent(
  content: string | Array<{ type?: string; text?: string }> | undefined
): string | null {
  if (typeof content === 'string') return content.trim() || null;
  if (!Array.isArray(content)) return null;
  const joined = content
    .map((part) => (typeof part.text === 'string' ? part.text : ''))
    .join('')
    .trim();
  return joined || null;
}

function stripFences(value: string): string {
  const trimmed = value.trim();
  const match = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return match ? match[1].trim() : trimmed;
}

function summarizeUpstreamError(status: number, body: string): string {
  try {
    const parsed = JSON.parse(body) as { error?: { message?: string } };
    if (parsed.error?.message) return `openrouter_${status}:${parsed.error.message}`;
  } catch {
    return `openrouter_${status}`;
  }
  return `openrouter_${status}`;
}
