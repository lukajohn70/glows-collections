#!/usr/bin/env bash
set -euo pipefail

echo "=== Glows Collections: Production Deployment ==="

if [ ! -f ".env" ]; then
    echo "Error: .env file not found. Copy .env.example to .env and configure your database and APP_URL first."
    exit 1
fi

echo "1. Installing PHP dependencies..."
composer install --no-dev --optimize-autoloader --no-interaction

echo "2. Checking application key..."
if grep -qE '^APP_KEY=\s*$' .env; then
    php artisan key:generate --force
fi

echo "3. Building frontend assets..."
NODE_MAJOR=0
if command -v node >/dev/null 2>&1; then
    NODE_MAJOR=$(node -v | sed 's/^v//' | cut -d. -f1 || echo 0)
fi

if command -v npm >/dev/null 2>&1 && [ "${NODE_MAJOR:-0}" -ge 20 ]; then
    npm ci
    npm run build
elif [ ! -f "public/build/manifest.json" ]; then
    echo "Warning: Node.js 20+ / npm is unavailable and public/build/manifest.json is missing."
    echo "Run 'npm run build' locally and upload the public/build directory before serving requests."
else
    echo "Node.js 20+ / npm not available; using existing public/build/manifest.json."
fi

echo "4. Linking public storage..."
mkdir -p storage/app/public
if [ ! -L "public/storage" ] && [ ! -e "public/storage" ]; then
    ln -s ../storage/app/public public/storage
fi

echo "5. Ensuring writable storage and cache directories..."
chmod -R 775 storage bootstrap/cache

echo "6. Running database migrations..."
php artisan migrate --force

echo "7. Refreshing Laravel production caches..."
php artisan optimize:clear
php artisan optimize

echo "=== Deployment complete! ==="
