<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Destination extends Model
{
    use HasFactory;

    protected $fillable = [
        'slug',
        'name_ar',
        'name_en',
        'title_ar',
        'title_en',
        'country_ar',
        'country_en',
        'cover_image',
        'description_ar',
        'description_en',
        'is_featured',
        'packages_count',
    ];

    protected function casts(): array
    {
        return [
            'is_featured' => 'boolean',
            'packages_count' => 'integer',
        ];
    }

    public function packages(): HasMany
    {
        return $this->hasMany(Package::class, 'destination_id');
    }
}
