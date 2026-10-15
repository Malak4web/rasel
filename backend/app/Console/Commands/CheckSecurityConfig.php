<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

/**
 * Pre-deploy check for settings that must never reach production.
 */
class CheckSecurityConfig extends Command
{
    protected $signature = 'app:check-security {--connection= : Database connection to check (default: the default connection)}';

    protected $description = 'Fail when the environment has insecure settings (debug in production, root/empty DB credentials, missing app key, ...)';

    public function handle(): int
    {
        $problems = $this->problems($this->option('connection') ?: config('database.default'));

        foreach ($problems as $problem) {
            $this->error("✗ {$problem}");
        }

        if ($problems === []) {
            $this->info('✓ No insecure settings found.');

            return self::SUCCESS;
        }

        return self::FAILURE;
    }

    /**
     * @return list<string>
     */
    public function problems(string $connection): array
    {
        $problems = [];
        $production = app()->isProduction();

        if (empty(config('app.key'))) {
            $problems[] = 'APP_KEY is not set (run php artisan key:generate).';
        }

        if ($production && config('app.debug')) {
            $problems[] = 'APP_DEBUG=true in production exposes stack traces and configuration.';
        }

        $db = config("database.connections.{$connection}", []);
        if (in_array($db['driver'] ?? null, ['mysql', 'mariadb', 'pgsql'], true)) {
            if (in_array(strtolower((string) ($db['username'] ?? '')), ['root', 'postgres'], true)) {
                $problems[] = "The database user is '{$db['username']}'; use a dedicated least-privilege account (database/create_app_user.sql).";
            }
            if (($db['password'] ?? '') === '') {
                $problems[] = 'The database password is empty.';
            }
        }

        if (! is_int(config('sanctum.expiration')) || config('sanctum.expiration') <= 0) {
            $problems[] = 'API tokens never expire (set SANCTUM_EXPIRATION).';
        }

        if ($production && in_array('*', (array) config('cors.allowed_origins'), true)) {
            $problems[] = 'CORS allows every origin in production (set FRONTEND_URL).';
        }

        return $problems;
    }
}
