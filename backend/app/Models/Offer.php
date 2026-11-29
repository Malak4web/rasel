<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Offer extends Model
{
    use HasFactory;

    protected $fillable = [
        'slug',
        'title_ar',
        'title_en',
        'discount_text_ar',
        'discount_text_en',
        'discount_percent',
        'tag_ar',
        'tag_en',
        'original_price_kwd',
        'offer_price_kwd',
        'valid_until',
        'valid_until_at',
        'cover_image',
        'reel_video_url',
        'description_ar',
        'description_en',
        'is_active',
        'is_reel',
    ];

    protected function casts(): array
    {
        return [
            'discount_percent' => 'decimal:2',
            'original_price_kwd' => 'decimal:3',
            'offer_price_kwd' => 'decimal:3',
            'valid_until' => 'date',
            'valid_until_at' => 'datetime',
            'is_active' => 'boolean',
            'is_reel' => 'boolean',
        ];
    }
}
