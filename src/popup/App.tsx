import { useCallback, useEffect, useState } from "react";
import { sendRuntimeMessage } from "../shared/runtime";
import { DEFAULT_SETTINGS, type MarkMateSettings } from "../shared/types";

type Status = {
  kind: "info" | "success" | "error";
  text: string;
};

export default function App() {
  const [settings, setSettings] = useState<MarkMateSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<Status>({
    kind: "info",
    text: "正在读取设置..."
  });

  const loadSettings = useCallback(async () => {
    setLoading(true);
    const response = await sendRuntimeMessage({ type: "MM_GET_SETTINGS" });
    if (response.ok && response.settings) {
      setSettings(response.settings);
      setStatus({ kind: "success", text: "设置加载完成。" });
    } else {
      setStatus({
        kind: "error",
        text: response.ok ? "未收到有效设置。" : response.error
      });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const onToggleEnabled = useCallback(async () => {
    const nextEnabled = !settings.enabled;
    setSettings((current) => ({ ...current, enabled: nextEnabled }));

    const response = await sendRuntimeMessage({
      type: "MM_UPDATE_SETTINGS",
      payload: { enabled: nextEnabled }
    });

    if (response.ok && response.settings) {
      setSettings(response.settings);
      setStatus({ kind: "success", text: "启用状态已更新。" });
      return;
    }

    setSettings((current) => ({ ...current, enabled: !nextEnabled }));
    setStatus({
      kind: "error",
      text: response.ok ? "更新失败。" : response.error
    });
  }, [settings.enabled]);

  const onSendHello = useCallback(async () => {
    const response = await sendRuntimeMessage({
      type: "MM_SEND_HELLO_TO_ACTIVE_TAB"
    });
    if (response.ok) {
      setStatus({
        kind: "success",
        text: response.info ?? "消息已发送。"
      });
      return;
    }
    setStatus({ kind: "error", text: response.error });
  }, []);

  const onOpenOptions = useCallback(() => {
    void chrome.runtime.openOptionsPage();
  }, []);

  return (
    <main className="container">
      <h1>MarkMate</h1>
      <p className="subtitle">Hello World 模板已启用</p>

      <label className="switch-row">
        <input
          type="checkbox"
          checked={settings.enabled}
          onChange={onToggleEnabled}
          disabled={loading}
        />
        <span>启用插件</span>
      </label>

      <div className="card">
        <p>问候语：{settings.greeting}</p>
        <p>显示时间：{settings.includeTimestamp ? "开启" : "关闭"}</p>
      </div>

      <div className="actions">
        <button type="button" onClick={onSendHello} disabled={loading || !settings.enabled}>
          向当前页面发送 Hello
        </button>
        <button type="button" className="ghost" onClick={onOpenOptions}>
          打开设置页
        </button>
      </div>

      <p className={`status ${status.kind}`}>{status.text}</p>
    </main>
  );
}
