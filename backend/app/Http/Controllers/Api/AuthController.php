<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\RoleResource;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{
    /**
     * Authenticate user credentials and issue a Sanctum personal access token.
     */
    public function login(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $user = User::where('email', $request->email)->first();

        // Unknown emails still run a hash check so response timing doesn't reveal which accounts exist.
        $passwordMatches = $user
            ? Hash::check($request->password, $user->password)
            : (Hash::make($request->password) && false);

        if (! $user || ! $passwordMatches) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid credentials.',
            ], 401);
        }

        if (! $user->active) {
            return response()->json([
                'success' => false,
                'message' => 'Account is deactivated.',
            ], 403);
        }

        if ($user->agent_id) {
            $user->load('agent');
        }

        // Issue Sanctum Bearer token
        $token = $user->createToken('api-token')->plainTextToken;

        $user->update(['last_login_at' => now()]);

        $roleRecord = Role::where('slug', $user->role)->first();
        $roleMeta = $roleRecord ? (new RoleResource($roleRecord))->resolve() : null;

        return response()->json([
            'success' => true,
            'message' => 'Login successful',
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => $user,
            'role_meta' => $roleMeta,
            'permissions' => $user->permissions(),
            'data' => [
                'token' => $token,
                'token_type' => 'Bearer',
                'user' => $user,
                'agent' => $user->agent,
                'role_meta' => $roleMeta,
                'permissions' => $user->permissions(),
            ],
        ], 200);
    }

    /**
     * Invalidate the current active Sanctum token.
     */
    public function logout(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user) {
            $user->currentAccessToken()?->delete();
        }

        auth()->forgetGuards();

        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully.',
        ], 200);
    }

    /**
     * Return the currently authenticated user profile with eager-loaded relations.
     */
    public function me(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthenticated.',
            ], 401);
        }

        if ($user->agent_id) {
            $user->load('agent');
        }

        $roleRecord = Role::where('slug', $user->role)->first();
        $roleMeta = $roleRecord ? (new RoleResource($roleRecord))->resolve() : null;

        return response()->json([
            'success' => true,
            'user' => $user,
            'role_meta' => $roleMeta,
            'permissions' => $user->permissions(),
            'data' => [
                'user' => $user,
                'agent' => $user->agent,
                'role_meta' => $roleMeta,
                'permissions' => $user->permissions(),
            ],
        ], 200);
    }
}
