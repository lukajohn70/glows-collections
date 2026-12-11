# Glows Collections

Luxury Nigerian fashion e-commerce platform built with Laravel, Inertia.js, React (TypeScript), Tailwind CSS, and MySQL.

## Stack

- **Backend:** PHP 8.3+, Laravel 13, Inertia.js v2, DomPDF
- **Frontend:** React 18, TypeScript, Tailwind CSS, Vite
- **Payments:** Paystack (with encrypted admin gateway management) & Nigerian Bank Transfer verification
- **Testing:** Pest

## Deploying via Git & Terminal

1. **Create the MySQL database and user** on your hosting control panel / MySQL server.
2. **Clone the repository** into your domain directory (point the web server's Document Root to `public/`):

   ```bash
   git clone <YOUR_GIT_REPO_URL> .
   ```

3. **Configure `.env`**:

   ```bash
   cp .env.example .env
   ```

   Update `.env` with your production values:

   ```dotenv
   APP_ENV=production
   APP_DEBUG=false
   APP_URL=https://glows.jlm.com.ng

   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=your_database_name
   DB_USERNAME=your_database_user
   DB_PASSWORD='your_database_password'
   ```

4. **Run the deployment script** (installs Composer packages, builds frontend assets, links storage, migrates database, and optimizes caches):

   ```bash
   chmod +x deploy.sh
   ./deploy.sh
   ```

5. **Seed initial catalogue, shipping zones, and admin user** (first-time setup only):

   ```bash
   php artisan db:seed --force
   ```

   > Default seeded admin email: `admin@glowscollections.com` (password: `password123`). Change the password immediately after logging in, then configure Paystack keys at `/admin/settings`.

## Updating an Existing Deployment

```bash
git pull origin master
./deploy.sh
```

## Running Tests Locally

```bash
php artisan test
```
