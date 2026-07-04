#!/bin/bash
# Render Build Script for Laravel Backend

set -e

# Install Composer dependencies
composer install --no-dev --optimize-autoloader --no-interaction

# Create SQLite database if it doesn't exist
mkdir -p database
touch database/database.sqlite

# Copy .env.example if no .env exists
if [ ! -f .env ]; then
    cp .env.example .env
fi

# Generate key if needed (only if APP_KEY not set in environment)
if [ -z "$APP_KEY" ]; then
    php artisan key:generate --force
fi

# Clear all caches first
php artisan config:clear
php artisan route:clear
php artisan view:clear
php artisan cache:clear 2>/dev/null || true

# Run migrations
php artisan migrate --force

echo "Build complete!"
