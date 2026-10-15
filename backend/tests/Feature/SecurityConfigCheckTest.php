<?php

namespace Tests\Feature;

use Tests\TestCase;

/**
 * ENV-06: insecure environment settings are detected before deployment.
 */
class SecurityConfigCheckTest extends TestCase
{
    private function useMysql(string $user, string $password): void
    {
        config([
            'database.connections.mysql_check' => ['driver' => 'mysql', 'username' => $user, 'password' => $password],
        ]);
    }

    public function test_root_without_password_is_reported(): void
    {
        $this->useMysql('root', '');

        $this->artisan('app:check-security', ['--connection' => 'mysql_check'])
            ->expectsOutputToContain("The database user is 'root'")
            ->expectsOutputToContain('The database password is empty.')
            ->assertFailed();
    }

    public function test_debug_in_production_is_reported(): void
    {
        $this->useMysql('raseel_app', 'long-random-secret');
        $this->app['env'] = 'production';
        config(['app.debug' => true]);

        $this->artisan('app:check-security', ['--connection' => 'mysql_check'])->expectsOutputToContain('APP_DEBUG=true in production')->assertFailed();
    }

    public function test_safe_configuration_passes(): void
    {
        $this->useMysql('raseel_app', 'long-random-secret');
        $this->app['env'] = 'production';
        config(['app.debug' => false, 'cors.allowed_origins' => ['https://raseel.example'], 'app.key' => 'base64:'.base64_encode(str_repeat('k', 32))]);

        $this->artisan('app:check-security', ['--connection' => 'mysql_check'])->expectsOutputToContain('No insecure settings found')->assertSuccessful();
    }

    public function test_env_example_documents_every_key_used_by_the_app(): void
    {
        $example = file_get_contents(base_path('.env.example'));

        foreach (['APP_ENV', 'APP_DEBUG', 'APP_KEY', 'DB_CONNECTION', 'DB_HOST', 'DB_DATABASE', 'DB_USERNAME', 'DB_PASSWORD', 'FRONTEND_URL', 'SANCTUM_STATEFUL_DOMAINS', 'SANCTUM_EXPIRATION'] as $key) {
            $this->assertMatchesRegularExpression("/^{$key}=/m", $example, "{$key} missing from .env.example");
        }
        $this->assertDoesNotMatchRegularExpression('/^DB_USERNAME=root$/m', $example);
        $this->assertDoesNotMatchRegularExpression('/^DB_PASSWORD=.+$/m', $example, '.env.example must not contain a real password');
    }
}
