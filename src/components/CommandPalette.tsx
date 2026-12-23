import React, { useState, useEffect } from "react";
import { ModalDialog } from "./ModalDialog";
import { Search } from "lucide-react";
import { isTauriRuntime, invokeTauri } from "../bridge";
import type { KeyboardShortcutBinding } from "../types";

export interface CommandPaletteItem {
  id: string;
  title: string;
  key: string;
  category: "Navigation" | "Playback" | "Audio/Video" | "General" | "Actions";
  action: () => void;
}

export interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onTriggerAction?: (actionId: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onTriggerAction,
}) => {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (isOpen) {
      if (isTauriRuntime()) {
        invokeTauri<KeyboardShortcutBinding[]>("load_custom_shortcuts")
          .then((data: KeyboardShortcutBinding[]) => {
            if (data.length > 0) {
              // Map the custom shortcuts to CommandPaletteItem structure
              // Assuming data is Array<{key: string, command: string, description: string}>
            }
          })
          .catch(() => {});
      }
    } else {
      setQuery("");
    }
  }, [isOpen]);

  const items: CommandPaletteItem[] = [
    { id: "next_slide", title: "Advance Slide / Cue", key: "Space", category: "Playback", action: () => {} },
    { id: "prev_slide", title: "Previous Slide", key: "ArrowLeft", category: "Playback", action: () => {} },
    { id: "blackout", title: "Black Screen Toggle (Blackout)", key: "B", category: "Playback", action: () => {} },
    { id: "clear_layers", title: "Clear All Layers", key: "C", category: "Playback", action: () => {} },
    { id: "mute_audio", title: "Mute Main Audio Output", key: "M", category: "Audio/Video", action: () => {} },
    { id: "command_palette", title: "Open Command Palette & Shortcuts", key: "Cmd/Ctrl + K", category: "General", action: () => {} },
    { id: "rehearsal_mode", title: "Toggle Rehearsal / Dry-Run Mode", key: "Cmd/Ctrl + R", category: "General", action: () => {} },
    { id: "goto_dashboard", title: "Switch to Preflight / Dashboard", key: "1", category: "Navigation", action: () => {} },
    { id: "goto_show", title: "Switch to Show Mode View", key: "2", category: "Navigation", action: () => {} },
    { id: "goto_console", title: "Switch to Audio Engineer View", key: "3", category: "Navigation", action: () => {} },
    { id: "goto_aoip", title: "Switch to AoIP Matrix View", key: "4", category: "Navigation", action: () => {} },
    { id: "goto_settings", title: "Open Settings & Diagnostics", key: "5", category: "Navigation", action: () => {} },
  ];

  const filtered = items.filter(
    (item) =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.key.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <ModalDialog isOpen={isOpen} title="Church AV Command Palette & Keyboard Shortcuts" onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: "16px", minWidth: "520px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", background: "rgba(255,255,255,0.06)", padding: "10px 14px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.15)" }}>
          <Search size={18} style={{ opacity: 0.7 }} />
          <input
            type="text"
            placeholder="Type a command or shortcut (e.g. blackout, space, audio)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ background: "transparent", border: "none", color: "#fff", outline: "none", width: "100%", fontSize: "14px" }}
            autoFocus
          />
        </div>

        <div style={{ maxHeight: "380px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "8px" }}>
          {filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "32px", opacity: 0.6 }}>No matching commands or shortcuts found.</div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    item.action();
                    window.dispatchEvent(new CustomEvent("onering:command", { detail: item.id }));
                    if (onTriggerAction) onTriggerAction(item.id);
                    onClose();
                  }
                }}
                onClick={() => {
                  item.action();
                  window.dispatchEvent(new CustomEvent("onering:command", { detail: item.id }));
                  if (onTriggerAction) onTriggerAction(item.id);
                  onClose();
                }}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 14px",
                  background: "rgba(255,255,255,0.03)",
                  borderRadius: "6px",
                  border: "1px solid rgba(255,255,255,0.06)",
                  cursor: "pointer",
                  transition: "background 0.2s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(96, 165, 250, 0.15)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.03)")}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontSize: "14px", fontWeight: 500, color: "#fff" }}>{item.title}</span>
                  <span style={{ fontSize: "11px", opacity: 0.6, textTransform: "uppercase", letterSpacing: "0.5px" }}>{item.category}</span>
                </div>
                <kbd
                  style={{
                    background: "rgba(0,0,0,0.4)",
                    border: "1px solid rgba(255,255,255,0.2)",
                    borderRadius: "4px",
                    padding: "4px 8px",
                    fontSize: "12px",
                    fontFamily: "monospace",
                    color: "#60a5fa",
                    boxShadow: "0 2px 0 rgba(0,0,0,0.2)",
                  }}
                >
                  {item.key}
                </kbd>
              </div>
            ))
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "8px", borderTop: "1px solid rgba(255,255,255,0.1)", fontSize: "12px", opacity: 0.7 }}>
          <span>Press <kbd style={{ background: "rgba(0,0,0,0.3)", padding: "2px 4px", borderRadius: "3px" }}>Esc</kbd> to close</span>
          <span>One-Ring Church AV Suite v0.3.12</span>
        </div>
      </div>
    </ModalDialog>
  );
};

export default CommandPalette;
