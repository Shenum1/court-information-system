#!/bin/bash

echo ""
echo "================================================"
echo "  Court of Appeal IT Service Management System"
echo "================================================"
echo ""

# Check if node is installed
if ! command -v node &> /dev/null; then
  echo "[ERROR] Node.js is not installed."
  echo "Please install Node.js from https://nodejs.org"
  exit 1
fi

echo "[1/3] Node.js version: $(node -v)"

# Check .env.local
if [ ! -f ".env.local" ]; then
  echo ""
  echo "[WARNING] .env.local not found!"
  echo "Please copy .env.example to .env.local and fill in your Supabase credentials."
  echo ""
  exit 1
fi

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
  echo ""
  echo "[2/3] Installing dependencies (first run only)..."
  npm install
  if [ $? -ne 0 ]; then
    echo "[ERROR] npm install failed."
    exit 1
  fi
else
  echo "[2/3] Dependencies already installed. Skipping..."
fi

echo ""
echo "[3/3] Starting development server..."
echo ""
echo "The app will be available at: http://localhost:3000"
echo "Press Ctrl+C to stop the server."
echo ""

# Open browser after delay (macOS)
if [[ "$OSTYPE" == "darwin"* ]]; then
  (sleep 3 && open http://localhost:3000) &
# Open browser after delay (Linux)
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
  (sleep 3 && xdg-open http://localhost:3000 2>/dev/null || true) &
fi

npm run dev
