<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class ContactMessage extends Model
{
    public const NEW = 'new';
    public const HANDLED = 'handled';

    protected $fillable = ['reference', 'name', 'email', 'phone', 'subject', 'message', 'status', 'handled_by', 'handled_at'];

    protected function casts(): array
    {
        return ['handled_at' => 'datetime'];
    }

    protected static function booted(): void
    {
        static::creating(function (ContactMessage $message) {
            $message->reference ??= 'MSG-'.strtoupper(Str::random(8));
        });
    }

    public function toApiArray(): array
    {
        return [
            'id' => $this->id,
            'reference' => $this->reference,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'subject' => $this->subject,
            'message' => $this->message,
            'status' => $this->status,
            'handled_at' => $this->handled_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
