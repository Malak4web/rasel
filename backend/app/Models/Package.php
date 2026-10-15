<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Package extends Model
{
    use HasFactory;

    protected $fillable = [
        'slug',
        'title_ar',
        'title_en',
        'destination_id',
        'duration_days',
        'duration_nights',
        'price_kwd',
        'price_usd',
        'price_egp',
        'b2b_discount_percent',
        'rating',
        'reviews_count',
        'badge_ar',
        'badge_en',
        'featured',
        'cover_image',
        'gallery',
        'overview_ar',
        'overview_en',
        'included',
        'excluded',
    ];

    protected function casts(): array
    {
        return [
            'duration_days' => 'integer',
            'duration_nights' => 'integer',
            'price_kwd' => 'decimal:3',
            'price_usd' => 'decimal:2',
            'price_egp' => 'decimal:2',
            'b2b_discount_percent' => 'decimal:2',
            'rating' => 'decimal:2',
            'reviews_count' => 'integer',
            'featured' => 'boolean',
            'gallery' => 'array',
            'included' => 'array',
            'excluded' => 'array',
        ];
    }

    public function destination(): BelongsTo
    {
        return $this->belongsTo(Destination::class, 'destination_id');
    }

    public function itineraryDays(): HasMany
    {
        return $this->hasMany(PackageItineraryDay::class, 'package_id')->orderBy('day');
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class, 'package_id');
    }
}
