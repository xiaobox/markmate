const TOAST_ID = "__markmate_hello_toast";
const SETTINGS_STORAGE_KEY = "markmate.settings";
const DEFAULT_SETTINGS = {
  enabled: true,
  greeting: "Hello from MarkMate",
  includeTimestamp: true
};

type MarkMateSettings = {
  enabled: boolean;
  greeting: string;
  includeTimestamp: boolean;
};

type ContentMessage = {
  type: "MM_CONTENT_SHOW_HELLO";
  payload: {
    text: string;
    includeTimestamp: boolean;
  };
};

type ContentResponse =
  | { ok: true }
  | { ok: false; error: string };

let settings: MarkMateSettings = DEFAULT_SETTINGS;
let hideTimer: number | undefined;

function normalizeSettings(
  raw: Partial<MarkMateSettings> | undefined
): MarkMateSettings {
  const greeting =
    typeof raw?.greeting === "string" && raw.greeting.trim().length > 0
      ? raw.greeting.trim()
      : DEFAULT_SETTINGS.greeting;

  return {
    enabled: typeof raw?.enabled === "boolean" ? raw.enabled : DEFAULT_SETTINGS.enabled,
    greeting,
    includeTimestamp:
      typeof raw?.includeTimestamp === "boolean"
        ? raw.includeTimestamp
        : DEFAULT_SETTINGS.includeTimestamp
  };
}

function isContentMessage(value: unknown): value is ContentMessage {
  if (!value || typeof value !== "object") {
    return false;
  }
  return (value as { type?: unknown }).type === "MM_CONTENT_SHOW_HELLO";
}

function formatMessage(text: string, includeTimestamp: boolean): string {
  if (!includeTimestamp) {
    return text;
  }
  const time = new Date().toLocaleTimeString("zh-CN", { hour12: false });
  return `${text} (${time})`;
}

function getToastElement(): HTMLDivElement {
  const existing = document.getElementById(TOAST_ID);
  if (existing instanceof HTMLDivElement) {
    return existing;
  }

  const toast = document.createElement("div");
  toast.id = TOAST_ID;
  toast.style.position = "fixed";
  toast.style.right = "20px";
  toast.style.bottom = "20px";
  toast.style.zIndex = "2147483647";
  toast.style.maxWidth = "320px";
  toast.style.padding = "10px 14px";
  toast.style.borderRadius = "12px";
  toast.style.fontSize = "13px";
  toast.style.fontFamily = '"Avenir Next", "PingFang SC", "Segoe UI", sans-serif';
  toast.style.background = "rgba(15, 23, 42, 0.92)";
  toast.style.color = "#f8fafc";
  toast.style.boxShadow = "0 8px 30px rgba(2, 6, 23, 0.35)";
  toast.style.opacity = "0";
  toast.style.transform = "translateY(10px)";
  toast.style.transition = "opacity 180ms ease, transform 180ms ease";
  toast.style.pointerEvents = "none";

  document.documentElement.appendChild(toast);
  return toast;
}

function showToast(message: string): void {
  const toast = getToastElement();
  toast.textContent = message;
  toast.style.opacity = "1";
  toast.style.transform = "translateY(0)";

  if (hideTimer) {
    window.clearTimeout(hideTimer);
  }

  hideTimer = window.setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(10px)";
  }, 2200);
}

async function bootstrap(): Promise<void> {
  const data = (await chrome.storage.local.get(SETTINGS_STORAGE_KEY)) as Record<
    string,
    unknown
  >;
  const raw = data[SETTINGS_STORAGE_KEY] as Partial<MarkMateSettings> | undefined;
  settings = normalizeSettings(raw);
}

void bootstrap();

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "local" || !(SETTINGS_STORAGE_KEY in changes)) {
    return;
  }
  const updated = changes[SETTINGS_STORAGE_KEY]?.newValue as
    | Partial<MarkMateSettings>
    | undefined;
  settings = normalizeSettings(updated);
});

chrome.runtime.onMessage.addListener((message: unknown, _sender, sendResponse) => {
  if (!isContentMessage(message)) {
    return;
  }

  if (!settings.enabled) {
    sendResponse({ ok: false, error: "插件当前处于关闭状态。" } satisfies ContentResponse);
    return;
  }

  const content = formatMessage(
    message.payload.text,
    message.payload.includeTimestamp
  );
  showToast(content);
  sendResponse({ ok: true } satisfies ContentResponse);
});
