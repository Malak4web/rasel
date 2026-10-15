<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class UserController extends Controller
{
    use ApiResponseTrait;

    /**
     * Display a listing of system users (Super Admin only).
     */
    public function index(): JsonResponse
    {
        $users = User::with('agent')->latest('id')->get();

        return $this->successResponse(
            UserResource::collection($users),
            'Users retrieved successfully.'
        );
    }

    /**
     * Display the specified user.
     */
    public function show(int $id): JsonResponse
    {
        $user = User::with('agent')->find($id);

        if (! $user) {
            return $this->errorResponse('User not found.', 404);
        }

        Gate::authorize('view', $user);

        return $this->successResponse(
            new UserResource($user),
            'User retrieved successfully.'
        );
    }

    /**
     * Store a newly created user.
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:191|unique:users,email',
            'password' => 'required|string|min:6',
            'role' => 'required|in:super_admin,operations_manager,booking_agent,content_editor,seo_specialist,customer',
            'phone' => 'nullable|string|max:50',
            'avatar' => 'nullable|string|max:500',
            'agent_id' => 'nullable|exists:b2b_agents,id',
            'active' => 'nullable|boolean',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse($validator->errors()->first(), 422, $validator->errors());
        }

        $data = $validator->validated();
        $data['password'] = Hash::make($data['password']);

        $user = User::create($data);

        return $this->successResponse(
            new UserResource($user),
            'User created successfully.',
            201
        );
    }

    /**
     * Update the specified user.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $user = User::find($id);

        if (! $user) {
            return $this->errorResponse('User not found.', 404);
        }

        Gate::authorize('update', $user);

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|required|string|max:255',
            'email' => 'sometimes|required|email|max:191|unique:users,email,'.$id,
            'password' => 'nullable|string|min:6',
            'role' => 'nullable|in:super_admin,operations_manager,booking_agent,content_editor,seo_specialist,customer',
            'phone' => 'nullable|string|max:50',
            'avatar' => 'nullable|string|max:500',
            'agent_id' => 'nullable|exists:b2b_agents,id',
            'active' => 'nullable|boolean',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse($validator->errors()->first(), 422, $validator->errors());
        }

        $data = $validator->validated();

        if ($user->is($request->user()) && (($data['active'] ?? true) === false || (isset($data['role']) && $data['role'] !== $user->role))) {
            return $this->errorResponse('You cannot deactivate your own account or change your own role.', 422);
        }

        if (! empty($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        } else {
            unset($data['password']);
        }

        $user->update($data);

        return $this->successResponse(
            new UserResource($user->fresh(['agent'])),
            'User updated successfully.'
        );
    }

    /**
     * Remove the specified user.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $user = User::find($id);

        if (! $user) {
            return $this->errorResponse('User not found.', 404);
        }

        if ($request->user() && $request->user()->id === $user->id) {
            return $this->errorResponse('You cannot delete your own account.', 422);
        }

        $user->delete();

        return $this->successResponse(
            null,
            'User deleted successfully.'
        );
    }
}
