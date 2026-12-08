<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\OfferRequest;
use App\Http\Resources\OfferResource;
use App\Models\Offer;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class OfferController extends Controller
{
    use ApiResponseTrait;

    /**
     * Display a listing of offers.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Offer::query();

        // ?all=1 used to reveal hidden items to anyone; only the admin route lists them now.
        if (! $this->isAdminRoute()) {
            $query->where('is_active', true);

            if (! $request->boolean('include_expired')) {
                $now = Carbon::now();
                $today = $now->toDateString();
                $query->where(function ($q) use ($now, $today) {
                    $q->where(function ($sub) use ($now) {
                        $sub->whereNotNull('valid_until_at')->where('valid_until_at', '>=', $now);
                    })->orWhere(function ($sub) use ($today) {
                        $sub->whereNull('valid_until_at')
                            ->where(fn ($d) => $d->whereNull('valid_until')->orWhere('valid_until', '>=', $today));
                    });
                });
            }
        }

        $offers = $query->latest('id')->get();

        return $this->successResponse(
            OfferResource::collection($offers),
            'Offers retrieved successfully.'
        );
    }

    /**
     * Display the specified offer.
     */
    public function show(string $idOrSlug): JsonResponse
    {
        $offer = Offer::where('slug', $idOrSlug)
            ->orWhere('id', is_numeric($idOrSlug) ? (int) $idOrSlug : 0)
            ->first();

        $isExpired = false;
        if ($offer && ! $this->isAdminRoute()) {
            if ($offer->valid_until_at) {
                $isExpired = Carbon::parse($offer->valid_until_at)->isPast();
            } elseif ($offer->valid_until) {
                $isExpired = Carbon::parse($offer->valid_until)->endOfDay()->isPast();
            }
        }

        if (! $offer || (! $this->isAdminRoute() && (! $offer->is_active || $isExpired))) {
            return $this->errorResponse('Offer not found.', 404);
        }

        return $this->successResponse(
            new OfferResource($offer),
            'Offer retrieved successfully.'
        );
    }

    /**
     * Store a newly created offer.
     */
    public function store(OfferRequest $request): JsonResponse
    {
        $data = $this->syncExpiryFields($request->validated());

        if (empty($data['slug'])) {
            $baseSlug = Str::slug($data['title_en'] ?? $data['title_ar'] ?? 'offer');
            $slug = $baseSlug;
            $counter = 1;
            while (Offer::where('slug', $slug)->exists()) {
                $slug = "{$baseSlug}-{$counter}";
                $counter++;
            }
            $data['slug'] = $slug;
        }

        $offer = Offer::create($data);

        return $this->successResponse(
            new OfferResource($offer),
            'Offer created successfully.',
            201
        );
    }

    /**
     * Update the specified offer.
     */
    public function update(OfferRequest $request, string $id): JsonResponse
    {
        $offer = Offer::where('id', is_numeric($id) ? (int) $id : 0)
            ->orWhere('slug', $id)
            ->first();

        if (! $offer) {
            return $this->errorResponse('Offer not found.', 404);
        }

        $offer->update($this->syncExpiryFields($request->validated()));

        return $this->successResponse(
            new OfferResource($offer->fresh()),
            'Offer updated successfully.'
        );
    }

    /**
     * Keep legacy valid_until (date) in sync when valid_until_at (datetime) is provided.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function syncExpiryFields(array $data): array
    {
        if (! empty($data['valid_until_at']) && empty($data['valid_until'])) {
            $data['valid_until'] = Carbon::parse($data['valid_until_at'])->format('Y-m-d');
        }

        return $data;
    }

    /**
     * Remove the specified offer.
     */
    public function destroy(string $id): JsonResponse
    {
        $offer = Offer::where('id', is_numeric($id) ? (int) $id : 0)
            ->orWhere('slug', $id)
            ->first();

        if (! $offer) {
            return $this->errorResponse('Offer not found.', 404);
        }

        $offer->delete();

        return $this->successResponse(
            null,
            'Offer deleted successfully.'
        );
    }
}
