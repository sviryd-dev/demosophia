import type { ProfileInput, ProfileResult, WeightedLabel } from './profile';

export const MOCK_MODEL = 'mock/sophia-profile';

const MALE_MECHANICS = [
  'ranked ladder',
  'combo combat',
  'prestige tracks',
  'duels',
  'season milestones',
  'daily login',
  'cosmetic unlocks',
];
const FEMALE_MECHANICS = [
  'fashion cosmetics',
  'social hubs',
  'photo mode',
  'event drops',
  'crew challenges',
  'style loadouts',
  'collection sets',
];
const MALE_GENRES = ['competitive racing', 'arena PvP', 'action sports', 'live service'];
const FEMALE_GENRES = ['fashion RPG', 'lifestyle sim', 'party adventure', 'narrative racing'];
const MALE_ARCHETYPES = ['Rank hunter', 'Street enforcer', 'Tempo captain', 'Chill racer'];
const FEMALE_ARCHETYPES = ['Style icon', 'Crew magnet', 'Event queen', 'Midnight curator'];
const MALE_HOOKS = [
  'Visible ladder climbs after every match',
  'Weekly rival rematches',
  'Prestige frames for win streaks',
  'Short sessions with soft daily goals',
];
const FEMALE_HOOKS = [
  'Crew fashion challenges with shared rewards',
  'Hub photo spots after events',
  'Limited drops tied to social play',
  'Collection boards for signature sets',
];

export function buildMockProfile(input: ProfileInput): ProfileResult {
  const seed = hashSeed(
    [
      input.avatarId,
      input.frameId,
      input.frameWidth,
      input.frameRadius,
      input.frameColor,
      input.bgColor,
      input.nickname,
      input.slogan,
    ].join('|')
  );

  const motivatorPool = [
    'achievement',
    'competition',
    'exploration',
    'social',
    'collection',
    'immersion',
    'creativity',
    'mastery',
    'progression',
    'expression',
  ] as const;

  const motivators = motivatorPool
    .map((id, index) => {
      const raw = ((seed >> (index * 3)) & 15) / 15;
      return {
        id,
        probability: Math.round((0.28 + raw * 0.62) * 1000) / 1000,
      };
    })
    .sort((a, b) => b.probability - a.probability);

  const female = input.avatarId.startsWith('w');
  const mechanics = weightLabels(pickRotate(female ? FEMALE_MECHANICS : MALE_MECHANICS, seed, 5), seed);
  const genres = weightLabels(
    pickRotate(female ? FEMALE_GENRES : MALE_GENRES, seed >>> 2, 3),
    seed >>> 5
  );
  const archetypes = female ? FEMALE_ARCHETYPES : MALE_ARCHETYPES;
  const hooks = pickRotate(female ? FEMALE_HOOKS : MALE_HOOKS, seed >>> 4, 3);
  const top = motivators[0]?.id ?? 'expression';

  return {
    motivators,
    mechanics,
    genres,
    cohortPortrait: `Players who pick this look lean into ${top}, pairing identity signaling with ${genres[0]?.label ?? 'live service'} loops.`,
    uxRecommendation: `Lead with ${mechanics[0]?.label ?? 'the top mechanic'} on the home screen so the strongest motive is visible first.`,
    archetype: archetypes[seed % archetypes.length],
    hooks,
    rationale: `Profile leans toward ${top}, echoing “${input.slogan}”.`,
  };
}

function weightLabels(labels: string[], seed: number): WeightedLabel[] {
  if (labels.length === 0) return [];
  return labels
    .map((label, index) => {
      const raw = ((seed >> (index * 2)) & 15) / 15;
      return {
        label,
        probability: Math.round((0.35 + raw * 0.55 - index * 0.04) * 1000) / 1000,
      };
    })
    .map((item) => ({
      ...item,
      probability: Math.min(1, Math.max(0.12, item.probability)),
    }))
    .sort((a, b) => b.probability - a.probability);
}

function pickRotate(list: string[], seed: number, count: number): string[] {
  const clean = list.filter((item) => typeof item === 'string' && item.length > 0);
  if (clean.length === 0) return [];
  const start = seed % clean.length;
  const out: string[] = [];
  for (let i = 0; i < Math.min(count, clean.length); i += 1) {
    const index = (start + i) % clean.length;
    out.push(clean[index]);
  }
  return out;
}

function hashSeed(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
