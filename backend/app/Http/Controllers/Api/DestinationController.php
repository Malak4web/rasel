<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\DestinationRequest;
use App\Http\Resources\DestinationResource;
use App\Models\Destination;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class DestinationController extends Controller
{
    use ApiResponseTrait;

    /**
     * Display a listing of destinations.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Destination::query();

        if ($request->has('featured') || $request->has('popular')) {
            $featured = filter_var($request->featured ?? $request->popular, FILTER_VALIDATE_BOOLEAN);
            $query->where('is_featured', $featured);
        }

        $destinations = $query->withCount('packages')->get();

        return $this->successResponse(
            DestinationResource::collection($destinations),
            'Destinations retrieved successfully.'
        );
    }

    /**
     * Display the specified destination.
     */
    public function show(string $idOrSlug): JsonResponse
    {
        $destination = Destination::where('slug', $idOrSlug)
            ->orWhere('id', is_numeric($idOrSlug) ? (int) $idOrSlug : 0)
            ->withCount('packages')
            ->first();

        if (! $destination) {
            return $this->errorResponse('Destination not found.', 404);
        }

        return $this->successResponse(
            new DestinationResource($destination),
            'Destination retrieved successfully.'
        );
    }

    /**
     * Store a newly created destination.
     */
    public function store(DestinationRequest $request): JsonResponse
    {
        $data = $request->validated();

        if (empty($data['slug'])) {
            $baseSlug = Str::slug($data['name_en'] ?? $data['name_ar'] ?? 'destination');
            $slug = $baseSlug;
            $counter = 1;
            while (Destination::where('slug', $slug)->exists()) {
                $slug = "{$baseSlug}-{$counter}";
                $counter++;
            }
            $data['slug'] = $slug;
        }

        $destination = Destination::create($data);

        return $this->successResponse(
            new DestinationResource($destination),
            'Destination created successfully.',
            201
        );
    }

    /**
     * Update the specified destination.
     */
    public function update(DestinationRequest $request, string $id): JsonResponse
    {
        $destination = Destination::where('id', is_numeric($id) ? (int) $id : 0)
            ->orWhere('slug', $id)
            ->first();

        if (! $destination) {
            return $this->errorResponse('Destination not found.', 404);
        }

        $destination->update($request->validated());

        return $this->successResponse(
            new DestinationResource($destination->fresh()),
            'Destination updated successfully.'
        );
    }

    /**
     * Remove the specified destination.
     */
    public function destroy(string $id): JsonResponse
    {
        $destination = Destination::where('id', is_numeric($id) ? (int) $id : 0)
            ->orWhere('slug', $id)
            ->first();

        if (! $destination) {
            return $this->errorResponse('Destination not found.', 404);
        }

        try {
            $destination->delete();
        } catch (QueryException $e) {
            return $this->errorResponse(
                'Cannot delete destination because it has associated packages.',
                422,
                ['error' => $e->getMessage()]
            );
        }

        return $this->successResponse(
            null,
            'Destination deleted successfully.'
        );
    }
}
