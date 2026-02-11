import {
  DEFAULT_SETTINGS,
  SETTINGS_STORAGE_KEY,
  type MarkMateSettings
} from "./types";

function normalizeGreeting(value: unknown): string {
  if (typeof value !== "string") {
    return DEFAULT_SETTINGS.greeting;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : DEFAULT_SETTINGS.greeting;
}

export function normalizeSettings(
  raw: Partial<MarkMateSettings> | undefined
): MarkMateSettings {
  return {
    enabled: typeof raw?.enabled === "boolean" ? raw.enabled : DEFAULT_SETTINGS.enabled,
    greeting: normalizeGreeting(raw?.greeting),
    includeTimestamp:
      typeof raw?.includeTimestamp === "boolean"
        ? raw.includeTimestamp
        : DEFAULT_SETTINGS.includeTimestamp
  };
}

export async function getSettings(): Promise<MarkMateSettings> {
  const data = (await chrome.storage.local.get(SETTINGS_STORAGE_KEY)) as Record<
    string,
    unknown
  >;
  const raw = data[SETTINGS_STORAGE_KEY] as Partial<MarkMateSettings> | undefined;
  return normalizeSettings(raw);
}

export async function setSettings(
  partial: Partial<MarkMateSettings>
): Promise<MarkMateSettings> {
  const current = await getSettings();
  const next = normalizeSettings({ ...current, ...partial });
  await chrome.storage.local.set({ [SETTINGS_STORAGE_KEY]: next });
  return next;
}

export async function resetSettings(): Promise<MarkMateSettings> {
  await chrome.storage.local.set({ [SETTINGS_STORAGE_KEY]: DEFAULT_SETTINGS });
  return DEFAULT_SETTINGS;
}

export async function ensureSettings(): Promise<MarkMateSettings> {
  const settings = await getSettings();
  await chrome.storage.local.set({ [SETTINGS_STORAGE_KEY]: settings });
  return settings;
}
