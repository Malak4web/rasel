<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PackageRequest;
use App\Http\Resources\PackageResource;
use App\Models\Package;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PackageController extends Controller
{
    use ApiResponseTrait;

    /**
     * Display a listing of packages with query filters.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Package::with(['destination', 'itineraryDays']);

        if ($request->has('destination_id') && $request->destination_id !== 'all' && $request->destination_id !== '') {
            $query->where('destination_id', $request->destination_id);
        }

        if ($request->has('featured')) {
            $featured = filter_var($request->featured, FILTER_VALIDATE_BOOLEAN);
            $query->where('featured', $featured);
        }

        if ($request->filled('duration_days')) {
            $query->where('duration_days', (int) $request->duration_days);
        }

        if ($request->filled('min_price')) {
            $query->where('price_kwd', '>=', (float) $request->min_price);
        }

        if ($request->filled('max_price')) {
            $query->where('price_kwd', '<=', (float) $request->max_price);
        }

        if ($request->filled('search')) {
            $search = '%' . $request->search . '%';
            $query->where(function ($q) use ($search) {
                $q->where('title_ar', 'like', $search)
                    ->orWhere('title_en', 'like', $search)
                    ->orWhere('overview_ar', 'like', $search)
                    ->orWhere('overview_en', 'like', $search);
            });
        }

        $packages = $query->latest('id')->get();

        return $this->successResponse(
            PackageResource::collection($packages),
            'Packages retrieved successfully.'
        );
    }

    /**
     * Display the specified package by slug or ID.
     */
    public function show(string $slugOrId): JsonResponse
    {
        $package = Package::where('slug', $slugOrId)
            ->orWhere('id', is_numeric($slugOrId) ? (int) $slugOrId : 0)
            ->with(['destination', 'itineraryDays'])
            ->first();

        if (! $package) {
            return $this->errorResponse('Package not found.', 404);
        }

        return $this->successResponse(
            new PackageResource($package),
            'Package retrieved successfully.'
        );
    }

    /**
     * Store a newly created package with nested itinerary days.
     */
    public function store(PackageRequest $request): JsonResponse
    {
        $payload = $request->validated();
        $itinerary = $payload['itinerary'] ?? [];
        unset($payload['itinerary']);

        // Auto-generate slug if missing
        if (empty($payload['slug'])) {
            $baseSlug = Str::slug($payload['title_en'] ?? $payload['title_ar'] ?? 'package');
            $slug = $baseSlug;
            $counter = 1;
            while (Package::where('slug', $slug)->exists()) {
                $slug = "{$baseSlug}-{$counter}";
                $counter++;
            }
            $payload['slug'] = $slug;
        }

        // Set default currency conversions if not provided
        $kwd = (float) $payload['price_kwd'];
        if (! isset($payload['price_usd'])) {
            $payload['price_usd'] = round($kwd * 3.3, 2);
        }
        if (! isset($payload['price_egp'])) {
            $payload['price_egp'] = round($kwd * 155, 2);
        }

        $package = DB::transaction(function () use ($payload, $itinerary) {
            $package = Package::create($payload);

            if (! empty($itinerary) && is_array($itinerary)) {
                foreach ($itinerary as $dayData) {
                    $package->itineraryDays()->create([
                        'day' => $dayData['day'],
                        'title_ar' => $dayData['title_ar'],
                        'title_en' => $dayData['title_en'],
                        'description_ar' => $dayData['description_ar'] ?? $dayData['desc_ar'] ?? '',
                        'description_en' => $dayData['description_en'] ?? $dayData['desc_en'] ?? '',
                    ]);
                }
            }

            return $package;
        });

        $package->load(['destination', 'itineraryDays']);

        return $this->successResponse(
            new PackageResource($package),
            'Package created successfully.',
            201,
            ['id' => $package->id]
        );
    }

    /**
     * Update the specified package with itinerary synchronization.
     */
    public function update(PackageRequest $request, string $id): JsonResponse
    {
        $package = Package::where('id', is_numeric($id) ? (int) $id : 0)
            ->orWhere('slug', $id)
            ->first();

        if (! $package) {
            return $this->errorResponse('Package not found.', 404);
        }

        $payload = $request->validated();
        $hasItinerary = array_key_exists('itinerary', $payload);
        $itinerary = $payload['itinerary'] ?? [];
        unset($payload['itinerary']);

        // Update currency conversions if price_kwd changed
        if (isset($payload['price_kwd'])) {
            $kwd = (float) $payload['price_kwd'];
            if (! isset($payload['price_usd'])) {
                $payload['price_usd'] = round($kwd * 3.3, 2);
            }
            if (! isset($payload['price_egp'])) {
                $payload['price_egp'] = round($kwd * 155, 2);
            }
        }

        DB::transaction(function () use ($package, $payload, $hasItinerary, $itinerary) {
            $package->update($payload);

            if ($hasItinerary && is_array($itinerary)) {
                $package->itineraryDays()->delete();
                foreach ($itinerary as $dayData) {
                    $package->itineraryDays()->create([
                        'day' => $dayData['day'],
                        'title_ar' => $dayData['title_ar'],
                        'title_en' => $dayData['title_en'],
                        'description_ar' => $dayData['description_ar'] ?? $dayData['desc_ar'] ?? '',
                        'description_en' => $dayData['description_en'] ?? $dayData['desc_en'] ?? '',
                    ]);
                }
            }
        });

        $package->load(['destination', 'itineraryDays']);

        return $this->successResponse(
            new PackageResource($package->fresh(['destination', 'itineraryDays'])),
            'Package updated successfully.'
        );
    }

    /**
     * Remove the specified package and cascade itinerary days.
     */
    public function destroy(string $id): JsonResponse
    {
        $package = Package::where('id', is_numeric($id) ? (int) $id : 0)
            ->orWhere('slug', $id)
            ->first();

        if (! $package) {
            return $this->errorResponse('Package not found.', 404);
        }

        $package->delete();

        return $this->successResponse(
            null,
            'Package deleted successfully.'
        );
    }
}
