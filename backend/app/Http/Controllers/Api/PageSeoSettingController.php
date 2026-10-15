<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PageSeoSettingRequest;
use App\Http\Resources\PageSeoSettingResource;
use App\Models\PageSeoSetting;
use Illuminate\Http\JsonResponse;

class PageSeoSettingController extends Controller
{
    use ApiResponseTrait;

    /**
     * Display a listing of all page SEO settings.
     */
    public function index(): JsonResponse
    {
        $settings = PageSeoSetting::all();

        return $this->successResponse(
            PageSeoSettingResource::collection($settings),
            'SEO settings retrieved successfully.'
        );
    }

    /**
     * Display the SEO settings for a specific page route or identifier (Public).
     */
    public function showByRoute(string $identifier): JsonResponse
    {
        $setting = PageSeoSetting::where('page_identifier', $identifier)
            ->orWhere('path', '/' . ltrim($identifier, '/'))
            ->orWhere('path', $identifier)
            ->first();

        if (! $setting) {
            return $this->errorResponse('SEO setting not found.', 404);
        }

        return $this->successResponse(
            new PageSeoSettingResource($setting),
            'SEO setting retrieved successfully.'
        );
    }

    /**
     * Update SEO settings for a specific page.
     */
    public function update(PageSeoSettingRequest $request, string $identifier): JsonResponse
    {
        $setting = PageSeoSetting::where('page_identifier', $identifier)
            ->orWhere('id', is_numeric($identifier) ? (int) $identifier : 0)
            ->first();

        if (! $setting) {
            return $this->errorResponse('SEO setting not found.', 404);
        }

        $setting->update($request->validated());

        return $this->successResponse(
            new PageSeoSettingResource($setting->fresh()),
            'SEO setting updated successfully.'
        );
    }

    /**
     * Update global site SEO settings.
     */
    public function updateGlobal(PageSeoSettingRequest $request): JsonResponse
    {
        // Only validated SEO fields; the global row's identity (identifier/path/name) is fixed.
        $data = collect($request->validated())->except(['page_identifier', 'path', 'page_name_ar'])->all();

        $global = PageSeoSetting::updateOrCreate(
            ['page_identifier' => 'global'],
            $data + ['page_name_ar' => 'الإعدادات العامة للموقع']
        );

        return $this->successResponse(
            new PageSeoSettingResource($global->fresh()),
            'Global SEO settings updated successfully.'
        );
    }
}
