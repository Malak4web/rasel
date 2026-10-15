<?php

namespace App\Enums;

enum BookingStatus: string
{
    case Pending = 'pending';
    case Confirmed = 'confirmed';
    case Completed = 'completed';
    case Cancelled = 'cancelled';

    /** Arabic labels used before the codes existed; still accepted as input. */
    private const LEGACY_AR = [
        'قيد المراجعة' => self::Pending,
        'مؤكد' => self::Confirmed,
        'مكتمل' => self::Completed,
        'ملغي' => self::Cancelled,
    ];

    public function label(string $locale = 'ar'): string
    {
        return match ($this) {
            self::Pending => $locale === 'ar' ? 'قيد المراجعة' : 'Pending review',
            self::Confirmed => $locale === 'ar' ? 'مؤكد' : 'Confirmed',
            self::Completed => $locale === 'ar' ? 'مكتمل' : 'Completed',
            self::Cancelled => $locale === 'ar' ? 'ملغي' : 'Cancelled',
        };
    }

    /**
     * Accepts a code ("confirmed") or a legacy Arabic label ("مؤكد"); returns the code, or the input unchanged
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
