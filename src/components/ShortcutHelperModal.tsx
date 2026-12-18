import React, { useState, useEffect } from "react";
import { ModalDialog } from "./ModalDialog";
import { Command, Search, Keyboard } from "lucide-react";

export interface ShortcutItem {
  key: string;
  description: string;
  category: "Navigation" | "Playback" | "Audio/Video" | "General";
  action?: () => void;
}

const CHURCH_AV_SHORTCUTS: ShortcutItem[] = [
  { key: "Space", description: "Advance Slide / Cue", category: "Playback" },
  { key: "ArrowLeft / ArrowRight", description: "Previous / Next Slide", category: "Playback" },
  { key: "B", description: "Black Screen Toggle (Blackout)", category: "Playback" },
  { key: "C", description: "Clear All Layers", category: "Playback" },
  { key: "M", description: "Mute Main Audio Output", category: "Audio/Video" },
  { key: "Cmd/Ctrl + K", description: "Open Quick Command Palette / Shortcuts", category: "General" },
  { key: "Esc", description: "Close Active Modal / Drawer", category: "General" },
  { key: "1 - 5", description: "Switch Main View Modes", category: "Navigation" },
];

export interface ShortcutHelperModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCommand?: (action: string) => void;
}

export const ShortcutHelperModal: React.FC<ShortcutHelperModalProps> = ({
  isOpen,
  onClose,
  onSelectCommand,
}) => {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!isOpen) setQuery("");
  }, [isOpen]);

  const filteredShortcuts = CHURCH_AV_SHORTCUTS.filter(
    (item) =>
      item.key.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <ModalDialog isOpen={isOpen} title="Church AV Quick Command & Keyboard Shortcuts" onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: "16px", minWidth: "480px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", background: "rgba(255,255,255,0.05)", padding: "8px 12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.1)" }}>
          <Search size={18} style={{ opacity: 0.7 }} />
          <input
            type="text"
            placeholder="Type a command or search shortcuts (e.g. blackout, space, audio)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ background: "transparent", border: "none", color: "#fff", outline: "none", width: "100%", fontSize: "14px" }}
            autoFocus
          />
        </div>

        <div style={{ maxHeight: "360px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "8px" }}>
          {filteredShortcuts.length === 0 ? (
            <div style={{ textAlign: "center", padding: "32px", opacity: 0.6 }}>No matching shortcuts or commands found.</div>
          ) : (
            filteredShortcuts.map((item, idx) => (
              <div
                key={idx}
                onClick={() => {
                  if (item.action) item.action();
                  if (onSelectCommand) onSelectCommand(item.description);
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
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.08)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.03)")}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontSize: "14px", fontWeight: 500, color: "#fff" }}>{item.description}</span>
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

export default ShortcutHelperModal;
