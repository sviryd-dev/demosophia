import type { ApiError, CatalogResponse, ProfileInput, ProfileResponse } from './types';

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const MOCK_MIN_MS = 2400;

function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

export async function fetchCatalog(): Promise<CatalogResponse> {
  const res = await fetch(apiUrl('/api/catalog'));
  const data = (await res.json()) as CatalogResponse | ApiError;
  if (!res.ok || !('success' in data) || !data.success) {
    throw new Error(formatError(data));
  }
  return data;
}

export async function submitProfile(input: ProfileInput): Promise<ProfileResponse> {
  const path = USE_MOCK ? '/api/profile/mock' : '/api/profile';
  const started = Date.now();
  const res = await fetch(apiUrl(path), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = (await res.json()) as ProfileResponse | ApiError;
  if (!res.ok || !('success' in data) || !data.success) {
    throw new Error(formatError(data));
  }
  if (USE_MOCK) {
    const wait = MOCK_MIN_MS - (Date.now() - started);
    if (wait > 0) await new Promise((resolve) => window.setTimeout(resolve, wait));
  }
  return data;
}

export function formatError(data: unknown): string {
  if (!data || typeof data !== 'object') return 'unknown_error';
  const err = data as ApiError;
  return err.error?.message || err.error?.code || 'unknown_error';
}
