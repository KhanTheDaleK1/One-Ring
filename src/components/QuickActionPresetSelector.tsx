import React from "react";
import { LayoutGrid, Camera, Mic, Volume2, Video, Sparkles, Radio } from "lucide-react";

export interface QuickActionPreset {
  id: string;
  name: string;
  category: "worship" | "sermon" | "pre-service" | "broadcast" | "lighting";
  iconName?: "camera" | "mic" | "video" | "sparkles" | "radio" | "grid";
  description: string;
  cameraPresetId?: string;
  audioMutes?: Record<string, boolean>;
  layoutMode?: string;
}

interface QuickActionPresetSelectorProps {
  presets?: QuickActionPreset[];
  activePresetId?: string;
  onSelectPreset: (preset: QuickActionPreset) => void;
  className?: string;
}

const DEFAULT_PRESETS: QuickActionPreset[] = [
  {
    id: "pre-service-slide",
    name: "Pre-Service Loop",
    category: "pre-service",
    iconName: "video",
    description: "Wide shot, background loop playing, house mic soft",
    cameraPresetId: "cam-wide",
    layoutMode: "slides",
  },
  {
    id: "worship-full",
    name: "Worship Full Band",
    category: "worship",
    iconName: "camera",
    description: "Multi-cam stage view, lyrics active, band unmuted",
    cameraPresetId: "cam-stage-wide",
    layoutMode: "lyrics",
  },
  {
    id: "pastor-sermon",
    name: "Pastor Sermon Tight",
    category: "sermon",
    iconName: "mic",
    description: "Pastor tight camera, pulpit mic live, slides lower third",
    cameraPresetId: "cam-pastor-tight",
    layoutMode: "sermon",
  },
  {
    id: "communion-quiet",
    name: "Communion / Prayer",
    category: "worship",
    iconName: "sparkles",
    description: "Warm stage wash, ambient mics up, quiet transition",
    cameraPresetId: "cam-ambient",
    layoutMode: "ambient",
  },
  {
    id: "livestream-only",
    name: "Livestream Only Lock",
    category: "broadcast",
    iconName: "radio",
    description: "Lock stream output, independent lower thirds feed",
    layoutMode: "broadcast",
  },
];

export const QuickActionPresetSelector: React.FC<QuickActionPresetSelectorProps> = ({
  presets = DEFAULT_PRESETS,
  activePresetId,
  onSelectPreset,
  className = "",
}) => {
  const renderIcon = (iconName?: string) => {
    switch (iconName) {
      case "camera":
        return <Camera size={16} />;
      case "mic":
        return <Mic size={16} />;
      case "video":
        return <Video size={16} />;
      case "sparkles":
        return <Sparkles size={16} />;
      case "radio":
        return <Radio size={16} />;
      default:
        return <LayoutGrid size={16} />;
    }
  };

  return (
    <div
      className={`quick-action-selector ${className}`}
      style={{
        background: "#0f172a",
        border: "1px solid #334155",
        borderRadius: 12,
        padding: 16,
        display: "flex",
        flexDirection: "column",
        gap: 12,
        color: "#f8fafc",
      }}
      data-testid="quick-action-preset-selector"
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <LayoutGrid size={18} color="#38bdf8" />
          <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.05em", color: "#e2e8f0" }}>
            QUICK-ACTION AV PRESETS
          </span>
        </div>
        <span style={{ fontSize: 11, color: "#94a3b8" }}>Instant Layout & Routing Switch</span>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 10,
        }}
      >
        {presets.map((preset) => {
          const isActive = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: 6,
                padding: "12px 14px",
                borderRadius: 10,
                background: isActive ? "rgba(56, 189, 248, 0.18)" : "rgba(30, 41, 59, 0.7)",
                border: `1px solid ${isActive ? "#38bdf8" : "#475569"}`,
                cursor: "pointer",
                textAlign: "left",
                transition: "all 0.15s ease",
              }}
              data-testid={`preset-btn-${preset.id}`}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, width: "100%" }}>
                <span style={{ color: isActive ? "#38bdf8" : "#94a3b8" }}>
                  {renderIcon(preset.iconName)}
                </span>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: isActive ? "#f0f9ff" : "#e2e8f0",
                    flex: 1,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {preset.name}
                </span>
                {isActive && (
                  <span
                    style={{
                      fontSize: 9,
                      background: "#38bdf8",
                      color: "#0f172a",
                      fontWeight: 700,
                      padding: "2px 6px",
                      borderRadius: 4,
                      letterSpacing: "0.04em",
                    }}
                  >
                    ACTIVE
                  </span>
                )}
              </div>
              <span
                style={{
                  fontSize: 11,
                  color: "#94a3b8",
                  lineHeight: 1.3,
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {preset.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
