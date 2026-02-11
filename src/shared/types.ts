export const SETTINGS_STORAGE_KEY = "markmate.settings";

export type MarkMateSettings = {
  enabled: boolean;
  greeting: string;
  includeTimestamp: boolean;
};

export const DEFAULT_SETTINGS: MarkMateSettings = {
  enabled: true,
  greeting: "Hello from MarkMate",
  includeTimestamp: true
};

export type RuntimeMessage =
  | { type: "MM_GET_SETTINGS" }
  | { type: "MM_UPDATE_SETTINGS"; payload: Partial<MarkMateSettings> }
  | { type: "MM_RESET_SETTINGS" }
  | { type: "MM_SEND_HELLO_TO_ACTIVE_TAB" };

export type RuntimeResponse =
  | {
      ok: true;
      settings?: MarkMateSettings;
      delivered?: boolean;
      info?: string;
    }
  | {
      ok: false;
      error: string;
    };

export type ContentMessage = {
  type: "MM_CONTENT_SHOW_HELLO";
  payload: {
    text: string;
    includeTimestamp: boolean;
  };
};

export type ContentResponse =
  | { ok: true }
  | { ok: false; error: string };

const runtimeMessageTypes = new Set<RuntimeMessage["type"]>([
  "MM_GET_SETTINGS",
  "MM_UPDATE_SETTINGS",
  "MM_RESET_SETTINGS",
  "MM_SEND_HELLO_TO_ACTIVE_TAB"
]);

export function isRuntimeMessage(value: unknown): value is RuntimeMessage {
  if (!value || typeof value !== "object") {
    return false;
  }
  const type = (value as { type?: unknown }).type;
  return (
    typeof type === "string" &&
    runtimeMessageTypes.has(type as RuntimeMessage["type"])
  );
}

export function isContentMessage(value: unknown): value is ContentMessage {
  if (!value || typeof value !== "object") {
    return false;
  }
  return (value as { type?: unknown }).type === "MM_CONTENT_SHOW_HELLO";
}
