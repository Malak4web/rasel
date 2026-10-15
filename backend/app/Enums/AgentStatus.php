<?php

namespace App\Enums;

enum AgentStatus: string
{
    case Approved = 'approved';
    case Pending = 'pending';
    case Suspended = 'suspended';
    case Rejected = 'rejected';

    /** Arabic labels used before the codes existed; still accepted as input. */
    private const LEGACY_AR = [
        'معتمد' => self::Approved,
        'قيد المراجعة' => self::Pending,
        'موقوف' => self::Suspended,
        'مرفوض' => self::Rejected,
    ];

    public function label(string $locale = 'ar'): string
    {
        return match ($this) {
            self::Approved => $locale === 'ar' ? 'معتمد' : 'Approved',
            self::Pending => $locale === 'ar' ? 'قيد المراجعة' : 'Pending review',
            self::Suspended => $locale === 'ar' ? 'موقوف' : 'Suspended',
            self::Rejected => $locale === 'ar' ? 'مرفوض' : 'Rejected',
        };
    }

    /**
     * Accepts a code ("approved") or a legacy Arabic label ("معتمد"); returns the code, or the input unchanged
     * so validation can reject it.
     */
    public static function normalize(mixed $value): mixed
    {
        if (! is_string($value)) {
            return $value;
        }

        return (self::LEGACY_AR[trim($value)] ?? null)?->value ?? $value;
    }

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    public static function legacyMap(): array
    {
        return array_map(fn (self $s) => $s->value, self::LEGACY_AR);
    }
}
