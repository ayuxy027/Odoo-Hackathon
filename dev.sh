#!/usr/bin/env bash

# Simply run ./dev.sh to start the development environment

set -e

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cd "$ROOT_DIR"

# Backend Environment Variables
export PORT=4000
export SUPABASE_URL=https://mrzvkpylkqlipwgmxyup.supabase.co
export SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1yenZrcHlsa3FsaXB3Z214eXVwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MzgwNzYxMCwiZXhwIjoyMDc5MzgzNjEwfQ.Dd4q5PiuVMwOQQhcKAZAZVpd20W1K_gnwugeOeBzXyo
export SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1yenZrcHlsa3FsaXB3Z214eXVwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM4MDc2MTAsImV4cCI6MjA3OTM4MzYxMH0.pUz2cyTwarH6qyh46gJFSSTMPcUt8aCEFZsNtmjuIjE
export JWT_SECRET=your-jwt-secret-here

# Frontend Environment Variables
export VITE_SUPABASE_URL=https://mrzvkpylkqlipwgmxyup.supabase.co
export VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1yenZrcHlsa3FsaXB3Z214eXVwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM4MDc2MTAsImV4cCI6MjA3OTM4MzYxMH0.pUz2cyTwarH6qyh46gJFSSTMPcUt8aCEFZsNtmjuIjE
export VITE_API_URL=http://localhost:4000

echo "==> Starting Dev environment"

if [ ! -d "$ROOT_DIR/frontend/node_modules" ]; then
  echo "==> Installing frontend dependencies..."
  cd "$ROOT_DIR/frontend"
  npm install
  cd "$ROOT_DIR"
fi

if [ -d "$ROOT_DIR/backend" ] && [ -f "$ROOT_DIR/backend/package.json" ]; then
  if [ ! -d "$ROOT_DIR/backend/node_modules" ]; then
    echo "==> Installing backend dependencies..."
    cd "$ROOT_DIR/backend"
    npm install
    cd "$ROOT_DIR"
  fi

  echo "==> Starting backend - port 4000 by default..."
  cd "$ROOT_DIR/backend"
  npm run dev &
  BACKEND_PID=$!
  cd "$ROOT_DIR"
else
  echo "==> No Node backend detected in ./backend (package.json missing). Skipping backend start."
fi

echo "==> Starting frontend (Vite dev server)..."
cd "$ROOT_DIR/frontend"
npm run dev

if [ -n "$BACKEND_PID" ]; then
  echo "==> Stopping backend (PID $BACKEND_PID)..."
  kill "$BACKEND_PID" >/dev/null 2>&1 || true
fi

echo "==> Dev environment stopped."



