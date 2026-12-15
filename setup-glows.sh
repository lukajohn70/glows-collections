#!/usr/bin/env bash
set -euo pipefail

SCRIPT_PATH="$(cd "$(dirname "$0")" && pwd)/$(basename "$0")"

REUSE_ENV="n"
if [ -f ".env" ] && grep -qE '^DB_CONNECTION=mysql' .env && grep -qE '^DB_PASSWORD=.+' .env; then
    read -rp "Existing .env MySQL config detected. Reuse it? [Y/n]: " REUSE_INPUT
    REUSE_ENV=${REUSE_INPUT:-Y}
fi

if [[ ! "$REUSE_ENV" =~ ^[Yy]$ ]]; then
    read -rp "Database Host [127.0.0.1]: " INPUT_DB_HOST
    INPUT_DB_HOST=${INPUT_DB_HOST:-127.0.0.1}

    read -rp "Database Port [3306]: " INPUT_DB_PORT
    INPUT_DB_PORT=${INPUT_DB_PORT:-3306}

    read -rp "Database Name [gwylvxeo_glows]: " INPUT_DB_NAME
    INPUT_DB_NAME=${INPUT_DB_NAME:-gwylvxeo_glows}

    read -rp "Database User [gwylvxeo_glows]: " INPUT_DB_USER
    INPUT_DB_USER=${INPUT_DB_USER:-gwylvxeo_glows}

    read -rsp "Database Password (hidden): " INPUT_DB_PASS
    echo ""

    [ -f ".env" ] || cp .env.example .env

    export INPUT_DB_HOST INPUT_DB_PORT INPUT_DB_NAME INPUT_DB_USER INPUT_DB_PASS

    php << 'PHP'
<?php
$envPath = '.env';
$content = file_get_contents($envPath);
$updates = [
    'APP_ENV' => 'production',
    'APP_DEBUG' => 'false',
    'APP_URL' => 'https://glows.jlm.com.ng',
    'DB_CONNECTION' => 'mysql',
    'DB_HOST' => getenv('INPUT_DB_HOST'),
    'DB_PORT' => getenv('INPUT_DB_PORT'),
    'DB_DATABASE' => getenv('INPUT_DB_NAME'),
    'DB_USERNAME' => getenv('INPUT_DB_USER'),
    'DB_PASSWORD' => getenv('INPUT_DB_PASS'),
];

foreach ($updates as $key => $val) {
    $needsQuotes = preg_match('/[\s#"\'\\\\$]/', $val) || $val === '';
    $formatted = $needsQuotes
        ? '"' . str_replace(['\\', '"', '$'], ['\\\\', '\\"', '\\$'], $val) . '"'
        : $val;
    $line = "{$key}={$formatted}";
    $count = 0;
    $content = preg_replace_callback(
        '/^#?\s*' . preg_quote($key, '/') . '=.*$/m',
        fn () => $line,
        $content,
        1,
        $count
    );
    if ($count === 0) {
        $content .= "\n{$line}\n";
    }
}

file_put_contents($envPath, $content);
PHP

    unset INPUT_DB_PASS
fi

chmod +x deploy.sh
./deploy.sh
php artisan db:seed --force

rm -f -- "$SCRIPT_PATH"
echo "Done! Database wired, migrated, seeded, and setup-glows.sh has self-destructed."
