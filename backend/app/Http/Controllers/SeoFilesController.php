<?php

namespace App\Http\Controllers;

use App\Models\BlogPost;
use App\Models\Package;
use App\Models\PageSeoSetting;
use Illuminate\Http\Response;

/**
 * robots.txt and sitemap.xml, generated from the SEO settings the admin edits.
 */
class SeoFilesController extends Controller
{
    public function robots(): Response
    {
        $global = PageSeoSetting::where('page_identifier', 'global')->first();
        $custom = trim((string) ($global?->extra_schema_json['robotsTxt'] ?? ''));

        $body = $custom !== '' ? $custom : $this->defaultRobots($global);

        return response($body."\n", 200, ['Content-Type' => 'text/plain; charset=UTF-8']);
    }

    public function sitemap(): Response
    {
        $base = $this->baseUrl();
        $urls = [];

        $pages = PageSeoSetting::where('page_identifier', '!=', 'global')->where('robots_index', true)->get();
        foreach ($pages as $page) {
            $urls[] = [
                'loc' => $base.'/'.ltrim((string) $page->path, '/'),
                'changefreq' => $page->changefreq ?: 'weekly',
                'priority' => number_format((float) ($page->priority ?: 0.5), 1),
                'lastmod' => $page->updated_at,
            ];
        }

        foreach (Package::select('slug', 'updated_at')->get() as $package) {
            $urls[] = ['loc' => "{$base}/packages/{$package->slug}", 'changefreq' => 'weekly', 'priority' => '0.8', 'lastmod' => $package->updated_at];
        }

        foreach (BlogPost::where('is_published', true)->select('slug', 'updated_at')->get() as $post) {
            $urls[] = ['loc' => "{$base}/blog/{$post->slug}", 'changefreq' => 'monthly', 'priority' => '0.6', 'lastmod' => $post->updated_at];
        }

        $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n".'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";
        foreach ($urls as $url) {
            $xml .= '  <url><loc>'.e($url['loc']).'</loc>'
                .($url['lastmod'] ? '<lastmod>'.$url['lastmod']->toDateString().'</lastmod>' : '')
                .'<changefreq>'.e($url['changefreq']).'</changefreq><priority>'.$url['priority'].'</priority></url>'."\n";
        }
        $xml .= '</urlset>'."\n";

        return response($xml, 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
    }

    private function defaultRobots(?PageSeoSetting $global): string
    {
        if ($global && ! $global->robots_index) {
            return "User-agent: *\nDisallow: /";
        }

        return implode("\n", [
            'User-agent: *',
            'Allow: /',
            'Disallow: /admin',
            'Disallow: /customer',
            'Disallow: /login',
            'Disallow: /api/',
            '',
            'Sitemap: '.$this->baseUrl().'/sitemap.xml',
        ]);
    }

    private function baseUrl(): string
    {
        $canonical = PageSeoSetting::where('page_identifier', 'global')->value('canonical_url');

        return rtrim($canonical ?: config('app.url'), '/');
    }
}
