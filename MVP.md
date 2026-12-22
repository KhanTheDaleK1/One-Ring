# MVP Descriptor: One-Ring

> **Scope Guardrail for Autonomous Agents (Grace / Eddi / A.R.T.H.U.R.):** Stay strictly within this MVP. Do not invent out-of-scope features or bloat.

## Core MVP
Tauri (Rust + React/TypeScript) church AV & presentation desktop suite with clean-room compliance, updater endpoints, and keyboard shortcuts.

## In-Scope
Presentation/AV operator workflows, keyboard shortcuts/command palette, Tauri Rust backend, `check_clean_room.py`, and CI builds.

## Out-of-Scope / Guardrails
Violating clean-room IP boundaries or adding paid cloud lock-in.

## Primary Verification
`npm test && npm run build`
