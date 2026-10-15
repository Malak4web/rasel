<?php

namespace App\Support;

use HTMLPurifier;
use HTMLPurifier_Config;

/**
 * Allowlist sanitizer for rich text that the storefront renders as HTML (blog article bodies).
 * Scripts, event handlers, styles, iframes and javascript:/data: URLs are stripped on save.
 */
class HtmlSanitizer
{
    private static ?HTMLPurifier $purifier = null;

    public static function clean(?string $html): ?string
    {
        if ($html === null || $html === '') {
            return $html;
        }

        return self::purifier()->purify($html);
    }

    private static function purifier(): HTMLPurifier
    {
        if (self::$purifier === null) {
            $config = HTMLPurifier_Config::createDefault();
            $config->set('Cache.DefinitionImpl', null);
            $config->set('HTML.Allowed', implode(',', [
                'p', 'br', 'strong', 'b', 'em', 'i', 'u', 'blockquote',
                'h2', 'h3', 'h4', 'ul', 'ol', 'li',
                'a[href|title]', 'img[src|alt|title]',
                'table', 'thead', 'tbody', 'tr', 'th', 'td',
            ]));
            $config->set('URI.AllowedSchemes', ['http' => true, 'https' => true, 'mailto' => true, 'tel' => true]);
            $config->set('HTML.TargetBlank', true);
            $config->set('HTML.Nofollow', true);
            self::$purifier = new HTMLPurifier($config);
        }

        return self::$purifier;
    }
}
