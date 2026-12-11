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
if command -v npm >/dev/null 2>&1; then
    npm ci
    npm run build
elif [ ! -f "public/build/manifest.json" ]; then
    echo "Warning: npm is not installed and public/build/manifest.json is missing."
    echo "Run 'npm run build' locally and upload the public/build directory before serving requests."
else
    echo "npm not found; using existing public/build/manifest.json."
fi

echo "4. Linking public storage..."
if [ ! -L "public/storage" ]; then
    php artisan storage:link
fi

echo "5. Running database migrations..."
php artisan migrate --force

echo "6. Refreshing Laravel production caches..."
php artisan optimize:clear
php artisan optimize

echo "=== Deployment complete! ==="
