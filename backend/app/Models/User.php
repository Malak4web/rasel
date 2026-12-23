<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * Deactivating an account, or changing its password or role, ends every existing session.
     */
    protected static function booted(): void
    {
        static::updated(function (User $user) {
            if ($user->wasChanged(['password', 'role']) || ($user->wasChanged('active') && ! $user->active)) {
                $user->tokens()->delete();
            }
        });
    }

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'phone',
        'role',
        'password',
        'avatar',
        'agent_id',
        'active',
        'last_login_at',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'last_login_at' => 'datetime',
            'active' => 'boolean',
            'password' => 'hashed',
        ];
    }

    /**
     * Linked B2B Agent partner profile (if customer role linked to agency).
     */
    public function agent(): BelongsTo
    {
        return $this->belongsTo(B2bAgent::class, 'agent_id');
    }

    /**
     * Bookings created by this user.
     */
    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class, 'user_id');
    }

    /**
     * Check if user has specific role or one of given roles.
     */
    public function hasRole(string|array $roles): bool
    {
        if (is_array($roles)) {
            return in_array($this->role, $roles, true);
        }

        return $this->role === $roles;
    }

    public function isSuperAdmin(): bool
    {
        return $this->role === 'super_admin';
    }

    public function isOperationsManager(): bool
    {
        return $this->role === 'operations_manager';
    }

    public function isBookingAgent(): bool
    {
        return $this->role === 'booking_agent';
    }

    public function isContentEditor(): bool
    {
        return $this->role === 'content_editor';
    }

    public function isSeoSpecialist(): bool
    {
        return $this->role === 'seo_specialist';
    }

    public function isCustomer(): bool
    {
        return $this->role === 'customer';
    }

    /**
     * Role definition record (system or custom).
     */
    public function roleRecord(): BelongsTo
    {
        return $this->belongsTo(Role::class, 'role', 'slug');
    }

    /**
     * Permissions granted by this user's role (roles table, falling back to config/permissions.php).
     * Inactive users get none.
     *
     * @return list<string>
     */
    public function permissions(): array
    {
        if (! $this->active) {
            return [];
        }

        if ($this->isSuperAdmin()) {
            return config('permissions.all', []);
        }

        return Role::permissionsFor($this->role);
    }

    public function hasPermission(string $permission): bool
    {
        return in_array($permission, $this->permissions(), true);
    }
}
