#!/bin/bash
# One-Ring UI Health Check
echo "Running One-Ring Health Check..."

# Check Cargo build/test
echo "Running Cargo checks..."
cd src-tauri && cargo check && cargo test && cd ..
if [ $? -ne 0 ]; then
  echo "❌ Error: Cargo checks failed."
  exit 1
fi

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

# Final check
if [ -f "dist/index.html" ]; then
  echo "✅ Success: One-Ring is healthy."
  exit 0
else
  echo "❌ Error: UI build failed."
  exit 1
fi
