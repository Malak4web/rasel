<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PackageItineraryDay extends Model
{
    use HasFactory;

    protected $fillable = [
        'package_id',
        'day',
        'title_ar',
        'title_en',
        'description_ar',
        'description_en',
    ];

    protected function casts(): array
    {
        return [
            'day' => 'integer',
        ];
    }

    public function package(): BelongsTo
    {
        return $this->belongsTo(Package::class, 'package_id');
    }
}
