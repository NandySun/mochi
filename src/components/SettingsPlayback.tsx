import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { THEME_LIST } from "../themes/oscThemes";
import { sectionTitle, label } from "../styles/settings";

export default function SettingsPlayback() {
  // ── OSC theme ──────────────────────────────────────────────────────────────
  const [currentTheme, setCurrentTheme] = useState(
    () => localStorage.getItem("mochi_osc_theme") ?? "mochi"
  );

  const selectTheme = (id: string) => {
    setCurrentTheme(id);
    localStorage.setItem("mochi_osc_theme", id);
    window.dispatchEvent(new Event("mochi-theme-changed"));
  };

  // ── External player ────────────────────────────────────────────────────────
  // Single path config. Empty / unset means the feature is dormant
  // (per-episode ↗ button is hidden in the series detail view).
  const [externalPlayerPath, setExternalPlayerPath] = useState<string>("");
  const [pathLoaded, setPathLoaded] = useState(false);

  useEffect(() => {
    invoke<string | null>("get_external_player_path")
      .then((p) => {
        setExternalPlayerPath(p ?? "");
        setPathLoaded(true);
      })
      .catch(() => setPathLoaded(true));
  }, []);

  const handleBrowsePlayer = async () => {
    const { open } = await import("@tauri-apps/plugin-dialog");
    const selected = await open({
      multiple: false,
      title: "选择外部播放器",
      filters: [
        { name: "可执行文件", extensions: ["exe"] },
        { name: "所有文件", extensions: ["*"] },
      ],
    });
    if (typeof selected === "string" && selected.length > 0) {
      setExternalPlayerPath(selected);
      try {
        await invoke("set_external_player_path", { path: selected });
      } catch (err) {
        alert(`保存外部播放器路径失败：${String(err)}`);
      }
    }
  };

  const handleClearPlayer = async () => {
    setExternalPlayerPath("");
    try {
      await invoke("set_external_player_path", { path: null });
    } catch (err) {
      alert(`清除外部播放器路径失败：${String(err)}`);
    }
  };

  return (
    <>
      <h2 style={sectionTitle}>播放</h2>

      {/* ── OSC Theme ──────────────────────────────────────────────── */}
      <label style={label}>播放器主题</label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 28 }}>
        {THEME_LIST.map((t) => {
          const isActive = currentTheme === t.id;
          return (
            <button
              key={t.id}
              onClick={() => selectTheme(t.id)}
              style={{
                padding: "12px 16px",
                borderRadius: 10,
                border: isActive ? `1.5px solid ${t.accent}` : "1px solid var(--color-surface)",
                background: isActive ? "var(--color-surface-elevated)" : "transparent",
                color: isActive ? t.accent : "var(--color-text-muted)",
                cursor: "pointer",
                minWidth: 100,
                textAlign: "center" as const,
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{t.name}</div>
              <div style={{ fontSize: 10, opacity: 0.6 }}>{t.description}</div>
            </button>
          );
        })}
      </div>

      {/* ── External player ──────────────────────────────────────────
           Single-path config. mochi calls the executable with the
           episode's file path; progress stays inside the user's
           own player (mpv / PotPlayer / IINA). */}
      <label style={label}>外部播放器</label>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 6,
        }}
      >
        <input
          type="text"
          value={externalPlayerPath}
          readOnly
          placeholder={pathLoaded ? "未配置" : "加载中…"}
          style={{
            flex: 1,
            minWidth: 0,
            padding: "8px 12px",
            borderRadius: 6,
            border: "1px solid var(--color-surface)",
            background: "var(--color-surface-elevated)",
            color: externalPlayerPath ? "var(--color-text)" : "var(--color-text-muted)",
            fontSize: 12,
            fontFamily: "var(--font-mono)",
            outline: "none",
          }}
        />
        <button
          onClick={handleBrowsePlayer}
          style={{
            padding: "8px 14px",
            borderRadius: 6,
            border: "1px solid var(--color-surface)",
            background: "transparent",
            color: "var(--color-text-secondary)",
            fontSize: 12,
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "var(--color-surface-elevated)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
        >
          浏览…
        </button>
        {externalPlayerPath && (
          <button
            onClick={handleClearPlayer}
            style={{
              padding: "8px 12px",
              borderRadius: 6,
              border: "1px solid var(--color-surface)",
              background: "transparent",
              color: "var(--color-text-muted)",
              fontSize: 12,
              cursor: "pointer",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "var(--color-surface-elevated)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            清除
          </button>
        )}
      </div>
      <div
        style={{
          fontSize: 11,
          color: "var(--color-text-muted)",
          lineHeight: 1.5,
          marginBottom: 28,
        }}
      >
        配置后，详情页剧集卡 hover 时会出现「↗」小按钮，一键跳到你自己的播放器（mpv / PotPlayer / IINA 等）。mochi 不传播放进度，由你的播放器自己记忆。
      </div>
    </>
  );
}
