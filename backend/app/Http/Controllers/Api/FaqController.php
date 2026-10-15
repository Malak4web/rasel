<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\FaqRequest;
use App\Http\Resources\FaqResource;
use App\Models\Faq;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FaqController extends Controller
{
    use ApiResponseTrait;

    /**
     * Display a listing of FAQs.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Faq::query();

        // ?all=1 used to reveal hidden items to anyone; only the admin route lists them now.
        if (! $this->isAdminRoute()) {
            $query->where('is_active', true);
        }

        if ($request->filled('category')) {
            $cat = $request->category;
            $query->where(function ($q) use ($cat) {
                $q->where('category_ar', $cat)->orWhere('category_en', $cat);
            });
        }

        $faqs = $query->orderBy('sort_order')->get();

        return $this->successResponse(
            FaqResource::collection($faqs),
            'FAQs retrieved successfully.'
        );
    }

    /**
     * Display the specified FAQ.
     */
    public function show(int $id): JsonResponse
    {
        $faq = Faq::find($id);

        if (! $faq || (! $this->isAdminRoute() && ! $faq->is_active)) {
            return $this->errorResponse('FAQ not found.', 404);
        }

        return $this->successResponse(
            new FaqResource($faq),
            'FAQ retrieved successfully.'
        );
    }

    /**
     * Store a newly created FAQ.
     */
    public function store(FaqRequest $request): JsonResponse
    {
        $faq = Faq::create($request->validated());

        return $this->successResponse(
            new FaqResource($faq),
            'FAQ created successfully.',
            201
        );
    }

    /**
     * Update the specified FAQ.
     */
    public function update(FaqRequest $request, int $id): JsonResponse
    {
        $faq = Faq::find($id);

        if (! $faq) {
            return $this->errorResponse('FAQ not found.', 404);
        }

        $faq->update($request->validated());

        return $this->successResponse(
            new FaqResource($faq->fresh()),
            'FAQ updated successfully.'
        );
    }

    /**
     * Remove the specified FAQ.
     */
    public function destroy(int $id): JsonResponse
    {
        $faq = Faq::find($id);

        if (! $faq) {
            return $this->errorResponse('FAQ not found.', 404);
        }

        $faq->delete();

        return $this->successResponse(
            null,
            'FAQ deleted successfully.'
        );
    }
}
