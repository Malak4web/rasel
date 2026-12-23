<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class B2bTier extends Model
{
    use HasFactory;

    protected $table = 'b2b_tiers';

    protected $fillable = [
        'name',
        'label_ar',
        'label_en',
        'commission_rate',
        'badge_color',
        'description_ar',
        'description_en',
        'sort_order',
        'active',
    ];

    protected function casts(): array
    {
        return [
            'commission_rate' => 'decimal:2',
            'sort_order' => 'integer',
            'active' => 'boolean',
        ];
    }
}
