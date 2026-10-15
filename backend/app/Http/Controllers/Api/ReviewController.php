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
    public function index(): JsonResponse
    {
        $reviews = Review::where('is_approved', true)->latest('id')->get();

        return $this->successResponse(
            ReviewResource::collection($reviews),
            'Reviews retrieved successfully.'
        );
    }

    /**
     * Display a listing of all reviews (Admin).
     */
    public function adminIndex(): JsonResponse
    {
        $reviews = Review::latest('id')->get();

        return $this->successResponse(
            ReviewResource::collection($reviews),
            'All reviews retrieved successfully.'
        );
    }

    /**
     * Store a newly created review.
     */
    public function store(ReviewRequest $request): JsonResponse
    {
        $data = $request->validated();

        $user = $request->user();
        if (! isset($data['is_approved'])) {
            $data['is_approved'] = $user && in_array($user->role, ['super_admin', 'operations_manager', 'content_editor'], true);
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
    public function update(Request $request, int $id): JsonResponse
    {
        $review = Review::find($id);

        if (! $review) {
            return $this->errorResponse('Review not found.', 404);
        }

        $review->update($request->all());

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
