#!/bin/bash
# One-Ring UI & Rust Health Check
echo "Running One-Ring Health Check..."

# Check for node_modules
if [ ! -d "node_modules" ]; then
  echo "❌ Error: node_modules not found. Please run 'npm install'."
  exit 1
fi

# Check for dist folder
if [ ! -d "dist" ]; then
  echo "⚠️ Warning: dist folder not found. Running build..."
  npm run build
fi

# Run cargo check on src-tauri
if [ -d "src-tauri" ]; then
  echo "Running cargo check..."
  cd src-tauri && cargo check && cd ..
fi

# Final check
if [ -f "dist/index.html" ]; then
  echo "✅ Success: One-Ring is healthy."
  exit 0
else
  echo "❌ Error: UI build failed."
  exit 1
fi
