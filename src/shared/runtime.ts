import type { RuntimeMessage, RuntimeResponse } from "./types";

function toErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return "Unknown runtime error.";
}

export async function sendRuntimeMessage(
  message: RuntimeMessage
): Promise<RuntimeResponse> {
  try {
    const response = (await chrome.runtime.sendMessage(message)) as
      | RuntimeResponse
      | undefined;
    if (!response) {
      return { ok: false, error: "Background 没有返回结果。" };
    }
    return response;
  } catch (error) {
    return { ok: false, error: toErrorMessage(error) };
  }
}
