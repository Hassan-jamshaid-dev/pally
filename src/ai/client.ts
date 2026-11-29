import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { getDeviceInfo } from '@/android/device';
import { SCREEN_CONTEXT_NONE } from '@/android/screenContext';
import { redactSecrets } from '@/safety/rules';
import { parseGuidance, type GuidanceRequest, type GuidanceResponse } from './schema';

export type AiErrorKind = 'offline' | 'timeout' | 'not_configured' | 'rate_limited' | 'bad_answer' | 'server';
export class AiError extends Error {
  constructor(public kind: AiErrorKind, message: string) {
    super(message);
  }
}

/** Public helper URL used when Settings has no override and EXPO_PUBLIC_PALLY_API_URL is unset. */
export const DEFAULT_HELPER_API_URL = 'https://associations-maria-distant-called.trycloudflare.com';

const FRIENDLY: Record<AiErrorKind, string> = {
  offline:
    "Can't reach Pally's helper — open Settings and paste the helper address (https://…trycloudflare.com), or reinstall the latest APK. The computer must stay on with the helper running.",
  timeout: 'That is taking longer than usual. Please try again in a moment.',
  not_configured:
    "Pally's helper service is not set up yet. Ask whoever installed Pally to add an OpenAI key on the computer, then restart npm run dev.",
  rate_limited: 'Lots of people are asking right now. Please wait a minute and try again.',
  bad_answer: "I couldn't put together a good answer. Please try asking in different words.",
  server: 'Something went wrong on my side. Please try again.',
};
export const friendlyAiError = (e: unknown): string =>
  e instanceof AiError ? FRIENDLY[e.kind] : FRIENDLY.server;

const HELPER_URL_KEY = 'pally.helperApiUrl.v1';
/** In-memory cache of the Settings-saved helper URL (null = none saved). */
let savedHelperUrl: string | null = null;

function normalizeHelperUrl(raw?: string | null): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  return trimmed.replace(/\/$/, '');
}

/** Load the Settings-saved helper URL from AsyncStorage into memory. Call once at app start. */
export async function loadHelperApiUrl(): Promise<string | null> {
  try {
    savedHelperUrl = normalizeHelperUrl(await AsyncStorage.getItem(HELPER_URL_KEY));
  } catch {
    savedHelperUrl = null;
  }
  return savedHelperUrl;
}

/** Persist a helper URL from Settings (or clear it). Takes effect immediately for new requests. */
export async function setHelperApiUrl(url: string | null): Promise<string | null> {
  const next = normalizeHelperUrl(url);
  savedHelperUrl = next;
  try {
    if (next) await AsyncStorage.setItem(HELPER_URL_KEY, next);
    else await AsyncStorage.removeItem(HELPER_URL_KEY);
  } catch {
    // Keep the in-memory value so this session still works.
  }
  return next;
}

export function getSavedHelperApiUrl(): string | null {
  return savedHelperUrl;
}

function hostFromUri(uri?: string | null): string | null {
  if (!uri) return null;
  // "192.168.1.5:8081" or "exp://192.168.1.5:8081" or "http://..."
  const cleaned = uri.replace(/^[a-z]+:\/\//i, '').split('/')[0];
  const host = cleaned.split(':')[0]?.trim();
  if (!host || host === 'localhost' || host === '127.0.0.1') return null;
  return host;
}

/**
 * The proxy URL is public config, never a secret. The OpenAI key lives only on the server.
 * Resolution order: Settings → EXPO_PUBLIC env → Expo host (LAN) → baked public tunnel → Android emulator → localhost.
 */
export function getApiBaseUrl(): string {
  if (savedHelperUrl) return savedHelperUrl;

  const explicit = process.env.EXPO_PUBLIC_PALLY_API_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, '');

  const expoConfig = Constants.expoConfig as { hostUri?: string } | null;
  const legacy = Constants as unknown as {
    manifest?: { debuggerHost?: string; hostUri?: string };
    manifest2?: { extra?: { expoClient?: { hostUri?: string }; expoGo?: { debuggerHost?: string } } };
  };

  const candidates = [
    expoConfig?.hostUri,
    legacy.manifest2?.extra?.expoGo?.debuggerHost,
    legacy.manifest2?.extra?.expoClient?.hostUri,
    legacy.manifest?.debuggerHost,
    legacy.manifest?.hostUri,
    Constants.linkingUri,
  ];

  for (const c of candidates) {
    const host = hostFromUri(c);
    if (host) return `http://${host}:8787`;
  }

  // Release APKs have no Metro host — use the public tunnel so phones work off LAN.
  if (DEFAULT_HELPER_API_URL) return DEFAULT_HELPER_API_URL.replace(/\/$/, '');

  if (Platform.OS === 'android') return 'http://10.0.2.2:8787';
  return 'http://localhost:8787';
}

const TIMEOUT_MS = 30000;
let inFlight: { key: string; promise: Promise<GuidanceResponse> } | null = null;

export type AskOptions = Pick<GuidanceRequest, 'mode' | 'activeTask' | 'clarification'>;

export function newRequestId(): string {
  return `req_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

/** Ask the proxy. Identical in-flight calls for the same utterance share one request. */
export function askPally(utterance: string, opts: AskOptions = { mode: 'new_task' }): Promise<GuidanceResponse> {
  const key = `${opts.mode}|${utterance}|${opts.clarification?.reason ?? ''}|${opts.activeTask?.currentStepId ?? ''}`;
  if (inFlight?.key === key) return inFlight.promise;
  const promise = doAsk(utterance, opts).finally(() => {
    if (inFlight?.promise === promise) inFlight = null;
  });
  inFlight = { key, promise };
  return promise;
}

async function doAsk(utterance: string, opts: AskOptions): Promise<GuidanceResponse> {
  const requestId = newRequestId();
  const body: GuidanceRequest = {
    requestId,
    locale: 'en-US',
    userUtterance: redactSecrets(utterance).slice(0, 600),
    mode: opts.mode,
    device: getDeviceInfo(),
    screenContext: SCREEN_CONTEXT_NONE,
    activeTask: opts.activeTask ?? null,
    clarification: opts.clarification ?? null,
  };

  const base = getApiBaseUrl();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(`${base}/api/guidance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (e) {
    throw new AiError((e as Error)?.name === 'AbortError' ? 'timeout' : 'offline', 'Network request failed');
  } finally {
    clearTimeout(timer);
  }

  if (res.status === 429) throw new AiError('rate_limited', 'Rate limited');
  if (res.status === 503) throw new AiError('not_configured', 'Server has no OpenAI key');
  if (!res.ok) throw new AiError('server', `Server returned ${res.status}`);

  let json: unknown;
  try {
    json = await res.json();
  } catch {
    throw new AiError('bad_answer', 'Not JSON');
  }
  const parsed = parseGuidance(json, requestId);
  if (!parsed.ok) throw new AiError('bad_answer', parsed.error);
  return parsed.value;
}

/** Lightweight reachability check for Settings / Ask error UI. */
export async function pingHelper(timeoutMs = 4000): Promise<{ ok: boolean; configured?: boolean; base: string }> {
  const base = getApiBaseUrl();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${base}/health`, { signal: controller.signal });
    if (!res.ok) return { ok: false, base };
    const data = (await res.json()) as { configured?: boolean };
    return { ok: true, configured: Boolean(data.configured), base };
  } catch {
    return { ok: false, base };
  } finally {
    clearTimeout(timer);
  }
}
