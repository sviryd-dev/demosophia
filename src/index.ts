import { AVATARS, FRAMES } from './catalog';
import type { SophiaEnv } from './env';
import { corsPreflight, errorJson, json } from './http';
import { MOCK_MODEL, buildMockProfile } from './mock';
import { requestProfile } from './openrouter';
import { buildPrompt, parseProfileInput } from './profile';

export default {
  async fetch(request: Request, env: SophiaEnv): Promise<Response> {
    try {
      const url = new URL(request.url);
      const path = url.pathname.replace(/\/+$/, '') || '/';

      if (request.method === 'OPTIONS' && path.startsWith('/api')) {
        return corsPreflight();
      }

      if (path === '/health' && request.method === 'GET') {
        return json({
          success: true,
          service: 'sophia',
          model: env.OPENROUTER_MODEL || 'openrouter/free',
          hasKey: Boolean(env.OPENROUTER_API_KEY?.trim()),
        });
      }

      if (path === '/api/catalog' && request.method === 'GET') {
        return json({
          success: true,
          avatars: AVATARS,
          frames: FRAMES,
          defaults: {
            frameId: 'square',
            frameWidth: 3,
            frameRadius: 12,
            frameColor: '#AA69FC',
            bgColor: '#000510',
          },
        });
      }

      if (path === '/api/profile/mock' && request.method === 'POST') {
        return handleMockProfile(request);
      }

      if (path === '/api/profile' && request.method === 'POST') {
        return handleProfile(request, env);
      }

      return env.ASSETS.fetch(request);
    } catch (error) {
      console.error('sophia worker error', error);
      return errorJson('UNKNOWN', 500);
    }
  },
};

async function handleMockProfile(request: Request): Promise<Response> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return errorJson('BAD_REQUEST', 400, 'invalid_json');
  }

  const parsed = parseProfileInput(raw);
  if (!parsed.ok) {
    return errorJson('BAD_REQUEST', 400, parsed.detail);
  }

  return json({
    success: true,
    model: MOCK_MODEL,
    mock: true,
    input: parsed.value,
    profile: buildMockProfile(parsed.value),
  });
}

async function handleProfile(request: Request, env: SophiaEnv): Promise<Response> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return errorJson('BAD_REQUEST', 400, 'invalid_json');
  }

  const parsed = parseProfileInput(raw);
  if (!parsed.ok) {
    return errorJson('BAD_REQUEST', 400, parsed.detail);
  }

  const prompt = buildPrompt(parsed.value);
  const result = await requestProfile(env, prompt);
  if (!result.ok) {
    const status =
      result.status === 401 || result.status === 402 || result.status === 429
        ? result.status
        : 502;
    return errorJson('UPSTREAM', status, result.detail);
  }

  return json({
    success: true,
    model: result.model,
    mock: false,
    input: parsed.value,
    profile: result.profile,
  });
}
