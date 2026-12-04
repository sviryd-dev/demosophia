import {
  AVATARS,
  FRAMES,
  FRAME_RADIUS_MAX,
  FRAME_RADIUS_MIN,
  FRAME_WIDTH_MAX,
  FRAME_WIDTH_MIN,
  MOTIVATOR_IDS,
  findById,
  type AvatarId,
  type FrameId,
  type MotivatorId,
} from './catalog';
import { NICKNAME_MAX, SLOGAN_MAX } from './env';

export type ProfileInput = {
  avatarId: AvatarId;
  frameId: FrameId;
  frameWidth: number;
  frameRadius: number;
  frameColor: string;
  bgColor: string;
  nickname: string;
  slogan: string;
};

export type MotivatorScore = {
  id: MotivatorId;
  probability: number;
};

export type WeightedLabel = {
  label: string;
  probability: number;
};

export type ProfileResult = {
  motivators: MotivatorScore[];
  mechanics: WeightedLabel[];
  genres: WeightedLabel[];
  cohortPortrait?: string;
  uxRecommendation?: string;
  archetype?: string;
  hooks?: string[];
  rationale?: string;
};

export type ParseOk<T> = { ok: true; value: T };
export type ParseErr = { ok: false; detail: string };

const HEX_RE = /^#([0-9a-fA-F]{6})$/;

export function parseProfileInput(raw: unknown): ParseOk<ProfileInput> | ParseErr {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, detail: 'body_must_be_object' };
  }

  const body = raw as Record<string, unknown>;
  const avatarId = asString(body.avatarId);
  const frameId = asString(body.frameId);
  const frameWidth = asInt(body.frameWidth, FRAME_WIDTH_MIN, FRAME_WIDTH_MAX);
  const frameRadius = asInt(body.frameRadius, FRAME_RADIUS_MIN, FRAME_RADIUS_MAX);
  const frameColor = normalizeHex(body.frameColor ?? body.frameColorHex);
  const bgColor = normalizeHex(body.bgColor ?? body.bgColorHex);
  const nickname = asString(body.nickname)?.trim() ?? '';
  const slogan = asString(body.slogan)?.trim() ?? '';

  if (!avatarId || !findById(AVATARS, avatarId)) {
    return { ok: false, detail: 'invalid_avatar' };
  }
  if (!frameId || !findById(FRAMES, frameId)) {
    return { ok: false, detail: 'invalid_frame' };
  }
  if (frameWidth == null) {
    return { ok: false, detail: 'invalid_frame_width' };
  }
  if (frameRadius == null) {
    return { ok: false, detail: 'invalid_frame_radius' };
  }
  if (!frameColor) {
    return { ok: false, detail: 'invalid_frame_color' };
  }
  if (!bgColor) {
    return { ok: false, detail: 'invalid_bg_color' };
  }
  if (!nickname || nickname.length > NICKNAME_MAX) {
    return { ok: false, detail: 'invalid_nickname' };
  }
  if (!/^[\p{L}\p{N}_\-.\s]+$/u.test(nickname)) {
    return { ok: false, detail: 'invalid_nickname_chars' };
  }
  if (!slogan || slogan.length > SLOGAN_MAX) {
    return { ok: false, detail: 'invalid_slogan' };
  }

  return {
    ok: true,
    value: {
      avatarId: avatarId as AvatarId,
      frameId: frameId as FrameId,
      frameWidth,
      frameRadius,
      frameColor,
      bgColor,
      nickname,
      slogan,
    },
  };
}

export function buildPrompt(input: ProfileInput): string {
  const avatar = findById(AVATARS, input.avatarId)!;
  const frame = findById(FRAMES, input.frameId)!;

  return [
    'Infer a player motivational profile from avatar customization choices.',
    'Return a single JSON object only. No markdown fences.',
    '',
    `The player chose an avatar with these visual traits: ${avatar.vibe}.`,
    `Nickname: ${input.nickname}`,
    `Slogan: ${input.slogan}`,
    `Frame shape: ${frame.label} — ${frame.vibe}`,
    `Frame width: ${input.frameWidth}px`,
    `Frame corner radius: ${input.frameRadius}%`,
    `Frame color: ${input.frameColor}`,
    `Background color: ${input.bgColor}`,
    '',
    `motivators: exactly the 10 ids [${MOTIVATOR_IDS.join(', ')}] each with probability 0..1 as degree of manifestation (not a share that must sum to 1); sort highest first.`,
    'mechanics: 4 to 6 game-mechanic recommendations as {label, probability}; probability 0..1 is fit strength; sort highest first.',
    'genres: 3 to 5 game-genre recommendations as {label, probability}; probability 0..1 is fit strength; sort highest first.',
    'cohortPortrait: 1-2 sentence psychological cohort portrait in English.',
    'uxRecommendation: one concrete UX recommendation in English (e.g. surface inventory, ranking, or the top mechanic first).',
    'archetype: short 2-4 word player archetype title in English.',
    'hooks: 2 to 3 short product hooks / retention ideas in English.',
    'rationale: one short sentence about the playstyle lean in English. Do not repeat nickname, avatar id, or frame id.',
  ].join('\n');
}

