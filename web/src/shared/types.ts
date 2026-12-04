export type Avatar = {
  id: string;
  label: string;
  vibe: string;
  image: string;
};

export type Frame = {
  id: string;
  label: string;
  vibe: string;
};

export type CatalogDefaults = {
  frameId: string;
  frameWidth: number;
  frameRadius: number;
  frameColor: string;
  bgColor: string;
};

export type CatalogResponse = {
  success: true;
  avatars: Avatar[];
  frames: Frame[];
  defaults: CatalogDefaults;
};

export type MotivatorScore = {
  id: string;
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

export type ProfileInput = {
  avatarId: string;
  frameId: string;
  frameWidth: number;
  frameRadius: number;
  frameColor: string;
  bgColor: string;
  nickname: string;
  slogan: string;
};

export type ProfileResponse = {
  success: true;
  model: string;
  mock: boolean;
  input: ProfileInput;
  profile: ProfileResult;
};

export type ApiError = {
  success?: false;
  error?: {
    code?: string;
    message?: string;
  };
};

export type AvatarGender = 'm' | 'w';

export type WizardState = {
  step: number;
  avatarGender: AvatarGender | null;
  avatarId: string;
  avatarIdByGender: Record<AvatarGender, string>;
  frameId: string;
  frameWidth: number;
  frameRadius: number;
  frameColor: string;
  bgColor: string;
  nickname: string;
  slogan: string;
};
