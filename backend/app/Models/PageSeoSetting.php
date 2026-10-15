<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PageSeoSetting extends Model
{
    use HasFactory;

    protected $table = 'page_seo_settings';

    protected $fillable = [
        'page_identifier',
        'path',
        'page_name_ar',
        'meta_title',
        'meta_description',
        'meta_keywords',
        'canonical_url',
        'og_image',
        'robots_index',
        'changefreq',
        'priority',
        'extra_schema_json',
    ];

    protected function casts(): array
    {
        return [
            'robots_index' => 'boolean',
            'priority' => 'decimal:1',
            'extra_schema_json' => 'array',
        ];
    }
}
