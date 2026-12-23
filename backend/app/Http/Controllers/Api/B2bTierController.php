<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\B2bTierRequest;
use App\Http\Resources\B2bTierResource;
use App\Models\B2bAgent;
use App\Models\B2bTier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class B2bTierController extends Controller
{
    use ApiResponseTrait;

    /**
     * List all B2B commission tiers with active agent counts.
     */
    public function index(Request $request): JsonResponse
    {
        $query = B2bTier::query()->orderBy('sort_order')->orderBy('id');

        if ($request->has('active')) {
            $query->where('active', $request->boolean('active'));
        }

        $tiers = $query->get();
        $counts = B2bAgent::query()
            ->select('tier', DB::raw('COUNT(*) as total'))
            ->groupBy('tier')
            ->pluck('total', 'tier');

        $tiers->each(function (B2bTier $tier) use ($counts) {
            $tier->setAttribute('agents_count', (int) ($counts[$tier->name] ?? 0));
        });

        return $this->successResponse(
            B2bTierResource::collection($tiers),
            'B2B tiers retrieved successfully.'
        );
    }

    /**
     * Create a new B2B commission tier.
     */
    public function store(B2bTierRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['badge_color'] ??= 'amber';
        $data['sort_order'] ??= (int) B2bTier::max('sort_order') + 1;
        $data['active'] ??= true;

        $tier = B2bTier::create($data);
        $tier->setAttribute('agents_count', 0);

        return $this->successResponse(
            new B2bTierResource($tier),
            'B2B tier created successfully.',
            201
        );
    }

    /**
     * Update an existing B2B commission tier.
     */
    public function update(B2bTierRequest $request, int $id): JsonResponse
    {
        $tier = B2bTier::find($id);

        if (! $tier) {
            return $this->errorResponse('B2B tier not found.', 404);
        }

        $oldName = $tier->name;
        $data = $request->validated();

        DB::transaction(function () use ($tier, $oldName, $data) {
            $tier->update($data);

            if (isset($data['name']) && $data['name'] !== $oldName) {
                B2bAgent::withTrashed()
                    ->where('tier', $oldName)
                    ->update(['tier' => $data['name']]);
            }
        });

        $tier->refresh();
        $tier->setAttribute('agents_count', B2bAgent::where('tier', $tier->name)->count());

        return $this->successResponse(
            new B2bTierResource($tier),
            'B2B tier updated successfully.'
        );
    }

    /**
     * Delete a B2B commission tier (blocked if currently assigned to agencies).
     */
    public function destroy(int $id): JsonResponse
    {
        $tier = B2bTier::find($id);

        if (! $tier) {
            return $this->errorResponse('B2B tier not found.', 404);
        }

        $assignedCount = B2bAgent::where('tier', $tier->name)->count();
        if ($assignedCount > 0) {
            return $this->errorResponse(
                "Cannot delete tier '{$tier->name}' while {$assignedCount} agent(s) are assigned to it.",
                422
            );
        }

        $tier->delete();

        return $this->successResponse(
            null,
            'B2B tier deleted successfully.'
        );
    }
}
