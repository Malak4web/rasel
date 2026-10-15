<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AgentDocument extends Model
{
    protected $fillable = ['b2b_agent_id', 'original_name', 'path', 'mime_type', 'size_bytes'];

    public function agent(): BelongsTo
    {
        return $this->belongsTo(B2bAgent::class, 'b2b_agent_id');
    }

    public function toApiArray(): array
    {
        return [
            'id' => $this->id,
            'original_name' => $this->original_name,
            'mime_type' => $this->mime_type,
            'size_bytes' => $this->size_bytes,
            'download_url' => url("/api/v1/admin/agent-documents/{$this->id}/download"),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
