<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PageSeoSettingResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'page_identifier' => $this->page_identifier,
            'pageIdentifier' => $this->page_identifier,
            'path' => $this->path,
            'page_name_ar' => $this->page_name_ar,
            'name' => $this->page_name_ar,
            'meta_title' => $this->meta_title,
            'title' => $this->meta_title,
            'meta_description' => $this->meta_description,
            'description' => $this->meta_description,
            'meta_keywords' => $this->meta_keywords,
            'keywords' => $this->meta_keywords,
            'canonical_url' => $this->canonical_url,
            'og_image' => $this->og_image,
            'robots_index' => (bool) $this->robots_index,
            'index' => (bool) $this->robots_index,
            'changefreq' => $this->changefreq,
            'priority' => (float) $this->priority,
            'extra_schema_json' => $this->extra_schema_json,
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
