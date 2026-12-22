import React from "react";
import { QuickActionPresetSelector, QuickActionPreset } from "./QuickActionPresetSelector";

export const QuickActionPresetSelectorSanityTest: React.FC = () => {
  const samplePresets: QuickActionPreset[] = [
    {
      id: "sanity-1",
      name: "Sanity Preset",
      category: "worship",
      description: "Sanity check description",
    },
  ];

  return (
    <div>
      <QuickActionPresetSelector
        presets={samplePresets}
        activePresetId="sanity-1"
        onSelectPreset={(_p) => {}}
      />
    </div>
  );
};
