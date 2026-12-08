<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ReviewRequest;
use App\Http\Resources\ReviewResource;
use App\Models\Review;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    use ApiResponseTrait;

    /**
     * Display a listing of public approved reviews.
     */
    public function index(Request $request): JsonResponse
    {
        return $this->respondWithList(
            Review::where('is_approved', true)->latest('id'),
            $request,
            ReviewResource::class,
            'Reviews retrieved successfully.'
        );
    }

    /**
     * Display a listing of all reviews (Admin).
     */
    public function adminIndex(Request $request): JsonResponse
    {
        return $this->respondWithList(
            Review::latest('id'),
            $request,
            ReviewResource::class,
            'All reviews retrieved successfully.'
        );
    }

    /**
     * Store a newly created review.
     */
    public function store(ReviewRequest $request): JsonResponse
    {
        $data = $request->validated();

        // Moderation flags are decided by staff with reviews.manage only; public submissions always wait for review.
        $user = $request->user();
        $isModerator = $user !== null && $user->can('reviews.manage');
        if (! $isModerator) {
            $data['is_approved'] = false;
            $data['is_featured'] = false;
        } else {
            $data['is_approved'] ??= true;
        }

        $review = Review::create($data);

        return $this->successResponse(
            new ReviewResource($review),
            'Review submitted successfully.',
            201
        );
    }

    /**
     * Update the specified review (e.g. approve/reject or edit).
     */
    public function update(ReviewRequest $request, int $id): JsonResponse
    {
        $review = Review::find($id);

        if (! $review) {
            return $this->errorResponse('Review not found.', 404);
        }

        $review->update($request->validated());

        return $this->successResponse(
            new ReviewResource($review->fresh()),
            'Review updated successfully.'
        );
    }

    /**
     * Toggle review approval status.
     */
    public function toggleApproval(int $id): JsonResponse
    {
        $review = Review::find($id);

        if (! $review) {
            return $this->errorResponse('Review not found.', 404);
        }

        $review->update(['is_approved' => ! $review->is_approved]);

        return $this->successResponse(
            new ReviewResource($review->fresh()),
            'Review approval status updated.'
        );
    }

    /**
     * Remove the specified review.
     */
    public function destroy(int $id): JsonResponse
    {
        $review = Review::find($id);

        if (! $review) {
            return $this->errorResponse('Review not found.', 404);
        }

        $review->delete();

        return $this->successResponse(
            null,
            'Review deleted successfully.'
        );
    }
}
