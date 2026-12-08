<?php

namespace App\Http\Controllers\Api;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

trait ApiResponseTrait
{
    /**
     * Admin routes (behind permission middleware) see hidden/unpublished content; public routes never do.
     */
    protected function isAdminRoute(): bool
    {
        return request()->is('api/v1/admin/*');
    }

    /**
     * Return a resource collection, paginating (1–100 per page) whenever ?per_page= is requested.
     *
     * @param  class-string  $resourceClass
     */
    protected function respondWithList(Builder $query, Request $request, string $resourceClass, string $message): JsonResponse
    {
        if ($request->filled('per_page')) {
            $perPage = max(1, min(100, $request->integer('per_page', 20)));
            $paginator = $query->paginate($perPage);

            return $this->successResponse(
                $resourceClass::collection($paginator->items()),
                $message,
                200,
                [
                    'meta' => [
                        'current_page' => $paginator->currentPage(),
                        'last_page' => $paginator->lastPage(),
                        'per_page' => $paginator->perPage(),
                        'total' => $paginator->total(),
                    ],
                ]
            );
        }

        return $this->successResponse(
            $resourceClass::collection($query->get()),
            $message
        );
    }

    /**
     * Send a standardized success JSON response.
     */
    protected function successResponse(mixed $data = null, string $message = 'Success', int $statusCode = 200, array $extra = []): JsonResponse
    {
        $payload = [
            'success' => true,
            'message' => $message,
            'data' => $data,
        ];

        if (! empty($extra)) {
            $payload = array_merge($payload, $extra);
        }

        return response()->json($payload, $statusCode);
    }

    /**
     * Send a standardized error JSON response.
     */
    protected function errorResponse(string $message = 'An error occurred', int $statusCode = 400, mixed $errors = null, ?string $errorCode = null): JsonResponse
    {
        $payload = [
            'success' => false,
            'message' => $message,
        ];

        if ($errorCode) {
            $payload['error_code'] = $errorCode;
        }

        if ($errors !== null) {
            $payload['errors'] = $errors;
        }

        return response()->json($payload, $statusCode);
    }
}
