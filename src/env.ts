export type SophiaEnv = {
  OPENROUTER_API_KEY: string;
  OPENROUTER_MODEL?: string;
  ENVIRONMENT?: string;
  ASSETS: Fetcher;
};

export const DEFAULT_MODEL = 'openrouter/free';
export const NICKNAME_MAX = 32;
export const SLOGAN_MAX = 80;
