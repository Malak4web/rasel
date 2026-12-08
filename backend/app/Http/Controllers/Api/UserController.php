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
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class UserController extends Controller
{
    use ApiResponseTrait;

    /**
     * Display a listing of system users (Super Admin only).
     */
    public function index(Request $request): JsonResponse
    {
        return $this->respondWithList(
            User::with('agent')->latest('id'),
            $request,
            UserResource::class,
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
            'password' => ['required', 'string', Password::min(8)->letters()->numbers()],
            'role' => 'required|in:super_admin,operations_manager,booking_agent,content_editor,seo_specialist,customer',
            'phone' => 'nullable|string|max:50',
            'avatar' => 'nullable|string|max:500',
            'agent_id' => ['nullable', Rule::exists('b2b_agents', 'id')->whereNull('deleted_at')],
            'active' => 'sometimes|boolean',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse($validator->errors()->first(), 422, $validator->errors());
        }

        $data = $validator->validated();
        $data['password'] = Hash::make($data['password']);
        if (($data['role'] ?? null) !== 'customer') {
            $data['agent_id'] = null;
        }
        if (! array_key_exists('active', $data) || $data['active'] === null) {
            $data['active'] = true;
        }

        $user = User::create($data);

        return $this->successResponse(
            new UserResource($user->load('agent')),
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
            'password' => ['nullable', 'string', Password::min(8)->letters()->numbers()],
            'role' => 'sometimes|required|in:super_admin,operations_manager,booking_agent,content_editor,seo_specialist,customer',
            'phone' => 'nullable|string|max:50',
            'avatar' => 'nullable|string|max:500',
            'agent_id' => ['nullable', Rule::exists('b2b_agents', 'id')->whereNull('deleted_at')],
            'active' => 'sometimes|required|boolean',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse($validator->errors()->first(), 422, $validator->errors());
        }

        $data = $validator->validated();

        $deactivatingSelf = array_key_exists('active', $data) && ! filter_var($data['active'], FILTER_VALIDATE_BOOLEAN);
        $changingOwnRole = isset($data['role']) && $data['role'] !== $user->role;
        if ($user->is($request->user()) && ($deactivatingSelf || $changingOwnRole)) {
            return $this->errorResponse('You cannot deactivate your own account or change your own role.', 422);
        }

        $effectiveRole = $data['role'] ?? $user->role;
        if ($effectiveRole !== 'customer') {
            $data['agent_id'] = null;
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

        Gate::authorize('delete', $user);

        if ($request->user() && $request->user()->id === $user->id) {
            return $this->errorResponse('You cannot delete your own account.', 422);
        }

        $user->tokens()->delete();
        $user->delete();

        return $this->successResponse(
            null,
            'User deleted successfully.'
        );
    }
}
