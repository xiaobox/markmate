import { ensureSettings, getSettings, resetSettings, setSettings } from "./shared/storage";
import {
  isRuntimeMessage,
  type ContentResponse,
  type RuntimeMessage,
  type RuntimeResponse
} from "./shared/types";

function toErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return "Unknown background error.";
}

async function sendHelloToActiveTab(): Promise<RuntimeResponse> {
  const settings = await getSettings();
  if (!settings.enabled) {
    return { ok: false, error: "插件已关闭，请先在设置中启用。" };
  }

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) {
    return { ok: false, error: "未找到当前活动标签页。" };
  }

  try {
    const response = (await chrome.tabs.sendMessage(tab.id, {
      type: "MM_CONTENT_SHOW_HELLO",
      payload: {
        text: settings.greeting,
        includeTimestamp: settings.includeTimestamp
      }
    })) as ContentResponse | undefined;

    if (response && !response.ok) {
      return { ok: false, error: response.error };
    }

    return { ok: true, delivered: true, info: "Hello 已发送到当前页面。" };
  } catch {
    return {
      ok: false,
      error: "当前页面无法接收消息（例如 chrome:// 页面，或页面未完成加载）。"
    };
  }
}

async function handleRuntimeMessage(
  request: RuntimeMessage
): Promise<RuntimeResponse> {
  switch (request.type) {
    case "MM_GET_SETTINGS": {
      const settings = await getSettings();
      return { ok: true, settings };
    }
    case "MM_UPDATE_SETTINGS": {
      const settings = await setSettings(request.payload);
      return { ok: true, settings, info: "设置已保存。" };
    }
    case "MM_RESET_SETTINGS": {
      const settings = await resetSettings();
      return { ok: true, settings, info: "已恢复默认设置。" };
    }
    case "MM_SEND_HELLO_TO_ACTIVE_TAB":
      return sendHelloToActiveTab();
    default:
      return { ok: false, error: "Unsupported runtime message." };
  }
}

chrome.runtime.onInstalled.addListener(() => {
  void ensureSettings().then(() => {
    console.log("MarkMate extension installed.");
  });
});

chrome.runtime.onMessage.addListener((message: unknown, _sender, sendResponse) => {
  if (!isRuntimeMessage(message)) {
    sendResponse({ ok: false, error: "Unsupported runtime message." });
    return;
  }

  void handleRuntimeMessage(message)
    .then((response) => sendResponse(response))
    .catch((error) => sendResponse({ ok: false, error: toErrorMessage(error) }));

  return true;
});
