<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Schema;

class Role extends Model
{
    use HasFactory;

    protected $table = 'roles';

    protected $fillable = [
        'slug',
        'name_ar',
        'name_en',
        'description_ar',
        'description_en',
        'badge_color',
        'permissions',
        'is_system',
    ];

    protected function casts(): array
    {
        return [
            'permissions' => 'array',
            'is_system' => 'boolean',
        ];
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class, 'role', 'slug');
    }

    /**
     * Resolve the permission list for a role slug from the database,
     * falling back to config/permissions.php when the table is not yet available.
     *
     * @return list<string>
     */
    public static function permissionsFor(string $slug): array
    {
        if ($slug === 'super_admin') {
            return config('permissions.all', []);
        }

        try {
            if (Schema::hasTable('roles')) {
                $role = static::where('slug', $slug)->first(['permissions']);
                if ($role) {
                    $allowed = config('permissions.all', []);
                    $perms = is_array($role->permissions) ? $role->permissions : [];

                    return array_values(array_intersect($perms, $allowed));
                }
            }
        } catch (\Throwable) {
            // Fall back to config during early bootstrap or migrations.
        }

        return config("permissions.roles.{$slug}", []);
    }
}
