import { useCallback, useEffect, useState } from "react";
import { sendRuntimeMessage } from "../shared/runtime";
import { DEFAULT_SETTINGS, type MarkMateSettings } from "../shared/types";

type Notice = {
  kind: "info" | "success" | "error";
  text: string;
};

export default function App() {
  const [settings, setSettings] = useState<MarkMateSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<Notice>({
    kind: "info",
    text: "正在读取设置..."
  });

  const loadSettings = useCallback(async () => {
    setLoading(true);
    const response = await sendRuntimeMessage({ type: "MM_GET_SETTINGS" });
    if (response.ok && response.settings) {
      setSettings(response.settings);
      setNotice({ kind: "success", text: "设置加载完成。" });
    } else {
      setNotice({
        kind: "error",
        text: response.ok ? "设置读取失败。" : response.error
      });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const saveSettings = useCallback(async () => {
    setLoading(true);
    const response = await sendRuntimeMessage({
      type: "MM_UPDATE_SETTINGS",
      payload: settings
    });
    if (response.ok && response.settings) {
      setSettings(response.settings);
      setNotice({ kind: "success", text: response.info ?? "设置已保存。" });
    } else {
      setNotice({
        kind: "error",
        text: response.ok ? "保存失败。" : response.error
      });
    }
    setLoading(false);
  }, [settings]);

  const resetToDefault = useCallback(async () => {
    setLoading(true);
    const response = await sendRuntimeMessage({ type: "MM_RESET_SETTINGS" });
    if (response.ok && response.settings) {
      setSettings(response.settings);
      setNotice({ kind: "success", text: response.info ?? "已恢复默认设置。" });
    } else {
      setNotice({
        kind: "error",
        text: response.ok ? "重置失败。" : response.error
      });
    }
    setLoading(false);
  }, []);

  const sendHelloNow = useCallback(async () => {
    const response = await sendRuntimeMessage({
      type: "MM_SEND_HELLO_TO_ACTIVE_TAB"
    });
    if (response.ok) {
      setNotice({
        kind: "success",
        text: response.info ?? "消息发送成功。"
      });
      return;
    }
    setNotice({ kind: "error", text: response.error });
  }, []);

  return (
    <main className="page">
      <section className="panel">
        <h1>MarkMate 设置</h1>
        <p className="desc">完整模板：Options + Storage + Message Passing</p>

        <label className="field checkbox">
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={(event) =>
              setSettings((current) => ({
                ...current,
                enabled: event.target.checked
              }))
            }
            disabled={loading}
          />
          <span>启用插件</span>
        </label>

        <label className="field">
          <span>问候语</span>
          <input
            type="text"
            value={settings.greeting}
            onChange={(event) =>
              setSettings((current) => ({
                ...current,
                greeting: event.target.value
              }))
            }
            placeholder="输入发送到页面的消息"
            disabled={loading}
          />
        </label>

        <label className="field checkbox">
          <input
            type="checkbox"
            checked={settings.includeTimestamp}
            onChange={(event) =>
              setSettings((current) => ({
                ...current,
                includeTimestamp: event.target.checked
              }))
            }
            disabled={loading}
          />
          <span>消息附带当前时间</span>
        </label>

        <div className="actions">
          <button type="button" onClick={saveSettings} disabled={loading}>
            保存设置
          </button>
          <button type="button" className="ghost" onClick={resetToDefault} disabled={loading}>
            恢复默认
          </button>
          <button type="button" className="ghost" onClick={sendHelloNow} disabled={loading}>
            发送测试消息
          </button>
        </div>

        <p className={`notice ${notice.kind}`}>{notice.text}</p>
      </section>
    </main>
  );
}
