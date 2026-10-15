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
        'cover_image',
        'description_ar',
        'description_en',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'discount_percent' => 'decimal:2',
            'original_price_kwd' => 'decimal:3',
            'offer_price_kwd' => 'decimal:3',
            'valid_until' => 'date',
            'is_active' => 'boolean',
        ];
    }
}
