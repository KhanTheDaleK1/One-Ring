import React, { useState } from "react";
import { ShortcutHelperModal } from "./ShortcutHelperModal";
import { Keyboard } from "lucide-react";

export const ShortcutLauncherButton: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        title="Keyboard Shortcuts & Quick Command Palette (Cmd+K)"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          background: "rgba(255,255,255,0.08)",
          border: "1px solid rgba(255,255,255,0.15)",
          borderRadius: "6px",
          padding: "6px 10px",
          color: "#fff",
          cursor: "pointer",
          fontSize: "13px",
          fontWeight: 500,
        }}
      >
        <Keyboard size={16} />
        <span>Shortcuts</span>
      </button>

      <ShortcutHelperModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
};

export default ShortcutLauncherButton;