export function normalizeProfile(raw: unknown): ProfileResult | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as Record<string, unknown>;

  const motivatorsRaw = Array.isArray(data.motivators) ? data.motivators : null;
  const mechanicsRaw = Array.isArray(data.mechanics) ? data.mechanics : null;
  const genresRaw = Array.isArray(data.genres) ? data.genres : null;
  if (!motivatorsRaw || !mechanicsRaw || !genresRaw) return null;

  const motivators: MotivatorScore[] = [];
  for (const item of motivatorsRaw) {
    if (!item || typeof item !== 'object') continue;
    const row = item as Record<string, unknown>;
    const id = asString(row.id);
    const probability = asProbability(row.probability);
    if (!id || !MOTIVATOR_IDS.includes(id as MotivatorId) || probability == null) continue;
    motivators.push({
      id: id as MotivatorId,
      probability,
    });
  }

  const mechanics = normalizeWeightedLabels(mechanicsRaw, 8);
  const genres = normalizeWeightedLabels(genresRaw, 8);

  if (motivators.length < 1 || mechanics.length < 1 || genres.length < 1) return null;

  motivators.sort((a, b) => b.probability - a.probability);

  const cohortPortrait = optionalText(data.cohortPortrait, 480);
  const uxRecommendation = optionalText(data.uxRecommendation, 320);
  const archetype = optionalText(data.archetype, 64);
  const rationale = optionalText(data.rationale, 280);

  const hooksRaw = Array.isArray(data.hooks) ? data.hooks : [];
  const hooks = hooksRaw
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean)
    .slice(0, 4);

  return {
    motivators,
    mechanics,
    genres,
    cohortPortrait,
    uxRecommendation,
    archetype,
    hooks: hooks.length > 0 ? hooks : undefined,
    rationale,
  };
}

function normalizeWeightedLabels(raw: unknown[], max: number): WeightedLabel[] {
  const items: WeightedLabel[] = [];
  for (const item of raw) {
    if (typeof item === 'string') {
      const label = item.trim();
      if (!label) continue;
      items.push({ label: label.slice(0, 48), probability: 0 });
      continue;
    }
    if (!item || typeof item !== 'object') continue;
    const row = item as Record<string, unknown>;
    const label = (asString(row.label) ?? asString(row.id) ?? '').trim();
    const probability = asProbability(row.probability);
    if (!label || probability == null) continue;
    items.push({ label: label.slice(0, 48), probability });
  }

  const withScore = items.filter((item) => item.probability > 0);
  const ranked = (withScore.length > 0 ? withScore : items)
    .sort((a, b) => b.probability - a.probability)
    .slice(0, max);

  if (ranked.every((item) => item.probability === 0) && ranked.length > 0) {
    const even = Math.round((1 / ranked.length) * 1000) / 1000;
    return ranked.map((item) => ({ ...item, probability: even }));
  }

  return ranked;
}

function optionalText(value: unknown, max: number): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  return value.trim().slice(0, max);
}

function normalizeHex(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!HEX_RE.test(trimmed)) return undefined;
  return trimmed.toUpperCase();
}

function asString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

function asProbability(value: unknown): number | undefined {
  const num = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
  if (!Number.isFinite(num)) return undefined;
  if (num > 1 && num <= 100) return clamp01(num / 100);
  return clamp01(num);
}

function asInt(value: unknown, min: number, max: number): number | undefined {
  const num = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
  if (!Number.isFinite(num)) return undefined;
  const rounded = Math.round(num);
  if (rounded < min || rounded > max) return undefined;
  return rounded;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}
