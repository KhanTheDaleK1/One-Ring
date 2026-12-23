import React from "react";

export interface AudioCueOverlayProps {
  trackName: string;
  dbLevel: number;
  countdownSeconds: number;
  targetCueTitle: string;
  isLive: boolean;
}

export const AudioCueOverlay: React.FC<AudioCueOverlayProps> = ({
  trackName,
  dbLevel,
  countdownSeconds,
  targetCueTitle,
  isLive,
}) => {
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  const clampedDb = Math.max(-60, Math.min(6, dbLevel));
  const meterPercent = ((clampedDb + 60) / 66) * 100;

  return (
    <div
      className="card"
      style={{
        padding: 14,
        background: "#161C26",
        border: "1px solid #2A3241",
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span className="mono" style={{ fontSize: 10, color: "#60A5FA", fontWeight: 700 }}>
          AV TRACK METER & CUE COUNTDOWN
        </span>
        <span
          className="mono"
          style={{
            fontSize: 10,
            fontWeight: 700,
            padding: "2px 6px",
            borderRadius: 4,
            background: isLive ? "rgba(239,68,68,0.35)" : "#1C222D",
            color: isLive ? "#FECACA" : "#9CA3AF",
            border: isLive ? "1px solid #EF4444" : "1px solid #2A3241",
          }}
        >
          {isLive ? "LIVE" : "ARMED"}
        </span>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "#F3F4F6", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {trackName}
        </div>
        <div className="mono" style={{ fontSize: 16, fontWeight: 700, color: "#34D399" }}>
          {formatTime(countdownSeconds)}
        </div>
      </div>

      {/* Audio Level Meter */}
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: "#9CA3AF" }} className="mono">
          <span>-60dB</span>
          <span>-24dB</span>
          <span>0dB</span>
          <span>+6dB</span>
        </div>
        <div
          style={{
            height: 8,
            width: "100%",
            background: "#0B0D10",
            borderRadius: 4,
            overflow: "hidden",
            position: "relative",
            border: "1px solid #2A3241",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              bottom: 0,
              width: `${meterPercent}%`,
              background: clampedDb > 0 ? "#EF4444" : clampedDb > -12 ? "#34D399" : "#3B82F6",
            }}
          />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#D1D5DB" }} className="mono">
          <span style={{ fontWeight: 700, color: "#F3F4F6" }}>Level: {dbLevel.toFixed(1)} dBFS</span>
          <span style={{ color: "#93C5FD", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={targetCueTitle}>Next: {targetCueTitle}</span>
        </div>
      </div>
    </div>
  );
};

export default AudioCueOverlay;
